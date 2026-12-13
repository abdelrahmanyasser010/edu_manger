"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  BookMarked,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Send,
  Shield,
  Sparkles,
} from "lucide-react";
import ErpSidebar from "@/components/ErpSidebar";
import ErpHeader from "@/components/ErpHeader";
import { useErp } from "@/context/ErpContext";
import { StudentRecord } from "@/data/edubridgeData";

const TEACHER_SCHEDULE = [
  {
    id: "p1",
    period: "الحصة 1 (07:30 – 08:15)",
    section: "الثاني المتوسط / أ",
    subject: "الرياضيات — الجبر الخطي",
    room: "قاعة 204",
    isSubstitute: false,
    status: "مكتملة",
  },
  {
    id: "p2",
    period: "الحصة 2 (08:20 – 09:05)",
    section: "الثالث المتوسط / ب",
    subject: "الرياضيات (حصة انتظار / بديل)",
    room: "قاعة 207",
    isSubstitute: true,
    status: "نشطة الآن · صلاحية مؤقتة",
  },
  {
    id: "p3",
    period: "الحصة 4 (10:40 – 11:25)",
    section: "Grade 9 - A (IGCSE)",
    subject: "Mathematics Extended",
    room: "قاعة 302",
    isSubstitute: false,
    status: "قادمة",
  },
];

const ATTENDANCE_STATUSES: StudentRecord["todayStatus"][] = [
  "حاضر",
  "متأخر",
  "غائب بعذر",
  "غائب بدون عذر",
];

function statusBadgeClass(status: StudentRecord["todayStatus"]): string {
  if (status === "حاضر") return "badge-green";
  if (status === "غائب بدون عذر") return "badge-red";
  return "badge-orange";
}

export default function TeacherPortalPage() {
  const { state, setStudentTodayStatus, advanceAssessment, pushToast } = useErp();
  const [selectedSection, setSelectedSection] = useState<string>("الكل");
  const [homeworkTitle, setHomeworkTitle] = useState("");
  const [behaviorNote, setBehaviorNote] = useState("");
  const [behaviorStudentId, setBehaviorStudentId] = useState(state.students[0]?.id ?? "");

  const visibleStudents =
    selectedSection === "الكل"
      ? state.students
      : state.students.filter((s) => s.section === selectedSection);

  const presentCount = state.students.filter((s) => s.todayStatus === "حاضر").length;
  const pendingExcusesCount = state.medicalExcuses.filter(
    (m) => m.status === "بانتظار المراجعة"
  ).length;
  const teacherRecord = state.staff[0];

  const markAllPresent = () => {
    visibleStudents.forEach((student) => {
      if (student.todayStatus !== "حاضر") {
        setStudentTodayStatus(student.id, "حاضر");
      }
    });
    pushToast(
      "اعتماد حضور الفصل",
      `تم تثبيت حضور ${visibleStudents.length} طالبًا وتحديث سجل شؤون الطلبة.`,
      "success"
    );
  };

  return (
    <div className="dashboard-shell">
      <ErpSidebar />
      <div className="main-content">
        <ErpHeader title="بوابة المعلم" />

        <main className="page-body" style={{ display: "grid", gap: 18 }}>
          <div className="erp-page-head" style={{ marginBottom: 0 }}>
            <div>
              <h1 className="erp-page-title">
                مرحبًا، {teacherRecord ? teacherRecord.name : "أ. عبد الرحمن المالكي"}
              </h1>
              <p className="erp-page-sub">
                {teacherRecord?.roleTitle ?? "معلم رياضيات أول"} · {state.schoolDisplayName} · الحصص الإضافية:{" "}
                <strong className="num-ltr">{teacherRecord?.extraSessions ?? 14}</strong> حصة
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Link href="/erp/attendance" className="btn btn-outline btn-sm">
                سجل الأعذار
              </Link>
              <Link href="/erp/grades" className="btn btn-dark btn-sm">
                الكنترول والدرجات
              </Link>
            </div>
          </div>

          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">حصص اليوم المسندة</span>
                <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
                  <CalendarDays size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{TEACHER_SCHEDULE.length} حصص</div>
              <span className="kpi-sub">منها حصة انتظار واحدة</span>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">الحاضرون اليوم</span>
                <span className="kpi-icon" style={{ background: "var(--accent-50)", color: "var(--accent)" }}>
                  <CheckCircle2 size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr" style={{ color: "var(--accent)" }}>
                {presentCount} / {state.students.length}
              </div>
              <span className="kpi-sub">رصد فوري في 30 ثانية</span>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">ملفات العلامات</span>
                <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
                  <Award size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{state.assessments.length} ملفات</div>
              <span className="kpi-sub">مرتبطة باعتماد الكنترول</span>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">أعذار غياب واردة</span>
                <span className="kpi-icon" style={{ background: "var(--warning-50)", color: "var(--warning)" }}>
                  <Clock size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr" style={{ color: "var(--warning)" }}>
                {pendingExcusesCount} طلب
              </div>
              <span className="kpi-sub">مرسلة من بوابة الأسرة</span>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">رصد حضور الفصل السريع</div>
                <div className="card-subtitle">تُحدث بوابة ولي الأمر وسجل شؤون الطلبة لحظيًا</div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <select
                  className="select-control"
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                >
                  <option value="الكل">كل الشعب المسندة</option>
                  {Array.from(new Set(state.students.map((s) => s.section))).map((sec) => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
                <button type="button" className="btn btn-dark btn-sm" onClick={markAllPresent}>
                  <CheckCircle2 size={14} /> تحضير الكل حاضر
                </button>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>الطالب</th>
                    <th>الشعبة / الفرع</th>
                    <th>المواظبة</th>
                    <th>الحالة</th>
                    <th>رصد سريع</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.nameAr}</strong>
                        <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          ولي الأمر: {s.guardians[0]?.name ?? "غير محدد"}
                        </div>
                      </td>
                      <td>
                        {s.section}
                        <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{s.branchName}</div>
                      </td>
                      <td className="num-ltr">{s.attendanceRate}%</td>
                      <td>
                        <span className={`badge ${statusBadgeClass(s.todayStatus)}`}>{s.todayStatus}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {ATTENDANCE_STATUSES.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStudentTodayStatus(s.id, st)}
                              className={`btn btn-sm ${s.todayStatus === st ? "btn-primary" : "btn-outline"}`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid-2">
            <section className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">جدول اليوم وحصص الانتظار</div>
                  <div className="card-subtitle">صلاحية المعلم البديل مؤقتة وتنتهي بنهاية الحصة</div>
                </div>
                <CalendarDays size={18} color="var(--primary)" />
              </div>
              <div className="card-body" style={{ display: "grid", gap: 10 }}>
                {TEACHER_SCHEDULE.map((slot) => (
                  <div
                    key={slot.id}
                    style={{
                      padding: 13,
                      borderRadius: 12,
                      background: slot.isSubstitute ? "var(--warning-50)" : "var(--bg-subtle)",
                      border: "1px solid var(--border-light)",
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <strong style={{ fontSize: "calc(13px * var(--ui-font-scale, 1))" }}>{slot.period}</strong>
                      <span className={`badge ${slot.isSubstitute ? "badge-orange" : "badge-blue"}`}>
                        {slot.status}
                      </span>
                    </div>
                    <div style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>
                      <strong>{slot.section}</strong> · {slot.subject} · {slot.room}
                    </div>
                    <div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => pushToast("دفتر الحصة", `تم فتح تحضير (${slot.section} — ${slot.subject}).`, "info")}
                      >
                        <ClipboardCheck size={14} /> فتح دفتر الحصة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">ملفات الدرجات والاعتماد</div>
                  <div className="card-subtitle">تُراجع الدرجات قبل النشر لولي الأمر</div>
                </div>
                <Award size={18} color="var(--primary)" />
              </div>
              <div className="card-body" style={{ display: "grid", gap: 10 }}>
                {state.assessments.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      padding: 13,
                      borderRadius: 12,
                      background: "var(--bg-subtle)",
                      border: "1px solid var(--border-light)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "calc(13px * var(--ui-font-scale, 1))" }}>{a.title}</strong>
                      <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 2 }}>
                        {a.section} · {a.subject} · علامات ناقصة: <span className="num-ltr">{a.missingGradesCount}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className={`badge ${a.status === "منشور" ? "badge-green" : "badge-blue"}`}>
                        {a.status}
                      </span>
                      {a.status === "مسودة" ? (
                        <button type="button" className="btn btn-dark btn-sm" onClick={() => advanceAssessment(a.id)}>
                          رفع للاعتماد
                        </button>
                      ) : (
                        <Link href="/erp/grades" className="btn btn-outline btn-sm">
                          عرض بالكنترول
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid-2">
            <section className="card">
              <div className="card-header">
                <div className="card-title">إرسال واجب أو ملف للشعبة</div>
                <BookMarked size={18} color="var(--primary)" />
              </div>
              <div className="card-body" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  className="input-control"
                  style={{ flex: 1, minWidth: 200 }}
                  placeholder="اكتب عنوان الواجب وتاريخ التسليم..."
                  value={homeworkTitle}
                  onChange={(e) => setHomeworkTitle(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => {
                    if (!homeworkTitle.trim()) return;
                    pushToast("نشر الواجب", `تم إرسال "${homeworkTitle.trim()}" إلى الطلاب وأولياء الأمور.`, "success");
                    setHomeworkTitle("");
                  }}
                >
                  <Send size={15} /> إرسال
                </button>
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <div className="card-title">توثيق ملاحظة سلوكية أو تميّز</div>
                <Shield size={18} color="var(--accent)" />
              </div>
              <div className="card-body" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <select
                  className="select-control"
                  value={behaviorStudentId}
                  onChange={(e) => setBehaviorStudentId(e.target.value)}
                >
                  {state.students.map((st) => (
                    <option key={st.id} value={st.id}>{st.nameAr}</option>
                  ))}
                </select>
                <input
                  className="input-control"
                  style={{ flex: 1, minWidth: 160 }}
                  placeholder="ملاحظة تربوية أو تميّز..."
                  value={behaviorNote}
                  onChange={(e) => setBehaviorNote(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => {
                    if (!behaviorNote.trim()) return;
                    const stName = state.students.find((s) => s.id === behaviorStudentId)?.nameAr ?? "الطالب";
                    pushToast("حفظ الملاحظة", `تم توثيق الملاحظة لملف (${stName}).`, "success");
                    setBehaviorNote("");
                  }}
                >
                  <Sparkles size={14} /> حفظ
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
