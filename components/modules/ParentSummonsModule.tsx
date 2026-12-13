"use client";

import React, { useState } from "react";
import { CalendarDays, Check, Plus, RotateCcw, X } from "lucide-react";
import { useErp } from "@/context/ErpContext";

export function ParentSummonsModuleView() {
  const { state, issueParentSummons, updateSummonsStatus } = useErp();

  const [studentId, setStudentId] = useState(state.students[0]?.id ?? "stu-1");
  const [reason, setReason] = useState("");
  const [meetingDate, setMeetingDate] = useState("2026-12-17");
  const [meetingTime, setMeetingTime] = useState("10:00 صباحًا");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    issueParentSummons(studentId, reason, meetingDate, meetingTime);
    setReason("");
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Quick Form to Issue New Summons */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CalendarDays size={18} color="var(--primary)" />
              <span>إصدار استدعاء ومقابلة ولي أمر جديدة</span>
            </div>
            <div className="card-subtitle">
              يُرسل الإشعار فورًا لحساب ولي الأمر مع تحديد موعد المقابلة ووكيل شؤون الطلبة المختص
            </div>
          </div>
          <span className="badge badge-blue">{state.parentSummons.length} استدعاءات مسجلة</span>
        </div>
        <form onSubmit={handleCreate} className="card-body" style={{ display: "grid", gap: 12 }}>
          <div className="grid-3">
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                الطالب
              </label>
              <select
                className="select-control"
                style={{ width: "100%" }}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameAr} — {s.section}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                تاريخ المقابلة
              </label>
              <input
                required
                type="date"
                className="input-control"
                style={{ width: "100%" }}
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
              />
            </div>
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                الساعة
              </label>
              <input
                required
                className="input-control"
                style={{ width: "100%" }}
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              required
              className="input-control"
              style={{ flex: "1 1 320px" }}
              placeholder="اكتب سبب الاستدعاء..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <button type="submit" className="btn btn-dark">
              <Plus size={15} /> إصدار الاستدعاء الآن
            </button>
          </div>
        </form>
      </div>

      {/* Summons Log Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">سجل استدعاءات ومقابلات أولياء الأمور</div>
            <div className="card-subtitle">تحديث حالة الحضور (مجدول / تم الحضور / ملغي) يوثّق تلقائيًا في ملف الطالب</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الطالب والشعبة</th>
                <th>ولي الأمر والجوال</th>
                <th>سبب الاستدعاء</th>
                <th>الموعد والمشرف</th>
                <th>الحالة</th>
                <th>تحديث الحالة</th>
              </tr>
            </thead>
            <tbody>
              {state.parentSummons.map((sum) => (
                <tr key={sum.id}>
                  <td>
                    <strong>{sum.studentName}</strong>
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{sum.section}</div>
                  </td>
                  <td>
                    <strong>{sum.parentName}</strong>
                    <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                      {sum.parentPhone}
                    </div>
                  </td>
                  <td style={{ maxWidth: 260, fontSize: "calc(12.3px * var(--ui-font-scale, 1))" }}>{sum.reason}</td>
                  <td>
                    <div className="num-ltr" style={{ fontWeight: 700, fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                      {sum.meetingDate} · {sum.meetingTime}
                    </div>
                    <div style={{ fontSize: "calc(11.3px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{sum.supervisorName}</div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        sum.status === "تمت المقابلة"
                          ? "badge-green"
                          : sum.status === "ملغي"
                            ? "badge-red"
                            : "badge-orange"
                      }`}
                    >
                      {sum.status === "تمت المقابلة" ? "تم الحضور" : sum.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                      {sum.status !== "تمت المقابلة" && (
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          onClick={() => updateSummonsStatus(sum.id, "تمت المقابلة")}
                        >
                          <Check size={13} /> تم الحضور
                        </button>
                      )}
                      {sum.status !== "ملغي" && (
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => updateSummonsStatus(sum.id, "ملغي")}
                        >
                          <X size={13} /> إلغاء
                        </button>
                      )}
                      {sum.status !== "مجدول" && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => updateSummonsStatus(sum.id, "مجدول")}
                        >
                          <RotateCcw size={13} /> إعادة جدولة
                        </button>
                      )}
                    </div>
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
