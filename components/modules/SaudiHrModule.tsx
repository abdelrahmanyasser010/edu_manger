"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Award,
  Calculator,
  CalendarClock,
  Check,
  Download,
  FileCheck2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { formatMoney } from "@/data/edubridgeData";
import { daysUntilDate, downloadCsvUtf8Bom } from "@/lib/exportHelpers";

export type HrTabKey = "payroll" | "compliance" | "performance";

function expiryBadge(daysLeft: number): { cls: string; label: string } {
  if (daysLeft < 30) {
    return { cls: "badge-red", label: `حرج (${daysLeft} يوم)` };
  }
  if (daysLeft < 90) {
    return { cls: "badge-orange", label: `تنبيه (${daysLeft} يوم)` };
  }
  return { cls: "badge-green", label: `سارٍ (${daysLeft} يوم)` };
}

export function SaudiHrModuleView({ tab }: { tab: HrTabKey }) {
  const {
    state,
    currency,
    runStaffPayRun,
    approveLeaveRequest,
    calculateEOSB,
    generateWpsExportRows,
    pushToast,
  } = useErp();

  const [eosbStaffId, setEosbStaffId] = useState(state.staff[0]?.id ?? "");
  const [eosbReasonUi, setEosbReasonUi] = useState<"resignation" | "termination" | "contract_end">(
    "termination"
  );

  const handleExportWps = () => {
    const rows = generateWpsExportRows();
    downloadCsvUtf8Bom(
      "edubridge-wps-payroll-2026-12.csv",
      [
        "معرف الموظف",
        "اسم الموظف",
        "الهوية / الإقامة",
        "رقم الحساب البنكي",
        "الراتب الأساسي (SAR)",
        "بدل السكن (SAR)",
        "بدلات وحصص إضافية (SAR)",
        "استقطاع التأمينات (SAR)",
        "صافي الراتب المحول (SAR)",
      ],
      rows.map((r) => [
        r.employeeId,
        r.employeeName,
        r.idOrIqamaNo,
        r.iban,
        r.basicSalarySar.toFixed(2),
        r.housingAllowanceSar.toFixed(2),
        r.otherEarningsSar.toFixed(2),
        r.gosiDeductionSar.toFixed(2),
        r.netSalarySar.toFixed(2),
      ])
    );
    pushToast(
      "تنزيل ملف تحويل الرواتب",
      `تم تنزيل ملف الرواتب لعدد ${rows.length} موظفين بنجاح.`,
      "success"
    );
  };

  if (tab === "payroll") {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">مسير الرواتب والتأمينات الاجتماعية</div>
            <div className="card-subtitle">
              يشمل الراتب الأساسي والبدلات والحصص الإضافية واستقطاع التأمينات، مع تسجيل المصروف في الحسابات
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={handleExportWps} className="btn btn-dark btn-sm">
              <Download size={14} /> تنزيل ملف تحويل الرواتب
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الموظف والجنسية</th>
                <th>الأساسي والبدلات</th>
                <th>الحصص الإضافية</th>
                <th>التأمينات (الموظف / المدرسة)</th>
                <th>صافي الراتب</th>
                <th>الحالة</th>
                <th>الصرف</th>
              </tr>
            </thead>
            <tbody>
              {state.staff.map((m) => {
                const extraPay = m.extraSessions * m.sessionRateSar;
                const allowances = m.housingAllowanceSar + m.transportAllowanceSar;
                const gosiBase = m.baseSalarySar + m.housingAllowanceSar;
                const gosiEmp = Number(((gosiBase * m.gosiEmployeeRatePct) / 100).toFixed(2));
                const gosiComp = Number(((gosiBase * m.gosiEmployerRatePct) / 100).toFixed(2));
                const netPay = Number((m.baseSalarySar + allowances + extraPay - gosiEmp).toFixed(2));
                return (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        {m.roleTitle} · {m.branchName} ·{" "}
                        <span className={`badge ${m.nationality === "سعودي" ? "badge-green" : "badge-blue"}`}>
                          {m.nationality}
                        </span>
                      </div>
                    </td>
                    <td className="num-ltr">
                      <div style={{ fontWeight: 700 }}>{formatMoney(m.baseSalarySar, currency)}</div>
                      <div style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        بدلات: {formatMoney(allowances, currency)}
                      </div>
                    </td>
                    <td className="num-ltr">
                      {m.extraSessions > 0 ? (
                        <>
                          <div>{m.extraSessions} حصة</div>
                          <div style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                            {formatMoney(extraPay, currency)}
                          </div>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="num-ltr">
                      <div style={{ color: "var(--danger)", fontWeight: 600 }}>
                        − {formatMoney(gosiEmp, currency)} ({m.gosiEmployeeRatePct}%)
                      </div>
                      <div style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        المؤسسة: {formatMoney(gosiComp, currency)} ({m.gosiEmployerRatePct}%)
                      </div>
                    </td>
                    <td className="num-ltr" style={{ fontWeight: 800, color: "var(--primary)" }}>
                      {formatMoney(netPay, currency)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          m.payRunStatus === "تم الصرف والترحيل" ? "badge-green" : "badge-orange"
                        }`}
                      >
                        {m.payRunStatus}
                      </span>
                    </td>
                    <td>
                      {m.payRunStatus !== "تم الصرف والترحيل" ? (
                        <button
                          type="button"
                          onClick={() => runStaffPayRun(m.id)}
                          className="btn btn-dark btn-sm"
                        >
                          صرف وترحيل
                        </button>
                      ) : (
                        <span className="badge badge-green">
                          <ShieldCheck size={12} /> مصروف
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (tab === "compliance") {
    const criticalDocs = state.staff.filter(
      (m) => daysUntilDate(m.idExpiryDate) < 30 || daysUntilDate(m.contractExpiryDate) < 30
    ).length;
    const warningDocs = state.staff.filter((m) => {
      const idDays = daysUntilDate(m.idExpiryDate);
      const cDays = daysUntilDate(m.contractExpiryDate);
      const minD = Math.min(idDays, cDays);
      return minD >= 30 && minD < 90;
    }).length;
    const pendingLeaves = state.leaveRequests.filter((l) => l.status === "بانتظار الاعتماد").length;

    const eosbResult = calculateEOSB(
      eosbStaffId,
      eosbReasonUi === "resignation" ? "resignation" : "termination"
    );

    return (
      <div style={{ display: "grid", gap: 16 }}>
        {/* Compliance KPI Strip */}
        <div className="grid-3">
          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">وثائق وإقامات حرجة (&lt; 30 يومًا)</span>
              <span className="kpi-icon" style={{ background: "var(--danger-50)", color: "var(--danger)" }}>
                <AlertTriangle size={18} />
              </span>
            </div>
            <div className="kpi-value num-ltr" style={{ color: "var(--danger)" }}>
              {criticalDocs}
            </div>
            <span className="kpi-sub">تتطلب تجديدًا فوريًا عبر مقيم / قوى</span>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">تنبيهات عقود وإقامات (&lt; 90 يومًا)</span>
              <span className="kpi-icon" style={{ background: "var(--warning-50)", color: "var(--warning)" }}>
                <CalendarClock size={18} />
              </span>
            </div>
            <div className="kpi-value num-ltr" style={{ color: "var(--warning)" }}>
              {warningDocs}
            </div>
            <span className="kpi-sub">تنبيهات استباقية قبل انتهاء الصلاحية</span>
          </div>

          <div className="kpi-card">
            <div className="kpi-top">
              <span className="kpi-label">طلبات إجازات بانتظار الاعتماد</span>
              <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
                <FileCheck2 size={18} />
              </span>
            </div>
            <div className="kpi-value num-ltr">{pendingLeaves}</div>
            <span className="kpi-sub">يُخصم الرصيد تلقائيًا عند الاعتماد</span>
          </div>
        </div>

        {/* Iqama, ID & Contract Expiry Table */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">مراقبة انتهاء الإقامات والهويات والعقود</div>
              <div className="card-subtitle">تنبيهات ملونة تلقائيًا حسب الأيام المتبقية (حرج &lt; 30 · تنبيه &lt; 90 · سارٍ)</div>
            </div>
            <Users size={18} color="var(--primary)" />
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الموظف والجنسية</th>
                  <th>رقم الهوية / الإقامة</th>
                  <th>انتهاء الهوية / الإقامة</th>
                  <th>انتهاء العقد</th>
                  <th>رصيد الإجازات</th>
                </tr>
              </thead>
              <tbody>
                {state.staff.map((m) => {
                  const idBadge = expiryBadge(daysUntilDate(m.idExpiryDate));
                  const contractBadge = expiryBadge(daysUntilDate(m.contractExpiryDate));
                  return (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.name}</strong>
                        <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          {m.roleTitle} · {m.nationality}
                        </div>
                      </td>
                      <td className="num-ltr">{m.idOrIqamaNo}</td>
                      <td>
                        <div className="num-ltr" style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{m.idExpiryDate}</div>
                        <span className={`badge ${idBadge.cls}`} style={{ marginTop: 3 }}>
                          {idBadge.label}
                        </span>
                      </td>
                      <td>
                        <div className="num-ltr" style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{m.contractExpiryDate}</div>
                        <span className={`badge ${contractBadge.cls}`} style={{ marginTop: 3 }}>
                          {contractBadge.label}
                        </span>
                      </td>
                      <td className="num-ltr" style={{ fontWeight: 700 }}>{m.leaveBalanceDays} يوم</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid-2">
          {/* Leave Requests */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">طلبات الإجازات</div>
                <div className="card-subtitle">اعتماد الإجازة يخصم عدد الأيام من رصيد الموظف تلقائيًا</div>
              </div>
            </div>
            <div className="card-body" style={{ display: "grid", gap: 10 }}>
              {state.leaveRequests.map((lv) => (
                <div
                  key={lv.id}
                  style={{
                    padding: 13,
                    borderRadius: 12,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-light)",
                    display: "grid",
                    gap: 6,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <strong>{lv.staffName}</strong>
                    <span
                      className={`badge ${
                        lv.status === "معتمد"
                          ? "badge-green"
                          : lv.status === "مرفوض"
                            ? "badge-red"
                            : "badge-orange"
                      }`}
                    >
                      {lv.status}
                    </span>
                  </div>
                  <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                    {lv.leaveType} · <span className="num-ltr">{lv.startDate}</span> →{" "}
                    <span className="num-ltr">{lv.endDate}</span> ({lv.days} أيام)
                  </div>
                  <div style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{lv.reason}</div>
                  {lv.status === "بانتظار الاعتماد" && (
                    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => approveLeaveRequest(lv.id, "معتمد")}
                      >
                        <Check size={14} /> اعتماد
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => approveLeaveRequest(lv.id, "مرفوض")}
                      >
                        <X size={14} /> رفض
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive EOSB Calculator */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">حساب مكافأة نهاية الخدمة</div>
                <div className="card-subtitle">تطبيق مباشر للمادتين (84) و(85) من نظام العمل السعودي</div>
              </div>
              <Calculator size={18} color="var(--primary)" />
            </div>
            <div className="card-body" style={{ display: "grid", gap: 12 }}>
              <div className="grid-2" style={{ gap: 10 }}>
                <div>
                  <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                    اختر الموظف
                  </label>
                  <select
                    className="select-control"
                    style={{ width: "100%" }}
                    value={eosbStaffId}
                    onChange={(e) => setEosbStaffId(e.target.value)}
                  >
                    {state.staff.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (تعيين {m.hireDate})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                    سبب انتهاء العلاقة
                  </label>
                  <select
                    className="select-control"
                    style={{ width: "100%" }}
                    value={eosbReasonUi}
                    onChange={(e) =>
                      setEosbReasonUi(e.target.value as "resignation" | "termination" | "contract_end")
                    }
                  >
                    <option value="termination">إنهاء عقد من صاحب العمل (مادة 84)</option>
                    <option value="contract_end">انتهاء مدة العقد المحدد (مادة 84)</option>
                    <option value="resignation">استقالة الموظف (مادة 85)</option>
                  </select>
                </div>
              </div>

              {eosbResult && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "var(--primary-50)",
                    border: "1px solid var(--primary-100)",
                    display: "grid",
                    gap: 8,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(12.4px * var(--ui-font-scale, 1))" }}>
                    <span>مدة الخدمة المحتسبة:</span>
                    <strong className="num-ltr">{eosbResult.serviceYears} سنة</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(12.4px * var(--ui-font-scale, 1))" }}>
                    <span>الأجر الشهري الفعلي (أساسي + بدلات):</span>
                    <strong className="num-ltr">{formatMoney(eosbResult.monthlyWageSar, currency)}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(12.4px * var(--ui-font-scale, 1))" }}>
                    <span>المكافأة الكاملة قبل معامل الاستقالة:</span>
                    <strong className="num-ltr">{formatMoney(eosbResult.fullAwardSar, currency)}</strong>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingTop: 8,
                      borderTop: "1px solid var(--primary-100)",
                    }}
                  >
                    <strong style={{ fontSize: "calc(13.5px * var(--ui-font-scale, 1))" }}>المستحق النهائي للموظف:</strong>
                    <strong className="num-ltr" style={{ fontSize: "calc(18px * var(--ui-font-scale, 1))", color: "var(--primary)" }}>
                      {formatMoney(eosbResult.finalAwardSar, currency)}
                    </strong>
                  </div>
                  <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{eosbResult.legalNote}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Tab 3: Performance Reviews
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="grid-2">
        {state.performanceReviews.map((rev) => (
          <div key={rev.id} className="card">
            <div className="card-header">
              <div>
                <div className="card-title">{rev.staffName}</div>
                <div className="card-subtitle">
                  {rev.roleTitle} · {rev.periodLabel}
                </div>
              </div>
              <span
                className={`badge ${
                  rev.rating === "ممتاز"
                    ? "badge-green"
                    : rev.rating === "جيد جدًا"
                      ? "badge-blue"
                      : "badge-orange"
                }`}
              >
                <Award size={12} /> {rev.rating} ({rev.scorePct}%)
              </span>
            </div>
            <div className="card-body" style={{ display: "grid", gap: 10 }}>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${rev.scorePct}%`,
                    background: rev.scorePct >= 90 ? "var(--accent)" : "var(--primary)",
                  }}
                />
              </div>
              <p style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{rev.notes}</p>
              <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                المُقيّم: {rev.reviewerName} · بتاريخ <span className="num-ltr">{rev.reviewedAt}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">سجل تقييمات أداء المعلمين والموظفين</div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الموظف</th>
                <th>الفترة</th>
                <th>الدرجة</th>
                <th>التقدير</th>
                <th>المُقيّم والملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {state.performanceReviews.map((rev) => (
                <tr key={rev.id}>
                  <td>
                    <strong>{rev.staffName}</strong>
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{rev.roleTitle}</div>
                  </td>
                  <td>{rev.periodLabel}</td>
                  <td className="num-ltr" style={{ fontWeight: 800 }}>{rev.scorePct}%</td>
                  <td>
                    <span className={`badge ${rev.rating === "ممتاز" ? "badge-green" : "badge-blue"}`}>
                      {rev.rating}
                    </span>
                  </td>
                  <td style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                    <div>{rev.notes}</div>
                    <div style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{rev.reviewerName}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
