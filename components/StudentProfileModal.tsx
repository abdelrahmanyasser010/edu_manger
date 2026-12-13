"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bell,
  Bus,
  CalendarDays,
  GraduationCap,
  HeartPulse,
  Phone,
  Shield,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { StudentRecord, formatMoney } from "@/data/edubridgeData";

interface StudentProfileModalProps {
  student: StudentRecord | null;
  onClose: () => void;
}

export default function StudentProfileModal({
  student,
  onClose,
}: StudentProfileModalProps) {
  const { state, activeRole, currency, sendParentWarning, issueParentSummons } = useErp();

  const [showSummonsForm, setShowSummonsForm] = useState(false);
  const [activeProfileTab, setActiveProfileTab] = useState<"overview" | "family" | "followup">("overview");
  const [summonsReason, setSummonsReason] = useState(
    "مراجعة التحصيل الدراسي والانضباط الصباحي مع وكيل شؤون الطلاب"
  );
  const [summonsDate, setSummonsDate] = useState("2026-12-16");
  const [summonsTime, setSummonsTime] = useState("10:30 صباحًا");

  if (!student) return null;

  const primaryPhone = student.guardians[0]?.phone;
  const studentPermissions = state.rolePermissionsMatrix[activeRole] ?? {};
  const canViewStudentFees = studentPermissions["finance.invoices"] !== "none" && !!studentPermissions["finance.invoices"];
  const canViewCanteenWallet = studentPermissions["finance.wallets"] !== "none" && !!studentPermissions["finance.wallets"];
  const canSendFamilyAlert = studentPermissions["students.parent_warning"] === "manage";
  const canIssueSummons = studentPermissions["operations.summons"] === "manage";
  const siblings = state.students.filter(
    (other) =>
      other.id !== student.id &&
      primaryPhone &&
      other.guardians.some((g) => g.phone === primaryPhone)
  );
  const blockedGuardian = student.guardians.find((g) => g.isPickupBlocked);
  const studentSummons = state.parentSummons.filter(
    (s) => s.studentId === student.id
  );
  const studentRecs = state.behaviorRecommendations.filter(
    (r) => r.studentId === student.id
  );

  const handleSubmitSummons = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summonsReason.trim()) return;
    issueParentSummons(student.id, summonsReason, summonsDate, summonsTime);
    setShowSummonsForm(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`ملف الطالب ${student.nameAr}`}
      className="erp-modal-backdrop student-profile-backdrop"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1100,
        background: "rgba(11, 18, 32, 0.56)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 18,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="erp-modal-panel student-profile-modal"
        style={{
          width: "100%",
          maxWidth: 740,
          maxHeight: "90vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          borderRadius: 18,
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          boxShadow: "0 24px 64px rgba(11, 18, 32, 0.25)",
          direction: "rtl",
        }}
      >
        {/* Modal Header */}
        <div
          className="student-profile-modal-header"
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border-light)",
            background: "var(--bg-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "var(--primary-50)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GraduationCap size={22} />
            </div>
            <div>
              <div style={{ fontSize: "calc(16.5px * var(--ui-font-scale, 1))", fontWeight: 800 }}>{student.nameAr}</div>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  fontSize: "calc(11.8px * var(--ui-font-scale, 1))",
                  color: "var(--text-light)",
                  marginTop: 2,
                }}
              >
                <span className="num-ltr">{student.studentCode}</span>
                <span>·</span>
                <span className="num-ltr">نور: {student.noorStudentId}</span>
                <span>·</span>
                <span>{student.branchName} — {student.section}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-outline btn-sm"
            aria-label="إغلاق ملف الطالب"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="student-profile-modal-body" style={{ overflowY: "auto", padding: 20, display: "grid", gap: 16 }}>
          <div className="student-profile-tabs" role="tablist" aria-label="أقسام ملف الطالب">
            {[
              { id: "overview" as const, label: "نظرة عامة", icon: GraduationCap },
              { id: "family" as const, label: "الأسرة والاستلام", icon: Users },
              { id: "followup" as const, label: "السلوك والاستدعاءات", icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  type="button"
                  role="tab"
                  id={`student-tab-${tab.id}`}
                  aria-controls={`student-panel-${tab.id}`}
                  aria-selected={activeProfileTab === tab.id}
                  className={`student-profile-tab ${activeProfileTab === tab.id ? "active" : ""}`}
                  key={tab.id}
                  onClick={() => setActiveProfileTab(tab.id)}
                >
                  <Icon size={14} /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* Quick KPIs */}
          {activeProfileTab === "overview" && <div className={canViewStudentFees || canViewCanteenWallet ? "grid-3" : "grid-2"} role="tabpanel" id="student-panel-overview" aria-labelledby="student-tab-overview">
            <div style={{ padding: 12, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
              <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>المعدل التراكمي</div>
              <div className="num-ltr" style={{ fontSize: "calc(19px * var(--ui-font-scale, 1))", fontWeight: 800, color: "var(--primary)", marginTop: 2 }}>
                {student.academicAvg}%
              </div>
              <div style={{ fontSize: "calc(11.2px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{student.stage}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
              <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>المواظبة والحضور</div>
              <div className="num-ltr" style={{ fontSize: "calc(19px * var(--ui-font-scale, 1))", fontWeight: 800, color: student.attendanceRate >= 90 ? "var(--accent)" : "var(--danger)", marginTop: 2 }}>
                {student.attendanceRate}%
              </div>
              <div style={{ fontSize: "calc(11.2px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>اليوم: {student.todayStatus}</div>
            </div>
            {(canViewStudentFees || canViewCanteenWallet) && <div style={{ padding: 12, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
              <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{canViewStudentFees ? "الرصيد المستحق" : "محفظة المقصف"}</div>
              {canViewStudentFees && <div className="num-ltr" style={{ fontSize: "calc(17px * var(--ui-font-scale, 1))", fontWeight: 800, marginTop: 2 }}>{formatMoney(student.balanceDueSar, currency)}</div>}
              {canViewCanteenWallet && <div style={{ fontSize: "calc(11.2px * var(--ui-font-scale, 1))", color: "var(--accent)", display: "flex", alignItems: "center", gap: 4, marginTop: canViewStudentFees ? 0 : 4 }}>
                <Wallet size={12} /> المقصف: <span className="num-ltr">{formatMoney(student.walletBalanceSar, currency)}</span>
              </div>}
            </div>}
          </div>}

          {/* Critical Custody / Allergy Alerts */}
          {(blockedGuardian || student.allergyAlert) && (
            <div style={{ display: "grid", gap: 8 }}>
              {blockedGuardian && (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "var(--danger-50)",
                    border: "1px solid rgba(220,38,38,0.3)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: "calc(12.6px * var(--ui-font-scale, 1))",
                    fontWeight: 700,
                    color: "var(--danger)",
                  }}
                >
                  <AlertTriangle size={18} />
                  <span>
                    تنبيه حظر استلام قضائي: ({blockedGuardian.name}) — {blockedGuardian.blockReason}
                  </span>
                </div>
              )}
              {student.allergyAlert && (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "var(--danger-50)",
                    border: "1px solid rgba(220,38,38,0.22)",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: "calc(12.4px * var(--ui-font-scale, 1))",
                    fontWeight: 700,
                    color: "var(--danger)",
                  }}
                >
                  <HeartPulse size={16} />
                  <span>تنبيه العيادة الصحية: {student.allergyAlert}</span>
                </div>
              )}
            </div>
          )}

          {/* Guardians & Siblings + Transport */}
          {activeProfileTab === "family" && <div className="grid-2" role="tabpanel" id="student-panel-family" aria-labelledby="student-tab-family">
            <div style={{ padding: 14, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)", display: "grid", gap: 8 }}>
              <div style={{ fontWeight: 800, fontSize: "calc(13px * var(--ui-font-scale, 1))", display: "flex", alignItems: "center", gap: 6 }}>
                <Users size={15} color="var(--primary)" /> الأوصياء والأشقاء
              </div>
              {student.guardians.map((g) => (
                <div key={g.name} style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))", display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
                  <span>
                    <strong>{g.name}</strong> ({g.relation})
                  </span>
                  <span className="num-ltr" style={{ color: "var(--text-light)" }}>{g.phone}</span>
                </div>
              ))}
              <div style={{ paddingTop: 6, borderTop: "1px solid var(--border-light)" }}>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginBottom: 4 }}>
                  الأشقاء المسجلون بالمدرسة ({siblings.length}):
                </div>
                {siblings.length > 0 ? (
                  siblings.map((sib) => (
                    <div key={sib.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 600 }}>
                      <span>{sib.nameAr}</span>
                      <span className="badge badge-green">{sib.section}</span>
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: "calc(11.6px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>لا يوجد أشقاء مرتبطون</span>
                )}
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)", display: "grid", gap: 8 }}>
              <div style={{ fontWeight: 800, fontSize: "calc(13px * var(--ui-font-scale, 1))", display: "flex", alignItems: "center", gap: 6 }}>
                <Bus size={15} color="var(--primary)" /> النقل المدرسي والبيانات الرسمية
              </div>
              <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                <strong>المسار:</strong> {student.busRouteName ?? "توصيل ذاتي مع ولي الأمر"}
              </div>
              <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                <strong>الحي السكني:</strong> {student.neighborhood}
              </div>
              <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                <strong>رقم الهوية / الإقامة:</strong> <span className="num-ltr">{student.nationalId}</span>
              </div>
              <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                <strong>الاسم الإنجليزي:</strong> <span className="num-ltr">{student.officialNameEn}</span>
              </div>
              {student.siblingDiscountPct > 0 && (
                <span className="badge badge-green" style={{ width: "fit-content" }}>
                  خصم أخوة تلقائي {student.siblingDiscountPct}%
                </span>
              )}
            </div>
          </div>}

          {/* Behavior Recommendations & Summons Summary */}
          {activeProfileTab === "followup" && <div role="tabpanel" id="student-panel-followup" aria-labelledby="student-tab-followup" style={{ display: "grid", gap: 12 }}>
          {(studentRecs.length > 0 || studentSummons.length > 0) && (
            <div style={{ display: "grid", gap: 8 }}>
              {studentRecs.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "var(--primary-50)",
                    border: "1px solid var(--primary-100)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <strong style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))", display: "flex", alignItems: "center", gap: 6 }}>
                      <Shield size={14} color="var(--primary)" /> خطة علاجية: {rec.planTitle}
                    </strong>
                    <span className="badge badge-blue">{rec.status}</span>
                  </div>
                  <p style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-mid)", marginTop: 4 }}>{rec.planDescription}</p>
                  {rec.videoUrl && (
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--primary)", marginTop: 4, display: "flex", alignItems: "center", gap: 5 }}>
                      <Video size={13} /> فيديو توجيهي مرفق: <span className="num-ltr">{rec.videoUrl}</span>
                    </div>
                  )}
                </div>
              ))}
              {studentSummons.map((sum) => (
                <div
                  key={sum.id}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-light)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <strong style={{ fontSize: "calc(12.5px * var(--ui-font-scale, 1))", display: "flex", alignItems: "center", gap: 6 }}>
                      <CalendarDays size={14} color="var(--warning)" /> استدعاء ولي أمر — {sum.meetingDate} ({sum.meetingTime})
                    </strong>
                    <span className={`badge ${sum.status === "تمت المقابلة" ? "badge-green" : sum.status === "ملغي" ? "badge-red" : "badge-orange"}`}>
                      {sum.status}
                    </span>
                  </div>
                  <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-mid)", marginTop: 4 }}>{sum.reason}</div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Inline Parent Summons Form */}
          {showSummonsForm && (
            <form
              onSubmit={handleSubmitSummons}
              style={{
                padding: 14,
                borderRadius: 12,
                background: "var(--bg-subtle)",
                border: "1px solid var(--primary-100)",
                display: "grid",
                gap: 10,
              }}
            >
              <div style={{ fontWeight: 800, fontSize: "calc(13px * var(--ui-font-scale, 1))" }}>إصدار استدعاء رسمي لولي أمر {student.nameAr}</div>
              <div>
                <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                  سبب الاستدعاء التربوي
                </label>
                <input
                  required
                  className="input-control"
                  style={{ width: "100%" }}
                  value={summonsReason}
                  onChange={(e) => setSummonsReason(e.target.value)}
                />
              </div>
              <div className="grid-2">
                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    تاريخ المقابلة
                  </label>
                  <input
                    required
                    type="date"
                    className="input-control"
                    style={{ width: "100%" }}
                    value={summonsDate}
                    onChange={(e) => setSummonsDate(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    الساعة
                  </label>
                  <input
                    required
                    className="input-control"
                    style={{ width: "100%" }}
                    value={summonsTime}
                    onChange={(e) => setSummonsTime(e.target.value)}
                  />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowSummonsForm(false)}>
                  إلغاء
                </button>
                <button type="submit" className="btn btn-dark btn-sm">
                  تأكيد وإرسال الاستدعاء لولي الأمر
                </button>
              </div>
            </form>
          )}
          </div>}
        </div>

        {/* Immediate Actions Footer */}
        <div
          className="student-profile-modal-footer"
          style={{
            padding: "14px 20px",
            borderTop: "1px solid var(--border-light)",
            background: "var(--bg-subtle)",
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {canSendFamilyAlert && <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                sendParentWarning(
                  student.id,
                  "متابعة الحضور والتحصيل الدراسي عبر بوابة الأسرة"
                )
              }
            >
              <Bell size={14} /> إرسال تنبيه لولي الأمر
            </button>}
            {canIssueSummons && <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => {
                setActiveProfileTab("followup");
                setShowSummonsForm((v) => !v);
              }}
            >
              <Phone size={14} /> إصدار استدعاء ولي أمر
            </button>}
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
