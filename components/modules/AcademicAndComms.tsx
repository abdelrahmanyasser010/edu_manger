"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookMarked,
  Building2,
  Bus,
  CalendarDays,
  CheckCircle2,
  HeartPulse,
  MessageSquare,
  Radio,
  Send,
  Shield,
  Smartphone,
  Sparkles,
  Video,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { formatMoney } from "@/data/edubridgeData";

export function SetupModuleView() {
  const { state } = useErp();
  const [step, setStep] = useState(1);
  const steps = [
    "1. بيانات المدرسة والفروع",
    "2. المناهج والمراحل",
    "3. العام والفصول الدراسية",
    "4. هياكل الرسوم والأقساط",
    "5. صلاحيات بوابة الأسرة",
    "6. الفوترة الإلكترونية",
    "7. الترحيل السنوي",
  ];

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">مراحل إعداد المدرسة</div>
          <div className="card-subtitle">اختر مرحلة لعرض ما يشمله الإعداد. هذه الصفحة للشرح فقط ولا تحفظ التغييرات.</div>
        </div>
        <Building2 size={18} color="var(--primary)" />
      </div>
      <div className="card-body" style={{ display: "grid", gap: 14 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {steps.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={`btn btn-sm ${step === idx + 1 ? "btn-dark" : "btn-outline"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ padding: 16, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
          <strong style={{ fontSize: "calc(14px * var(--ui-font-scale, 1))" }}>{steps[step - 1]}</strong>
          <p style={{ fontSize: "calc(12.8px * var(--ui-font-scale, 1))", color: "var(--text-mid)", marginTop: 6, lineHeight: 1.7 }}>
            {step === 1 && `المدرسة الحالية: ${state.schoolDisplayName} — عدد الفروع المسجلة: ${state.branches.length}.`}
            {step === 2 && "حدد المناهج والمراحل الدراسية التي تعتمدها المدرسة."}
            {step === 3 && "حدد العام الدراسي والفصول والشعب ومواعيد الدراسة."}
            {step === 4 && "أدخل الرسوم ومواعيد استحقاقها وفق سياسة المدرسة."}
            {step === 5 && "اختر المعلومات والخدمات التي يمكن لولي الأمر الاطلاع عليها."}
            {step === 6 && "راجع متطلبات الفوترة الإلكترونية في بلد المدرسة وأكمل إعدادها من قسم الفواتير."}
            {step === 7 && "راجع بيانات الطلاب وخطط انتقالهم إلى الصفوف التالية عند بدء عام دراسي جديد."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function TimetableModuleView() {
  const { state, pushToast } = useErp();
  const [absentTeacher, setAbsentTeacher] = useState(state.staff[0]?.name ?? "أ. عبد الرحمن المالكي");
  const [subTeacher, setSubTeacher] = useState(state.staff[1]?.name ?? "أ. ريم العسيري");

  const slots = [
    { period: "الأولى (07:30)", section: "الثاني المتوسط / أ", subject: "الرياضيات", teacher: "أ. عبد الرحمن المالكي", room: "قاعة 204" },
    { period: "الثانية (08:20)", section: "Grade 9 - A", subject: "Physics (IGCSE)", teacher: "أ. ريم العسيري", room: "مختبر 1" },
    { period: "الثالثة (09:10)", section: "الصف الخامس الابتدائي / ب", subject: "لغتي", teacher: "أ. منيرة التميمي", room: "قاعة 108" },
  ];

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">الجدول الدراسي وإسناد حصص الانتظار والبدلاء</div>
          <div className="card-subtitle">كشف التعارض تلقائيًا ومنح المعلم البديل صلاحية رصد حضور مؤقتة للحصة فقط</div>
        </div>
        <CalendarDays size={18} color="var(--primary)" />
      </div>
      <div className="card-body" style={{ display: "grid", gap: 14 }}>
        <div className="grid-3" style={{ alignItems: "end" }}>
          <div>
            <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 6 }}>المعلم الغائب</label>
            <select className="select-control" style={{ width: "100%" }} value={absentTeacher} onChange={(e) => setAbsentTeacher(e.target.value)}>
              {state.staff.slice(0, 2).map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 6 }}>المعلم البديل</label>
            <select className="select-control" style={{ width: "100%" }} value={subTeacher} onChange={(e) => setSubTeacher(e.target.value)}>
              {state.staff.slice(0, 2).map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => pushToast("تكليف معلم بديل", `تم إسناد ${subTeacher} بدلًا من ${absentTeacher} بصلاحية مؤقتة للحصة.`, "success")}
            >
              إسناد البديل
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => pushToast("فحص التعارضات", "لا توجد تعارضات في القاعات أو المعلمين لهذا الأسبوع.", "success")}
            >
              فحص التعارض
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الحصة</th>
                <th>الشعبة</th>
                <th>المادة</th>
                <th>المعلم</th>
                <th>القاعة</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((s) => (
                <tr key={s.period}>
                  <td><strong>{s.period}</strong></td>
                  <td>{s.section}</td>
                  <td>{s.subject}</td>
                  <td>{s.teacher}</td>
                  <td><span className="badge badge-blue">{s.room}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function BehaviorAndHealthModuleView({ mode }: { mode: "behavior" | "health" | "lms" }) {
  const { state, pushToast, attachBehaviorRecommendation } = useErp();

  const [activeNoteStudentId, setActiveNoteStudentId] = useState<string | null>(null);
  const [activeNoteTitle, setActiveNoteTitle] = useState<string>("");
  const [planTitle, setPlanTitle] = useState<string>("خطة تعديل سلوك فردية + فيديو توجيهي");
  const [planDesc, setPlanDesc] = useState<string>(
    "متابعة يومية بين المرشد الطلابي وولي الأمر مع تطبيق تمارين التعزيز الإيجابي ومشاهدة المقطع التوجيهي."
  );
  const [planSeverity, setPlanSeverity] = useState<"منخفض" | "متوسط" | "عالي">("متوسط");
  const [planVideoUrl, setPlanVideoUrl] = useState<string>(
    "https://edubridge.sa/guidance/positive-behavior-kit"
  );

  if (mode === "health") {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">العيادة المدرسية والسجل الصحي للطلاب</div>
            <div className="card-subtitle">تنبيهات الحساسية، التطعيمات، وتوثيق مراجعات العيادة مع إشعار ولي الأمر</div>
          </div>
          <HeartPulse size={18} color="var(--danger)" />
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الطالب</th>
                <th>الشعبة</th>
                <th>الحالة الصحية وتنبيهات الحساسية</th>
                <th>إجراء العيادة</th>
              </tr>
            </thead>
            <tbody>
              {state.students.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.nameAr}</strong></td>
                  <td>{s.section}</td>
                  <td>
                    {s.allergyAlert ? (
                      <span className="badge badge-red"><AlertTriangle size={12} /> {s.allergyAlert}</span>
                    ) : (
                      <span className="badge badge-green">سجل صحي سليم · التطعيمات مكتملة</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => pushToast("تسجيل مراجعة عيادة", `تم توثيق مراجعة (${s.nameAr}) وإشعار ولي الأمر.`, "info")}
                    >
                      تسجيل زيارة
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === "lms") {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">الواجبات والمواد التعليمية والحصص الأونلاين</div>
            <div className="card-subtitle">متابعة تسليم الواجبات والملفات وجلسات Zoom / Google Meet</div>
          </div>
          <BookMarked size={18} color="var(--primary)" />
        </div>
        <div className="card-body grid-3">
          {[
            { title: "واجب المعادلات التربيعية", meta: "الثاني المتوسط / أ · الرياضيات · التسليم غدًا", rate: "24/28 سلموا" },
            { title: "ورقة عمل الطاقة والحركة (IGCSE)", meta: "Grade 9 - A · Physics", rate: "18/22 سلموا" },
            { title: "جلسة مراجعة أونلاين (Meet)", meta: "اليوم 05:00 م · رابط مدمج", rate: "مجدولة" },
          ].map((hw) => (
            <div key={hw.title} style={{ padding: 14, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
              <span className="badge badge-blue" style={{ marginBottom: 6 }}>{hw.rate}</span>
              <div style={{ fontWeight: 700, fontSize: "calc(13.5px * var(--ui-font-scale, 1))" }}>{hw.title}</div>
              <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 4 }}>{hw.meta}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const behaviorNotesSeed = [
    {
      studentId: "stu-3",
      student: "راكان طارق الدوسري",
      level: "متابعة",
      note: "تكرار التأخر عن الطابور الصباحي + توصية متابعة المرشد الطلابي",
      status: "بانتظار الاعتماد",
    },
    {
      studentId: "stu-1",
      student: "فيصل عبد الله القحطاني",
      level: "تميّز",
      note: "مبادرة متميزة في نادي الروبوت والبرمجة وتعاون قيادي مع زملائه",
      status: "منشور للأسرة",
    },
    {
      studentId: "stu-2",
      student: "لمى عبد الله القحطاني",
      level: "متابعة",
      note: "تحتاج تعزيز الثقة في المشاركة الصفية الشفهية بمادة لغتي",
      status: "مفتوحة للتوجيه",
    },
  ];

  const handleAttachPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNoteStudentId || !planTitle.trim()) return;
    attachBehaviorRecommendation(
      activeNoteStudentId,
      activeNoteTitle,
      planTitle,
      planDesc,
      planSeverity,
      planVideoUrl
    );
    setActiveNoteStudentId(null);
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">السلوك والمواظبة والتوصيات التربوية</div>
              <div className="card-subtitle">توثيق الملاحظات وإرفاق خطة علاجية وفيديو توجيهي تصل مباشرة لبوابة الأسرة</div>
            </div>
            <Shield size={18} color="var(--primary)" />
          </div>
          <div className="card-body" style={{ display: "grid", gap: 10 }}>
            {behaviorNotesSeed.map((b) => (
              <div key={b.studentId} style={{ padding: 13, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)", display: "grid", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong>{b.student}</strong>
                  <span className={`badge ${b.level === "تميّز" ? "badge-green" : "badge-orange"}`}>{b.level} · {b.status}</span>
                </div>
                <p style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{b.note}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => {
                      setActiveNoteStudentId(b.studentId);
                      setActiveNoteTitle(b.note);
                      setPlanSeverity(b.level === "تميّز" ? "منخفض" : "متوسط");
                    }}
                  >
                    <Video size={14} /> إرفاق خطة علاجية وفيديو توجيهي
                  </button>
                </div>
              </div>
            ))}

            {activeNoteStudentId && (
              <form
                onSubmit={handleAttachPlan}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: "var(--primary-50)",
                  border: "1px solid var(--primary-100)",
                  display: "grid",
                  gap: 10,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: "calc(13px * var(--ui-font-scale, 1))", color: "var(--primary)" }}>
                  إرفاق خطة علاجية وفيديو توجيهي لولي أمر:{" "}
                  {state.students.find((s) => s.id === activeNoteStudentId)?.nameAr}
                </div>
                <div className="grid-2">
                  <div>
                    <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                      عنوان الخطة العلاجية
                    </label>
                    <input
                      required
                      className="input-control"
                      style={{ width: "100%" }}
                      value={planTitle}
                      onChange={(e) => setPlanTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                      درجة الأهمية
                    </label>
                    <select
                      className="select-control"
                      style={{ width: "100%" }}
                      value={planSeverity}
                      onChange={(e) =>
                        setPlanSeverity(e.target.value as "منخفض" | "متوسط" | "عالي")
                      }
                    >
                      <option value="منخفض">منخفض</option>
                      <option value="متوسط">متوسط</option>
                      <option value="عالي">عالي</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    تفاصيل التوصية لولي الأمر
                  </label>
                  <textarea
                    rows={2}
                    required
                    className="input-control"
                    style={{ width: "100%", height: "auto", padding: "8px 10px" }}
                    value={planDesc}
                    onChange={(e) => setPlanDesc(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 4 }}>
                    رابط الفيديو التوجيهي التربوي
                  </label>
                  <input
                    className="input-control num-ltr"
                    style={{ width: "100%" }}
                    value={planVideoUrl}
                    onChange={(e) => setPlanVideoUrl(e.target.value)}
                  />
                </div>
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setActiveNoteStudentId(null)}
                  >
                    إلغاء
                  </button>
                  <button type="submit" className="btn btn-accent btn-sm">
                    اعتماد وإرسال لبوابة الأسرة
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">التقرير اليومي لرياض الأطفال والحضانات</div>
              <div className="card-subtitle">النشاط، التغذية، الراحة، والملاحظة اليومية لولي الأمر</div>
            </div>
            <Sparkles size={18} color="var(--accent)" />
          </div>
          <div className="card-body">
            <div style={{ padding: 14, borderRadius: 12, background: "var(--bg-subtle)" }}>
              <strong>تالا فهد الشهري — تمهيدي الزهور</strong>
              <div style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))", color: "var(--text-mid)", marginTop: 6 }}>
                • التغذية: أتمت الوجبة كاملة · • النشاط: تلوين وحروف · • التفاعل: متعاونة ونشيطة
              </div>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                style={{ marginTop: 12 }}
                onClick={() => pushToast("نشر التقرير اليومي", "تم إرسال التقرير اليومي إلى بوابة ولي الأمر.", "success")}
              >
                إرسال التقرير لبوابة الأسرة
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Attached Behavior Recommendations & Video Guides */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Video size={17} color="var(--primary)" />
              <span>الخطط العلاجية السلوكية والفيديوهات التوجيهية المرفقة</span>
            </div>
            <div className="card-subtitle">
              تظهر تلقائيًا في بوابة ولي الأمر (/portal/family) طالما مفتاح «إظهار الملاحظات السلوكية» مفعّل
            </div>
          </div>
          <span className="badge badge-blue">{state.behaviorRecommendations.length} خطط مرفقة</span>
        </div>
        <div className="card-body grid-2">
          {state.behaviorRecommendations.map((rec) => (
            <div
              key={rec.id}
              style={{
                padding: 14,
                borderRadius: 12,
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-light)",
                display: "grid",
                gap: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <strong>{rec.studentName} · <span style={{ fontWeight: 500, color: "var(--text-light)" }}>{rec.section}</span></strong>
                <div style={{ display: "flex", gap: 6 }}>
                  <span className={`badge ${rec.severity === "عالي" ? "badge-red" : rec.severity === "متوسط" ? "badge-orange" : "badge-green"}`}>
                    {rec.severity}
                  </span>
                  <span className={`badge ${rec.status === "محلولة" ? "badge-green" : "badge-blue"}`}>
                    {rec.status}
                  </span>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: "calc(13px * var(--ui-font-scale, 1))", color: "var(--primary)" }}>{rec.planTitle}</div>
              <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{rec.planDescription}</div>
              {rec.videoUrl && (
                <div
                  style={{
                    padding: "7px 10px",
                    borderRadius: 8,
                    background: "var(--primary-50)",
                    border: "1px solid var(--primary-100)",
                    fontSize: "calc(11.8px * var(--ui-font-scale, 1))",
                    color: "var(--primary)",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Video size={14} />
                  <span>فيديو توجيهي مرفق:</span>
                  <span className="num-ltr" style={{ fontWeight: 700 }}>{rec.videoUrl}</span>
                </div>
              )}
              <div style={{ fontSize: "calc(11.3px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                المشرف: {rec.teacherName} · <span className="num-ltr">{rec.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TransportAndCommsModuleView({ mode }: { mode: "transport" | "comms" | "reports" }) {
  const { state, activeRole, currency, pushToast } = useErp();
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const financialReportLevel = state.rolePermissionsMatrix[activeRole]?.["reports.financial"];
  const canViewFinancialReports = financialReportLevel === "view" || financialReportLevel === "manage";

  if (mode === "transport") {
    const routes = [
      { name: "مسار حي الياسمين — الملقا (حافلة 4)", driver: "خالد فهد العنزي", students: 34, capacity: 40, fuelAndMaintSar: 2450, tripStatus: "جارية الآن · 85% من المسار" },
      { name: "مسار حي العليا — السليمانية (حافلة 2)", driver: "سعد المطيري", students: 29, capacity: 35, fuelAndMaintSar: 1980, tripStatus: "وصلت المدرسة · صعود مكتمل" },
      { name: "مسار حي النرجس — النزهة (حافلة 7)", driver: "فهد العتيبي", students: 27, capacity: 32, fuelAndMaintSar: 1740, tripStatus: "جارية الآن · قرب البوابة" },
    ];
    const transportSessions = state.deviceSessions.filter(
      (s) => s.appScope === "app:transport"
    );
    const activeTransportSession = transportSessions.find((s) => s.status === "نشطة");
    const boardedCount = state.students.filter(
      (s) => Boolean(s.busRouteName) && s.todayStatus === "حاضر"
    ).length;
    const totalBusSubscribers = state.students.filter((s) => Boolean(s.busRouteName)).length;

    return (
      <div style={{ display: "grid", gap: 16 }}>
        {/* Driver and bus attendant app status */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Smartphone size={18} color="var(--primary)" />
                <span>تطبيق السائق ومشرفة الحافلة</span>
              </div>
              <div className="card-subtitle">
                تابع الرحلات وسجّل صعود الطلاب ونزولهم وأرسل إشعارًا لولي الأمر عند اقتراب الحافلة
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span className={`badge ${activeTransportSession ? "badge-green" : "badge-red"}`}>
                <Radio size={12} /> {activeTransportSession ? "متصل حيّاً الآن" : "الجلسة مُبطلة"}
              </span>
              <span className="badge badge-blue">مساحة نقل مستقلة</span>
            </div>
          </div>
          <div className="card-body" style={{ display: "grid", gap: 12 }}>
            <div className="grid-3">
              <div style={{ padding: 12, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>جهاز السائق المتصل</div>
                <div style={{ fontWeight: 800, fontSize: "calc(13.5px * var(--ui-font-scale, 1))", marginTop: 3 }}>
                  {activeTransportSession ? activeTransportSession.userName : "لا يوجد جهاز متصل"}
                </div>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 2 }}>
                  {activeTransportSession
                    ? `${activeTransportSession.deviceName} · ${activeTransportSession.lastUsedAt}`
                    : "تم إبطال جلسة السائق من إعدادات الأمان"}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>الرحلات النشطة الآن</div>
                <div className="num-ltr" style={{ fontWeight: 800, fontSize: "calc(19px * var(--ui-font-scale, 1))", color: "var(--primary)", marginTop: 2 }}>
                  3 / 3 حافلات
                </div>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--accent)" }}>تتبع مباشر · تغطية شمال الرياض</div>
              </div>
              <div style={{ padding: 12, borderRadius: 12, background: "var(--bg-subtle)", border: "1px solid var(--border-light)" }}>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>الطلاب المسجل صعودهم</div>
                <div className="num-ltr" style={{ fontWeight: 800, fontSize: "calc(19px * var(--ui-font-scale, 1))", color: "var(--accent)", marginTop: 2 }}>
                  {boardedCount} / {totalBusSubscribers}
                </div>
                <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>متزامن مع كشف الحضور وبوابة الأسرة</div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", paddingTop: 6, borderTop: "1px solid var(--border-light)" }}>
              <span style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>
                إجمالي الركاب في الرحلات الجارية حاليًا: <strong>90 طالبًا</strong> عبر أحياء الياسمين والملقا والعليا والنرجس.
              </span>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() =>
                  pushToast(
                    "إشعار تطبيق النقل",
                    "تم إرسال تنبيه «الحافلة على بُعد 5 دقائق» لأولياء أمور مسار حي الياسمين والملقا.",
                    "success"
                  )
                }
              >
                <Radio size={14} /> إرسال تنبيه قرب الوصول لأولياء الأمور
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">إدارة أسطول الحافلات وتكاليف التشغيل</div>
              <div className="card-subtitle">خطوط السير، الإشغال، وتكلفة الوقود والصيانة لكل حافلة</div>
            </div>
            <Bus size={18} color="var(--primary)" />
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>المسار والحافلة</th>
                  <th>السائق</th>
                  <th>الإشغال</th>
                  <th>تكلفة الوقود والصيانة</th>
                  <th>حالة تشغيل الحافلة</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((r) => (
                  <tr key={r.name}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.driver}</td>
                    <td className="num-ltr">{r.students} / {r.capacity}</td>
                    <td className="num-ltr" style={{ fontWeight: 700 }}>{formatMoney(r.fuelAndMaintSar, currency)}</td>
                    <td><span className="badge badge-green">{r.tripStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  const reportNames = [
    "تقرير الحضور والغياب الشهري",
    "المتغيبون اليوم بدون عذر",
    "تحليل نتائج المواد والشعب",
    "التحصيل اليومي لكل صندوق وبنك",
    "أعمار الذمم المدينة (المتأخرات)",
    "ربحية كل فرع شاملة الرواتب والصيانة",
  ].filter((report) => canViewFinancialReports || !["التحصيل اليومي لكل صندوق وبنك", "أعمار الذمم المدينة (المتأخرات)", "ربحية كل فرع شاملة الرواتب والصيانة"].includes(report));

  if (mode === "comms") {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">مركز التواصل والتعاميم وقوالب واتساب</div>
            <div className="card-subtitle">إرسال موجه عبر تطبيق الأسرة وواتساب والرسائل القصيرة</div>
          </div>
          <MessageSquare size={18} color="var(--primary)" />
        </div>
        <div className="card-body" style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              className="input-control"
              style={{ flex: 1, minWidth: 240 }}
              placeholder="اكتب تعميمًا موجهًا لأولياء أمور المدرسة..."
              value={broadcastMsg}
              onChange={(e) => setBroadcastMsg(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => {
                if (!broadcastMsg.trim()) return;
                pushToast("إرسال التعميم", "تم جدولة وإرسال التعميم عبر تطبيق الأسرة وواتساب.", "success");
                setBroadcastMsg("");
              }}
            >
              <Send size={15} /> إرسال الآن
            </button>
          </div>
          <div className="grid-3">
            {[
              "قالب تنبيه غياب بدون عذر (واتساب فوري)",
              "قالب تذكير قسط + رابط الدفع الإلكتروني",
              "نموذج موافقة ولي أمر على رحلة مدرسية",
            ].map((tpl) => (
              <div key={tpl} style={{ padding: 12, borderRadius: 10, background: "var(--bg-subtle)", fontSize: "calc(12.5px * var(--ui-font-scale, 1))", fontWeight: 600 }}>
                <CheckCircle2 size={14} color="var(--accent)" style={{ verticalAlign: "middle", marginLeft: 6 }} />
                {tpl}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">مؤشر الإنذار المبكر للطلاب</div>
            <div className="card-subtitle">{canViewFinancialReports ? "تحليل يربط الغياب والمعدل والرسوم المتأخرة بأسباب واضحة" : "متابعة الحضور والمعدل الدراسي ومؤشرات رعاية الطلاب"}</div>
          </div>
          <BarChart3 size={18} color="var(--primary)" />
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الطالب</th>
                <th>نسبة الحضور</th>
                <th>المعدل</th>
                {canViewFinancialReports && <th>المستحق</th>}
                <th>سبب التنبيه والتوصية</th>
              </tr>
            </thead>
            <tbody>
              {state.students.filter((s) => s.attendanceRate < 90 || (canViewFinancialReports && s.balanceDueSar > 5000)).map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.nameAr}</strong><div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{s.section}</div></td>
                  <td className="num-ltr"><span className="badge badge-red">{s.attendanceRate}%</span></td>
                  <td className="num-ltr">{s.academicAvg}%</td>
                  {canViewFinancialReports && <td className="num-ltr" style={{ fontWeight: 700 }}>{formatMoney(s.balanceDueSar, currency)}</td>}
                  <td style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))" }}>
                    تراجع المواظبة تحت 85% + غياب اليوم بدون عذر — يوصى بتواصل المرشد الطلابي مع ولي الأمر.
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">حزمة التقارير التنفيذية الجاهزة للتصدير (PDF / Excel)</div>
        </div>
        <div className="card-body grid-3">
          {reportNames.map((rep) => (
            <button
              key={rep}
              type="button"
              className="btn btn-outline"
              style={{ justifyContent: "flex-start" }}
              onClick={() => pushToast("تجهيز التقرير", `تم تجهيز (${rep}) للتصدير بنجاح.`, "success")}
            >
              {rep}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
