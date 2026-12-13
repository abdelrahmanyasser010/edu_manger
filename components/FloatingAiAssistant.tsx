"use client";

import React, { useState } from "react";
import { Bot, Check, Send, Sparkles, X } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { formatMoney } from "@/data/edubridgeData";

export default function FloatingAiAssistant() {
  const {
    state,
    currency,
    aiDrawerOpen,
    setAiDrawerOpen,
    approveAiProposal,
    rejectAiProposal,
  } = useErp();

  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(
    "مرحبًا، أنا مساعد EduBridge. أساعدك في استعراض معلومات النظام وإعداد المسودات. لن أعتمد تعديلاً أو أرسل رسالة دون موافقتك."
  );

  const pendingApprovals = state.aiApprovals.filter((a) => a.status === "بانتظار الموافقة");

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const totalRev = state.branches.reduce((s, b) => s + b.revenueSar, 0);
    const totalExp = state.branches.reduce((s, b) => s + b.expensesSar, 0);
    if (prompt.includes("ربح") || prompt.includes("مالي") || prompt.includes("تحصيل")) {
      setReply(
        `إجمالي التحصيل الحالي ${formatMoney(totalRev, currency)} مقابل مصروفات ورواتب وصيانة ${formatMoney(
          totalExp,
          currency
        )} — بصافي فائض تشغيلي ${formatMoney(totalRev - totalExp, currency)}.`
      );
    } else if (prompt.includes("غياب") || prompt.includes("حضور")) {
      const absent = state.students.filter((s) => s.todayStatus.includes("غائب"));
      setReply(`يوجد حاليًا ${absent.length} طلاب غائبين اليوم، منهم طالب واحد غائب بدون عذر جاهز لإشعار ولي الأمر.`);
    } else {
      setReply(
        `راجعت سؤالك في ضوء بيانات "${state.schoolDisplayName}". يوجد ${pendingApprovals.length} اقتراحات بانتظار موافقتك أدناه.`
      );
    }
    setPrompt("");
  };

  return (
    <>
      <button type="button" className="ai-fab" onClick={() => setAiDrawerOpen(true)}>
        <Sparkles size={15} color="#34D399" />
        <span>مساعد النظام</span>
        {pendingApprovals.length > 0 && <span className="ai-fab-count">{pendingApprovals.length}</span>}
      </button>

      {aiDrawerOpen && (
        <>
          <div className="ai-drawer-backdrop" onClick={() => setAiDrawerOpen(false)} />
          <aside className="ai-drawer">
            <div
              style={{
                padding: "16px 18px",
                background: "var(--ink)",
                color: "#ffffff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Bot size={20} color="#34D399" />
                <div>
                  <strong style={{ fontSize: "calc(14px * var(--ui-font-scale, 1))" }}>مساعد EduBridge</strong>
                  <div style={{ fontSize: "calc(11.4px * var(--ui-font-scale, 1))", color: "#94a3b8" }}>
                    استفسارات ومقترحات تراجعها قبل تطبيقها
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiDrawerOpen(false)}
                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}
                aria-label="إغلاق المساعد"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "grid", gap: 14, alignContent: "start" }}>
              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: "var(--bg-page)",
                  border: "1px solid var(--border)",
                  fontSize: "calc(12.8px * var(--ui-font-scale, 1))",
                  lineHeight: 1.7,
                }}
              >
                {reply}
              </div>

              <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, color: "var(--text-light)" }}>
                إجراءات مقترحة بانتظار اعتمادك ({pendingApprovals.length})
              </div>

              {state.aiApprovals.map((item) => (
                <div
                  key={item.id}
                  className="card"
                  style={{ padding: 14, display: "grid", gap: 8 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <strong style={{ fontSize: "calc(13px * var(--ui-font-scale, 1))" }}>{item.agentName}</strong>
                    <span
                      className={`badge ${
                        item.status === "تم التنفيذ"
                          ? "badge-green"
                          : item.status === "مرفوض"
                          ? "badge-red"
                          : "badge-orange"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))", color: "var(--text-mid)", lineHeight: 1.6 }}>
                    {item.actionSummary}
                  </p>
                  <div style={{ fontSize: "calc(11.4px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                    {item.affectedRecords} · القناة: {item.channel}
                  </div>
                  {item.status === "بانتظار الموافقة" && (
                    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => approveAiProposal(item.id)}
                      >
                        <Check size={14} /> اعتماد وتنفيذ
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => rejectAiProposal(item.id)}
                      >
                        <X size={14} /> رفض
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAsk}
              style={{ padding: 14, borderTop: "1px solid var(--border)", display: "flex", gap: 8 }}
            >
              <input
                className="input-control"
                style={{ flex: 1 }}
                placeholder="اسأل عن التحصيل، الغياب، أو ربحية الفروع..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button type="submit" className="btn btn-dark btn-sm">
                <Send size={14} />
              </button>
            </form>
          </aside>
        </>
      )}
    </>
  );
}
