"use client";

import React from "react";
import Link from "next/link";
import {
  BellRing,
  Bus,
  Car,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Lock,
  Receipt,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Video,
} from "lucide-react";
import ErpSidebar from "@/components/ErpSidebar";
import ErpHeader from "@/components/ErpHeader";
import { useErp } from "@/context/ErpContext";
import { formatMoney, getCurrencyConfig } from "@/data/edubridgeData";

export default function FamilyPortalPage() {
  const { state, currency, pushToast, requestSmartPickup } = useErp();
  const toggles = state.familyToggles;
  const kids = state.students.slice(0, 2);
  const currencyCfg = getCurrencyConfig(currency);
  const activePickupQueue = state.pickupCalls.filter(
    (c) => c.status === "في الطابور" || c.status === "جاري النداء"
  );

  return (
    <div className="dashboard-shell">
      <ErpSidebar />
      <div className="main-content">
        <ErpHeader title="بوابة ولي الأمر والطالب" />

        <main className="page-body" style={{ display: "grid", gap: 18 }}>
          <div className="erp-page-head" style={{ marginBottom: 0 }}>
            <div>
              <h1 className="erp-page-title">حساب الأسرة الموحد — أ. عبد الله القحطاني</h1>
              <p className="erp-page-sub">
                {state.schoolDisplayName} · متابعة الأبناء (فيصل ولمى) من حساب واحد مرتبط بإعدادات المدرسة
              </p>
            </div>
            <Link href="/erp/settings" className="btn btn-outline btn-sm">
              <Settings size={14} /> التحكم بصلاحيات البوابة
            </Link>
          </div>

          {!toggles.portalEnabled ? (
            <div className="card">
              <div className="card-body" style={{ textAlign: "center", padding: 48 }}>
                <Lock size={34} color="var(--danger)" style={{ marginBottom: 10 }} />
                <h3>بوابة الأسرة مغلقة حاليًا من إعدادات المدرسة</h3>
                <p style={{ fontSize: "calc(13px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 6 }}>
                  يمكن لإدارة المدرسة إعادة تفعيل البوابة من قسم الإعدادات في أي وقت.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid-2">
              {kids.map((kid) => {
                const latestCall = state.pickupCalls.find((c) => c.studentId === kid.id);
                const queueIdx = latestCall
                  ? activePickupQueue.findIndex((c) => c.id === latestCall.id)
                  : -1;
                const isActiveCall =
                  latestCall && (latestCall.status === "في الطابور" || latestCall.status === "جاري النداء");
                const isBlockedCall = latestCall?.status === "ممنوع (حظر قضائي)";
                const gateLabel =
                  kid.branchId === "br-narjis"
                    ? "البوابة الشرقية (2) — حي النرجس"
                    : "البوابة الرئيسية (1) — حي الياسمين";

                return (
                <section key={kid.id} className="card">
                  <div className="card-header">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <GraduationCap size={20} color="var(--primary)" />
                      <div>
                        <div className="card-title">{kid.nameAr}</div>
                        <div className="card-subtitle">{kid.branchName} · {kid.section}</div>
                      </div>
                    </div>
                    {kid.siblingDiscountPct > 0 && (
                      <span className="badge badge-green">خصم أخوة {kid.siblingDiscountPct}%</span>
                    )}
                  </div>
                  <div className="card-body" style={{ display: "grid", gap: 10 }}>
                    {/* Smart Pickup Queue Action Card */}
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        background: isBlockedCall
                          ? "var(--danger-50)"
                          : isActiveCall
                            ? "var(--primary-50)"
                            : "var(--bg-subtle)",
                        border: isBlockedCall
                          ? "1px solid rgba(220,38,38,0.28)"
                          : isActiveCall
                            ? "1px solid var(--primary-100)"
                            : "1px solid var(--border-light)",
                        display: "grid",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: "calc(12.6px * var(--ui-font-scale, 1))" }}>
                          <Car size={15} color="var(--primary)" /> طلب انصراف الطالب
                        </span>
                        {latestCall ? (
                          <span
                            className={`badge ${
                              latestCall.status === "تم التسليم"
                                ? "badge-green"
                                : isBlockedCall
                                  ? "badge-red"
                                  : latestCall.status === "جاري النداء"
                                    ? "badge-blue"
                                    : "badge-orange"
                            }`}
                          >
                            {latestCall.status}
                            {queueIdx >= 0 ? ` · الدور #${queueIdx + 1}` : ""}
                          </span>
                        ) : (
                          <span className="badge badge-gray">لم يُرسل نداء بعد</span>
                        )}
                      </div>

                      {latestCall && (
                        <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-light)", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                          {isBlockedCall ? (
                            <ShieldAlert size={13} color="var(--danger)" />
                          ) : latestCall.status === "تم التسليم" ? (
                            <CheckCircle2 size={13} color="var(--accent)" />
                          ) : (
                            <BellRing size={13} color="var(--primary)" />
                          )}
                          <span>
                            {latestCall.gateName} · {latestCall.vehicleInfo} · <span className="num-ltr">{latestCall.requestedAt}</span>
                          </span>
                        </div>
                      )}

                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${isActiveCall ? "btn-primary" : "btn-dark"}`}
                          onClick={() =>
                            requestSmartPickup(
                              kid.id,
                              kid.guardians[0]?.name ?? "أ. عبد الله القحطاني",
                              gateLabel,
                              "لكزس أبيض · أ ب د 4821"
                            )
                          }
                        >
                          <BellRing size={14} /> أنا عند البوابة الآن — نداء انصراف
                        </button>
                        <Link href="/erp/attendance" className="btn btn-outline btn-sm">
                          عرض شاشة طابور البوابة
                        </Link>
                      </div>
                    </div>

                    {toggles.showAttendance ? (
                      <div style={{ display: "flex", justifyContent: "space-between", padding: 11, borderRadius: 10, background: "var(--bg-subtle)" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12.6px * var(--ui-font-scale, 1))" }}>
                          <ClipboardCheck size={15} color="var(--accent)" /> الحضور اليومي: <strong>{kid.todayStatus}</strong>
                        </span>
                        <span className="num-ltr" style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))", fontWeight: 700 }}>{kid.attendanceRate}%</span>
                      </div>
                    ) : (
                      <div className="badge badge-gray">إظهار الحضور مغلق من إدارة المدرسة</div>
                    )}

                    {toggles.showPublishedGrades ? (
                      <div style={{ display: "flex", justifyContent: "space-between", padding: 11, borderRadius: 10, background: "var(--bg-subtle)" }}>
                        <span style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))" }}>المعدل التراكمي المنشور</span>
                        <strong className="num-ltr" style={{ color: "var(--primary)" }}>{kid.academicAvg}%</strong>
                      </div>
                    ) : (
                      <div className="badge badge-gray">إظهار الدرجات مغلق من إدارة المدرسة</div>
                    )}

                    {toggles.showFeesAndInvoices ? (
                      <div style={{ display: "flex", justifyContent: "space-between", padding: 11, borderRadius: 10, background: "var(--bg-subtle)", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12.6px * var(--ui-font-scale, 1))" }}>
                          <Receipt size={15} color="var(--primary)" /> المستحق: <strong className="num-ltr">{formatMoney(kid.balanceDueSar, currency)}</strong>
                        </span>
                        {kid.balanceDueSar > 0 ? (
                          <button
                            type="button"
                            className="btn btn-dark btn-sm"
                            onClick={() => pushToast("بوابة السداد الإلكتروني", `تم التحويل الآمن عبر (${currencyCfg.paymentGatewaysLabel}).`, "info")}
                          >
                            سداد إلكتروني
                          </button>
                        ) : (
                          <span className="badge badge-green">خالص السداد</span>
                        )}
                      </div>
                    ) : (
                      <div className="badge badge-gray">إظهار الرسوم مغلق من إدارة المدرسة</div>
                    )}

                    {toggles.showBehaviorNotes && (() => {
                      const kidRecs = state.behaviorRecommendations.filter(
                        (r) => r.studentId === kid.id
                      );
                      return (
                        <div style={{ display: "grid", gap: 6 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12.2px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>
                            <Shield size={14} color="var(--primary)" /> السلوك والمواظبة:{" "}
                            {kidRecs.length > 0
                              ? `${kidRecs.length} توصية / خطة علاجية منشورة`
                              : "ملتزم ومنضبط"}
                          </div>
                          {kidRecs.map((rec) => (
                            <div
                              key={rec.id}
                              style={{
                                padding: 10,
                                borderRadius: 10,
                                background: "var(--primary-50)",
                                border: "1px solid var(--primary-100)",
                                display: "grid",
                                gap: 4,
                              }}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                <strong style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))", color: "var(--primary)" }}>{rec.planTitle}</strong>
                                <span className={`badge ${rec.status === "محلولة" ? "badge-green" : "badge-blue"}`}>
                                  {rec.status}
                                </span>
                              </div>
                              <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{rec.planDescription}</div>
                              {rec.videoUrl && (
                                <div style={{ fontSize: "calc(11.4px * var(--ui-font-scale, 1))", color: "var(--primary)", display: "flex", alignItems: "center", gap: 5 }}>
                                  <Video size={13} /> فيديو توجيهي مرفق: <span className="num-ltr">{rec.videoUrl}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {toggles.showNurseryDailyReport && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12.2px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>
                        <Sparkles size={14} color="var(--accent)" /> التقرير اليومي: مشاركة فعّالة في الحصة ونشاط ممتاز
                      </div>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: "1px solid var(--border-light)" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        <Bus size={14} /> {kid.busRouteName}
                      </span>
                      {toggles.allowExcuseSubmission && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => pushToast("رفع عذر غياب", `تم فتح نموذج إرفاق عذر طبي للطالب ${kid.nameAr}.`, "success")}
                        >
                          تقديم عذر غياب
                        </button>
                      )}
                    </div>
                  </div>
                </section>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
