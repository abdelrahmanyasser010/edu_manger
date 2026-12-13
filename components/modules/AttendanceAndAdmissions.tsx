"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BellRing,
  Bus,
  Car,
  Check,
  ClipboardCheck,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { StudentRecord, formatMoney } from "@/data/edubridgeData";

export function AttendanceModuleView() {
  const {
    state,
    setStudentTodayStatus,
    reviewMedicalExcuse,
    releaseGatePermit,
    confirmSmartPickup,
  } = useErp();

  const [tab, setTab] = useState<"students" | "excuses" | "staff" | "bus">("students");
  const statuses: StudentRecord["todayStatus"][] = [
    "حاضر",
    "متأخر",
    "غائب بعذر",
    "غائب بدون عذر",
  ];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {[
          { id: "students", label: "حضور الطلاب السريع", icon: ClipboardCheck },
          { id: "excuses", label: "الأعذار وأذونات البوابة", icon: KeyRound },
          { id: "staff", label: "حضور الموظفين", icon: Users },
          { id: "bus", label: "ركوب الحافلات", icon: Bus },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`btn btn-sm ${tab === t.id ? "btn-dark" : "btn-outline"}`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === "students" && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">رصد حضور الطلاب اليومي (خلال 30 ثانية)</div>
              <div className="card-subtitle">تغيير الحالة ينعكس لحظيًا في بوابة ولي الأمر وتقارير المواظبة</div>
            </div>
            <span className="badge badge-green">متزامن مع البوابة</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>الفرع والشعبة</th>
                  <th>نسبة المواظبة</th>
                  <th>تبديل حالة اليوم</th>
                </tr>
              </thead>
              <tbody>
                {state.students.map((stu) => (
                  <tr key={stu.id}>
                    <td>
                      <strong>{stu.nameAr}</strong>
                      <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        {stu.studentCode}
                      </div>
                    </td>
                    <td>{stu.branchName} · {stu.section}</td>
                    <td className="num-ltr" style={{ fontWeight: 700 }}>{stu.attendanceRate}%</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {statuses.map((st) => {
                          const active = stu.todayStatus === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStudentTodayStatus(stu.id, st)}
                              className={`btn btn-sm ${
                                active
                                  ? st === "حاضر"
                                    ? "btn-accent"
                                    : st === "غائب بدون عذر"
                                      ? "btn-danger-soft"
                                      : "btn-primary"
                                  : "btn-outline"
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "excuses" && (
        <div style={{ display: "grid", gap: 16 }}>
          {/* Smart Pickup Queue (Live Gate Release with Custody Lock) */}
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Car size={17} color="var(--primary)" />
                  <span>طلبات انصراف الطلاب</span>
                </div>
                <div className="card-subtitle">
                  متصل لحظيًا ببوابة ولي الأمر مع فحص تلقائي لحظر الاستلام القضائي (Custody Lock) قبل التسليم
                </div>
              </div>
              <span className="badge badge-blue">
                {state.pickupCalls.filter((c) => c.status === "في الطابور" || c.status === "جاري النداء").length} نداءات نشطة
              </span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>رقم الدور</th>
                    <th>الطالب والشعبة</th>
                    <th>المستلم والصلة</th>
                    <th>البوابة والمركبة</th>
                    <th>الوقت</th>
                    <th>الحالة</th>
                    <th>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {state.pickupCalls.map((call, idx) => {
                    const isBlocked = call.status === "ممنوع (حظر قضائي)";
                    const isDone = call.status === "تم التسليم";
                    return (
                      <tr
                        key={call.id}
                        style={isBlocked ? { background: "var(--danger-50)" } : undefined}
                      >
                        <td className="num-ltr" style={{ fontWeight: 800 }}>
                          #{idx + 1}
                        </td>
                        <td>
                          <strong>{call.studentName}</strong>
                          <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{call.section}</div>
                        </td>
                        <td>
                          <strong>{call.guardianName}</strong>
                          <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{call.guardianRelation}</div>
                          {call.blockedReason && (
                            <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--danger)", fontWeight: 700, marginTop: 3 }}>
                              {call.blockedReason}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{call.gateName}</div>
                          <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{call.vehicleInfo}</div>
                        </td>
                        <td className="num-ltr" style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{call.requestedAt}</td>
                        <td>
                          <span
                            className={`badge ${
                              isDone
                                ? "badge-green"
                                : isBlocked
                                  ? "badge-red"
                                  : call.status === "جاري النداء"
                                    ? "badge-blue"
                                    : "badge-orange"
                            }`}
                          >
                            {call.status}
                          </span>
                        </td>
                        <td>
                          {isDone ? (
                            <span className="badge badge-green">مُسلّم وموثّق</span>
                          ) : isBlocked ? (
                            <button
                              type="button"
                              onClick={() => confirmSmartPickup(call.id)}
                              className="btn btn-danger-soft btn-sm"
                            >
                              <ShieldAlert size={14} /> منع التسليم (حظر قضائي)
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => confirmSmartPickup(call.id)}
                              className={`btn btn-sm ${call.status === "جاري النداء" ? "btn-accent" : "btn-dark"}`}
                            >
                              <BellRing size={14} />
                              {call.status === "جاري النداء" ? "تأكيد تسليم الطالب" : "بدء النداء بالبوابة"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">الأعذار الطبية المرفوعة من أولياء الأمور</div>
                  <div className="card-subtitle">تحقق تلقائي عبر منصة «صحتي» وتحديث فوري لحالة الحضور</div>
                </div>
                <span className="badge badge-green">
                  <ShieldCheck size={12} /> ربط منصة صحتي
                </span>
              </div>
              <div className="card-body" style={{ display: "grid", gap: 10 }}>
                {state.medicalExcuses.map((exc) => (
                  <div key={exc.id} style={{ padding: 14, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong>{exc.studentName}</strong>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <span
                          className={`badge ${
                            exc.sehhatyVerified
                              ? "badge-green"
                              : exc.sehhatyStatus === "بانتظار التحقق"
                                ? "badge-blue"
                                : "badge-gray"
                          }`}
                        >
                          <ShieldCheck size={12} />
                          {exc.sehhatyVerified ? "موثّق عبر منصة صحتي" : exc.sehhatyStatus}
                        </span>
                        <span className={`badge ${exc.status === "مقبول" ? "badge-green" : exc.status === "مرفوض" ? "badge-red" : "badge-orange"}`}>
                          {exc.status}
                        </span>
                      </div>
                    </div>
                    <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 4 }}>
                      {exc.section} · <span className="num-ltr">{exc.date}</span>
                      {exc.sehhatyRefNo && (
                        <>
                          {" "}· مرجع صحتي: <strong className="num-ltr">{exc.sehhatyRefNo}</strong>
                        </>
                      )}
                    </div>
                    <p style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))", marginTop: 6 }}>{exc.reason}</p>
                    {exc.status === "بانتظار المراجعة" && (
                      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                        <button type="button" onClick={() => reviewMedicalExcuse(exc.id, "مقبول")} className="btn btn-accent btn-sm">
                          <Check size={14} /> قبول العذر
                        </button>
                        <button type="button" onClick={() => reviewMedicalExcuse(exc.id, "مرفوض")} className="btn btn-danger-soft btn-sm">
                          <X size={14} /> رفض
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">أذونات الخروج والتحقق عند البوابة</div>
                  <div className="card-subtitle">التحقق من هوية المستلم ومنع التسليم في حال وجود قيد حضانة</div>
                </div>
              </div>
              <div className="card-body" style={{ display: "grid", gap: 10 }}>
                {state.leavePermits.map((prm) => {
                  const blocked = prm.status.includes("حظر");
                  return (
                    <div
                      key={prm.id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        background: blocked ? "var(--danger-50)" : "var(--bg-subtle)",
                        border: blocked ? "1px solid rgba(220,38,38,0.28)" : "1px solid var(--border-light)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <strong>{prm.studentName}</strong>
                        <span className={`badge ${prm.status === "تم الخروج" ? "badge-green" : blocked ? "badge-red" : "badge-blue"}`}>
                          {prm.status}
                        </span>
                      </div>
                      <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))", marginTop: 4 }}>المستلم: {prm.requesterName}</div>
                      <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 2 }}>
                        السبب: {prm.reason} · الرمز: <span className="num-ltr">{prm.gateCode}</span>
                      </div>
                      {prm.status !== "تم الخروج" && (
                        <button
                          type="button"
                          onClick={() => releaseGatePermit(prm.id)}
                          className={`btn btn-sm ${blocked ? "btn-danger-soft" : "btn-dark"}`}
                          style={{ marginTop: 10 }}
                        >
                          {blocked ? (
                            <>
                              <AlertTriangle size={14} /> محاولة استلام محظورة
                            </>
                          ) : (
                            "تأكيد الخروج من البوابة"
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "staff" && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">سجل دوام وبصمة الكوادر</div>
              <div className="card-subtitle">منفصل عن سجل الطلاب ومرتبط مباشرةً بالإجازات والرواتب</div>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الموظف</th>
                  <th>المسمى والفرع</th>
                  <th>حالة الدوام اليوم</th>
                </tr>
              </thead>
              <tbody>
                {state.staff.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.name}</strong></td>
                    <td>{m.roleTitle} · {m.branchName}</td>
                    <td><span className="badge badge-green">{m.hrAttendanceToday}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "bus" && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">كشف صعود ونزول الحافلات المدرسية</div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>المسار والحافلة</th>
                  <th>حالة الحضور اليوم</th>
                </tr>
              </thead>
              <tbody>
                {state.students.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.nameAr}</strong></td>
                    <td>{s.busRouteName ?? "توصيل ذاتي"}</td>
                    <td>
                      <span className={`badge ${s.todayStatus === "حاضر" ? "badge-green" : "badge-orange"}`}>
                        {s.todayStatus === "حاضر" ? "صعد الحافلة" : s.todayStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdmissionsModuleView() {
  const { state, currency, enrollApplicant } = useErp();

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">إدارة طلبات القبول والتسجيل</div>
          <div className="card-subtitle">تحويل الطلب المقبول مباشرةً إلى ملف طالب وفاتورة تسجيل تلقائية</div>
        </div>
        <UserPlus size={18} color="var(--primary)" />
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>اسم الطالب المتقدم</th>
              <th>ولي الأمر</th>
              <th>المرحلة والشعبة</th>
              <th>رسوم التسجيل</th>
              <th>المرحلة الحالية</th>
              <th>الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {state.applicants.map((app) => (
              <tr key={app.id}>
                <td>
                  <strong>{app.applicantName}</strong>
                  <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                    {app.appliedAt}
                  </div>
                </td>
                <td>
                  {app.guardianName}
                  <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                    {app.guardianPhone}
                  </div>
                </td>
                <td>{app.targetStage} · {app.targetSection}</td>
                <td className="num-ltr" style={{ fontWeight: 700 }}>{formatMoney(app.initialFeeSar, currency)}</td>
                <td>
                  <span className={`badge ${app.pipelineStage === "مسجل نهائيًا" ? "badge-green" : app.pipelineStage === "مقبول" ? "badge-blue" : "badge-orange"}`}>
                    {app.pipelineStage}
                  </span>
                </td>
                <td>
                  {app.pipelineStage !== "مسجل نهائيًا" ? (
                    <button type="button" onClick={() => enrollApplicant(app.id)} className="btn btn-dark btn-sm">
                      اعتماد التسجيل وإصدار الفاتورة
                    </button>
                  ) : (
                    <span className="badge badge-green">تم التسجيل</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
