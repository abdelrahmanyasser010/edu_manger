"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowUpLeft,
  Activity,
  Banknote,
  Bus,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  HeartPulse,
  Package,
  Plus,
  Search,
  TrendingUp,
  UserRoundCog,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";
import ErpSidebar from "@/components/ErpSidebar";
import ErpHeader from "@/components/ErpHeader";
import { useErp } from "@/context/ErpContext";
import {
  MONTHLY_FINANCE_SERIES,
  ROLE_DEFINITIONS,
  RoleId,
  STAGE_ATTENDANCE_STATS,
  formatMoney,
} from "@/data/edubridgeData";

export default function ErpExecutiveDashboard() {
  const {
    state,
    activeRole,
    currency,
    selectedBranchId,
    approveExpenseAndPostGl,
    clearCheque,
  } = useErp();

  const [tableFilter, setTableFilter] = useState<"all" | "expenses" | "cheques">("all");
  const [query, setQuery] = useState("");

  const visibleBranches =
    selectedBranchId === "all"
      ? state.branches
      : state.branches.filter((b) => b.id === selectedBranchId);

  const totalStudents = visibleBranches.reduce((sum, b) => sum + b.studentsCount, 0);
  const totalRevenue = visibleBranches.reduce((sum, b) => sum + b.revenueSar, 0);
  const totalExpenses = visibleBranches.reduce((sum, b) => sum + b.expensesSar, 0);
  const netSurplus = totalRevenue - totalExpenses;
  const pendingCount =
    state.expenses.filter((e) => e.status === "بانتظار الاعتماد").length +
    state.cheques.filter((c) => c.status === "في الحافظة").length;

  const activeBranchName = selectedBranchId === "all"
    ? null
    : state.branches.find((branch) => branch.id === selectedBranchId)?.name.split(" — ")[0] ?? null;
  const roleStudents = activeBranchName
    ? state.students.filter((student) => student.branchName.includes(activeBranchName))
    : state.students;
  const roleStaff = activeBranchName
    ? state.staff.filter((member) => member.branchName.includes(activeBranchName))
    : state.staff;
  const roleInvoices = activeBranchName
    ? state.invoices.filter((invoice) => roleStudents.some((student) => student.id === invoice.studentId))
    : state.invoices;

  const rolePermissions = state.rolePermissionsMatrix[activeRole] ?? {};
  const roleDefinition = ROLE_DEFINITIONS.find((role) => role.id === activeRole) ?? ROLE_DEFINITIONS[0];
  const averageAttendance = roleStudents.length
    ? Math.round(roleStudents.reduce((sum, student) => sum + student.attendanceRate, 0) / roleStudents.length)
    : 0;
  const studentsPresent = roleStudents.filter((student) => student.todayStatus === "حاضر").length;
  const unpaidInvoices = roleInvoices.filter((invoice) => invoice.status !== "مدفوعة").length;
  const pendingLeaves = state.leaveRequests.filter((request) => request.status === "بانتظار الاعتماد").length;
  const payrollReady = roleStaff.filter((staff) => staff.payRunStatus === "جاهز للصرف").length;
  const busCount = state.configuratorCanvas.nodes.filter((node) => node.type === "bus").length;
  const totalWalletBalance = roleStudents.reduce((sum, student) => sum + student.walletBalanceSar, 0);

  const roleWorkspace: Partial<Record<RoleId, {
    title: string;
    description: string;
    metrics: Array<{ label: string; value: string; note: string; icon: React.ComponentType<{ size?: number }> }>;
    shortcuts: Array<{ label: string; detail: string; href: string; icon: React.ComponentType<{ size?: number }> }>;
    focus: string[];
  }>> = {
    academic_admin: {
      title: "الشؤون التعليمية",
      description: "متابعة الحضور والجداول والدرجات والواجبات ضمن صلاحيات وكيل الشؤون التعليمية.",
      metrics: [
        { label: "الطلاب المسجلون", value: roleStudents.length.toLocaleString("en-US"), note: "حسب الفروع المحددة", icon: GraduationCap },
        { label: "الحضور اليوم", value: `${studentsPresent.toLocaleString("en-US")} طالب`, note: `${averageAttendance}% متوسط المواظبة`, icon: ClipboardCheck },
        { label: "سجلات التقييم", value: state.assessments.length.toLocaleString("en-US"), note: "في دورة الكنترول الحالية", icon: FileCheck2 },
        { label: "الشعب والفصول", value: state.configuratorCanvas.nodes.filter((node) => node.type === "section").length.toLocaleString("en-US"), note: "في مخطط المدرسة", icon: Users },
      ],
      shortcuts: [
        { label: "الحضور والبوابة", detail: "مراجعة حضور اليوم", href: "/erp/attendance", icon: ClipboardCheck },
        { label: "الجدول والبدلاء", detail: "متابعة الجدول والتغطية", href: "/erp/timetable", icon: CalendarDays },
        { label: "الدرجات والكنترول", detail: "التقييمات وقوالب نور", href: "/erp/grades", icon: FileCheck2 },
        { label: "الواجبات والتعلّم", detail: "متابعة أعمال الصف", href: "/erp/lms", icon: FileText },
      ],
      focus: ["مراجعة رصد الحضور", "متابعة الجداول والبدلاء", "إقفال تقييمات الفترة"],
    },
    student_affairs: {
      title: "مساحة شؤون الطلبة",
      description: "القبول وملفات الطلاب والحضور والرعاية السلوكية والصحية.",
      metrics: [
        { label: "طلبات القبول", value: state.applicants.length.toLocaleString("en-US"), note: "طلبات في مسار التسجيل", icon: FileCheck2 },
        { label: "ملفات الطلاب", value: roleStudents.length.toLocaleString("en-US"), note: "ملفات قابلة للمراجعة", icon: GraduationCap },
        { label: "استدعاءات أولياء الأمور", value: state.parentSummons.length.toLocaleString("en-US"), note: "سجلات المتابعة", icon: Users },
        { label: "الأعذار الطبية", value: state.medicalExcuses.length.toLocaleString("en-US"), note: "طلبات عبر صحتي", icon: HeartPulse },
      ],
      shortcuts: [
        { label: "دليل الطلاب", detail: "ملف الطالب 360 والأسرة", href: "/erp/students", icon: GraduationCap },
        { label: "طلبات القبول", detail: "متابعة التسجيل والمقابلات", href: "/erp/admissions", icon: FileCheck2 },
        { label: "الاستدعاءات", detail: "تنظيم اجتماعات أولياء الأمور", href: "/erp/summons", icon: Users },
        { label: "السلوك والعيادة", detail: "الرعاية والخطط العلاجية", href: "/erp/behavior", icon: HeartPulse },
      ],
      focus: ["طلبات القبول الجديدة", "الأعذار بانتظار المراجعة", "خطط المتابعة الطلابية"],
    },
    accountant: {
      title: "المساحة المالية",
      description: "الفواتير والتحصيل والمصروفات والقيود المالية وفق صلاحيات المحاسبة.",
      metrics: [
        { label: "فواتير بانتظار السداد", value: unpaidInvoices.toLocaleString("en-US"), note: "من سجل الفواتير", icon: FileText },
        { label: "مستحقات الطلاب", value: formatMoney(roleStudents.reduce((sum, student) => sum + student.balanceDueSar, 0), currency), note: "إجمالي الأرصدة الحالية", icon: Wallet },
        { label: "مصروفات بانتظار الاعتماد", value: state.expenses.filter((expense) => expense.status === "بانتظار الاعتماد").length.toLocaleString("en-US"), note: "تحتاج مراجعة", icon: Banknote },
        { label: "شيكات في الحافظة", value: state.cheques.filter((cheque) => cheque.status === "في الحافظة").length.toLocaleString("en-US"), note: "تحتاج متابعة التحصيل", icon: FileCheck2 },
      ],
      shortcuts: [
        { label: "الرسوم والفواتير", detail: "المستحقات والتحصيل", href: "/erp/fees", icon: Wallet },
        { label: "الفوترة الإلكترونية", detail: "ZATCA والإشعارات الدائنة", href: "/erp/e-invoicing", icon: FileText },
        { label: "الأستاذ العام", detail: "القيود والمصروفات", href: "/erp/accounting", icon: Banknote },
        { label: "الشيكات", detail: "الحافظة وحالات التحصيل", href: "/erp/cheques", icon: FileCheck2 },
      ],
      focus: ["مصروفات بانتظار الاعتماد", "الفواتير المستحقة", "مطابقة التحصيل والشيكات"],
    },
    hr_store: {
      title: "مساحة الموارد البشرية والتشغيل",
      description: "إدارة الموظفين والرواتب والإجازات والمخازن وفق المهام المسندة.",
      metrics: [
        { label: "الموظفون", value: roleStaff.length.toLocaleString("en-US"), note: "في سجلات المدرسة", icon: UserRoundCog },
        { label: "مسيرات جاهزة", value: payrollReady.toLocaleString("en-US"), note: "جاهزة للصرف", icon: Wallet },
        { label: "طلبات إجازة معلقة", value: pendingLeaves.toLocaleString("en-US"), note: "تحتاج قرارًا", icon: CalendarDays },
        { label: "طلبات المخزن", value: state.purchaseOrders.length.toLocaleString("en-US"), note: "طلبات شراء واستلام", icon: Package },
      ],
      shortcuts: [
        { label: "الرواتب والتأمينات", detail: "مسيرات الرواتب وملفات التحويل", href: "/erp/hr?tab=payroll", icon: Wallet },
        { label: "الإقامات والإجازات", detail: "الوثائق والطلبات", href: "/erp/hr?tab=compliance", icon: CalendarDays },
        { label: "تقييم الأداء", detail: "مراجعات الموظفين", href: "/erp/hr?tab=performance", icon: UserRoundCog },
        { label: "المخزون والمشتريات", detail: "المستودع وأوامر الشراء", href: "/erp/store", icon: Package },
      ],
      focus: ["طلبات الإجازة بانتظار الاعتماد", "الوثائق القريبة من الانتهاء", "استلام أوامر الشراء"],
    },
    transport_supervisor: {
      title: "مساحة النقل المدرسي",
      description: "متابعة الحافلات والرحلات وطلبات انصراف الطلاب.",
      metrics: [
        { label: "الحافلات", value: busCount.toLocaleString("en-US"), note: "مرتبطة بمخطط المدرسة", icon: Bus },
        { label: "طلاب مسجلون", value: roleStudents.length.toLocaleString("en-US"), note: "ضمن فروع المدرسة", icon: GraduationCap },
        { label: "طلبات الانصراف", value: state.pickupCalls.length.toLocaleString("en-US"), note: "طلبات أولياء الأمور المسجلة", icon: ClipboardCheck },
        { label: "متوسط المواظبة", value: `${averageAttendance}%`, note: "لطلاب الفروع", icon: Activity },
      ],
      shortcuts: [
        { label: "النقل والحافلات", detail: "الرحلات والمسارات", href: "/erp/transport", icon: Bus },
        { label: "تطبيق مشرف النقل", detail: "إدارة الرحلات وحضور الطلاب", href: "/erp/transport?context=app%3Atransport", icon: ClipboardCheck },
        { label: "التواصل والتعاميم", detail: "التنبيهات المدرسية", href: "/erp/comms", icon: FileText },
      ],
      focus: ["حالة الرحلات المدرسية", "قائمة الصعود والتنبيهات", "طلبات نداء الانصراف"],
    },
    canteen_operator: {
      title: "مساحة المقصف",
      description: "مؤشرات محفظة الطلاب والمخزون المرتبطة بنشاط المقصف.",
      metrics: [
        { label: "طلاب المدرسة", value: roleStudents.length.toLocaleString("en-US"), note: "ضمن نطاق المدرسة", icon: GraduationCap },
        { label: "أرصدة المحافظ", value: formatMoney(totalWalletBalance, currency), note: "إجمالي أرصدة المقصف", icon: Wallet },
        { label: "أرصدة منخفضة", value: roleStudents.filter((student) => student.walletBalanceSar <= 50).length.toLocaleString("en-US"), note: "تحتاج متابعة الأسرة", icon: Users },
        { label: "عناصر المخزون", value: state.storeItems.length.toLocaleString("en-US"), note: "في المستودع", icon: Package },
      ],
      shortcuts: [
        { label: "مخزون المدرسة", detail: "عرض المواد المتاحة للمقصف", href: "/erp/store", icon: Package },
      ],
      focus: ["مراجعة المواد المتاحة", "متابعة الأرصدة المنخفضة", "طلبات الصرف للمقصف"],
    },
  };

  const hasDashboardAccess = rolePermissions["dashboard.summary"] !== "none";
  const selectedRoleWorkspace = roleWorkspace[activeRole];

  const maxBarValue = Math.max(...MONTHLY_FINANCE_SERIES.map((d) => d.revenueSar));

  const actionRows = [
    ...state.expenses.map((e) => ({
      id: e.id,
      type: "expenses" as const,
      kindLabel: e.kind,
      title: e.title,
      party: `${e.branchName} · ${e.costCenter}`,
      date: e.date,
      amountSar: e.totalSar,
      status: e.status,
      actionable: e.status === "بانتظار الاعتماد",
      onAction: () => approveExpenseAndPostGl(e.id),
      actionLabel: "اعتماد وترحيل",
    })),
    ...state.cheques.map((c) => ({
      id: c.id,
      type: "cheques" as const,
      kindLabel: "شيك بنكي",
      title: `شيك ${c.chequeNo} — ${c.studentName}`,
      party: `${c.bankName} · فاتورة ${c.invoiceNo}`,
      date: c.dueDate,
      amountSar: c.amountSar,
      status: c.status,
      actionable: c.status === "في الحافظة" || c.status === "مودع للتحصيل",
      onAction: () => clearCheque(c.id),
      actionLabel: "تحصيل الشيك",
    })),
  ].filter((row) => {
    if (tableFilter !== "all" && row.type !== tableFilter) return false;
    if (query.trim() && !row.title.includes(query.trim()) && !row.party.includes(query.trim())) {
      return false;
    }
    return true;
  });

  if (!hasDashboardAccess) {
    return (
      <div className="dashboard-shell">
        <ErpSidebar />
        <div className="main-content">
          <ErpHeader title="لوحة القيادة" />
          <main className="page-body">
            <section className="erp-access-denied card">
              <span className="erp-access-denied-icon"><UserRoundCog size={22} /></span>
              <div><h1>لوحة القيادة غير متاحة لهذا الدور</h1><p>اختر دورًا آخر من قائمة «الدور النشط» أعلى الصفحة لفتح مساحة العمل المناسبة.</p></div>
            </section>
          </main>
        </div>
      </div>
    );
  }

  if (selectedRoleWorkspace) {
    return (
      <div className="dashboard-shell">
        <ErpSidebar />
        <div className="main-content">
          <ErpHeader title={selectedRoleWorkspace.title} />
          <main className="page-body">
            <div className="erp-role-dashboard-head">
              <div className="erp-role-dashboard-title">
                <span className="erp-role-dashboard-icon"><UserRoundCog size={19} /></span>
                <div><span className="erp-eyebrow">{roleDefinition.shortLabel} · مساحة العمل</span><h1>{selectedRoleWorkspace.title}</h1><p>{selectedRoleWorkspace.description}</p></div>
              </div>
              <span className="erp-scope-badge">{roleDefinition.scope}</span>
            </div>

            <section className="kpi-grid erp-role-kpis">
              {selectedRoleWorkspace.metrics.map((metric) => {
                const Icon = metric.icon;
                return <article className="kpi-card" key={metric.label}>
                  <div className="erp-role-kpi-icon"><Icon size={17} /></div>
                  <div className="kpi-label">{metric.label}</div>
                  <div className="kpi-value">{metric.value}</div>
                  <div className="kpi-sub">{metric.note}</div>
                </article>;
              })}
            </section>

            <section className="erp-role-dashboard-grid">
              <article className="card erp-role-focus-card">
                <div className="card-header"><div><div className="card-title">أولويات مساحة العمل</div><div className="card-subtitle">مؤشرات ومتابعات تناسب الدور الحالي</div></div></div>
                <div className="erp-focus-list">
                  {selectedRoleWorkspace.focus.map((item, index) => <div className="erp-focus-row" key={item}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item}</strong><ArrowUpRight size={15} /></div>)}
                </div>
              </article>
              <article className="card erp-role-shortcuts-card">
                <div className="card-header"><div><div className="card-title">الوصول السريع</div><div className="card-subtitle">الشاشات المسموح بها لهذا الدور</div></div></div>
                <div className="erp-role-shortcuts">
                  {selectedRoleWorkspace.shortcuts.map((shortcut) => {
                    const Icon = shortcut.icon;
                    return <Link href={shortcut.href} className="erp-role-shortcut" key={`${shortcut.href}-${shortcut.label}`}><span><Icon size={16} /></span><strong>{shortcut.label}<small>{shortcut.detail}</small></strong><ArrowLeft size={14} /></Link>;
                  })}
                </div>
              </article>
            </section>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <ErpSidebar />
      <div className="main-content">
        <ErpHeader title="لوحة القيادة التنفيذية" />

        <main className="page-body">
          {/* EduBridge Dashboard Welcome */}
          <div className="erp-page-head dashboard-welcome">
            <div className="dashboard-welcome-copy">
              <span className="dashboard-welcome-eyebrow">EDUBRIDGE · لوحة المدرسة</span>
              <h1 className="erp-page-title dashboard-welcome-title">نظرة عامة على المدرسة</h1>
              <p className="erp-page-sub dashboard-welcome-sub">
                <strong>{state.schoolDisplayName}</strong>
                <span>الفصل الدراسي الأول 2026–2027 · ملخص أداء المدرسة التعليمي والمالي والتشغيلي</span>
              </p>
            </div>
            <div className="dashboard-welcome-actions">
              <Link href="/erp/finance" className="btn btn-outline btn-sm">
                تقارير المالية والأستاذ العام
              </Link>
              <Link href="/erp/students" className="btn btn-primary btn-sm">
                <Plus size={15} /> تسجيل طالب جديد
              </Link>
            </div>
          </div>

          {/* 4 High-Contrast KPI Cards */}
          <section className="kpi-grid" style={{ marginBottom: 18 }}>
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">إجمالي الطلاب المقيدين</span>
                <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
                  <GraduationCap size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{totalStudents.toLocaleString("en-US")}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="kpi-sub">نسبة الحضور اليوم</span>
                <span className="badge badge-green num-ltr">95.4%</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">إيرادات الرسوم والتحصيل</span>
                <span className="kpi-icon" style={{ background: "var(--accent-50)", color: "var(--accent)" }}>
                  <Wallet size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{formatMoney(totalRevenue, currency)}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="kpi-sub">نسبة التحصيل الفصلي</span>
                <span className="badge badge-green num-ltr">+11.2%</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">المصروفات والرواتب والصيانة</span>
                <span className="kpi-icon" style={{ background: "var(--warning-50)", color: "var(--warning)" }}>
                  <Wrench size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{formatMoney(totalExpenses, currency)}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="kpi-sub">صافي الفائض</span>
                <span className="badge badge-blue num-ltr">{formatMoney(netSurplus, currency)}</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">اعتمادات بانتظار المراجعة</span>
                <span className="kpi-icon" style={{ background: "var(--danger-50)", color: "var(--danger)" }}>
                  <ClipboardCheck size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{pendingCount}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="kpi-sub">مصروفات وشيكات</span>
                <Link href="/erp/finance" style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", fontWeight: 700, color: "var(--primary)", whiteSpace: "nowrap" }}>
                  مراجعة ←
                </Link>
              </div>
            </div>
          </section>

          {/* Real Clean SVG Charts Row */}
          <section className="grid-2" style={{ marginBottom: 18 }}>
            {/* Revenue vs Expenses SVG Bar Chart */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">التدفق المالي الشهري (الإيرادات مقابل المصروفات)</div>
                  <div className="card-subtitle">مقارنة التحصيل الدراسي بالتكاليف التشغيلية والرواتب والصيانة</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: "calc(11.5px * var(--ui-font-scale, 1))", fontWeight: 600 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 3, background: "var(--primary)" }} /> الإيرادات
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 3, background: "#CBD5E1" }} /> المصروفات
                  </span>
                </div>
              </div>
              <div className="card-body">
                <svg viewBox="0 0 560 205" style={{ width: "100%", height: "auto", display: "block" }}>
                  {[0, 1, 2, 3].map((step) => {
                    const y = 20 + step * 48;
                    return (
                      <line
                        key={step}
                        x1="12"
                        y1={y}
                        x2="548"
                        y2={y}
                        stroke="#EDF1F7"
                        strokeWidth="1"
                      />
                    );
                  })}
                  {MONTHLY_FINANCE_SERIES.map((pt, idx) => {
                    const groupX = 28 + idx * 88;
                    const revH = Math.round((pt.revenueSar / maxBarValue) * 140);
                    const expH = Math.round((pt.expensesSar / maxBarValue) * 140);
                    return (
                      <g key={pt.month}>
                        <rect
                          x={groupX}
                          y={166 - revH}
                          width="24"
                          height={revH}
                          rx="6"
                          fill="var(--primary)"
                        />
                        <rect
                          x={groupX + 29}
                          y={166 - expH}
                          width="24"
                          height={expH}
                          rx="6"
                          fill="#CBD5E1"
                        />
                        <text
                          x={groupX + 26}
                          y="190"
                          textAnchor="middle"
                          fontSize="11.5"
                          fill="#64748B"
                          fontWeight="600"
                        >
                          {pt.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 12,
                    borderTop: "1px solid var(--border-light)",
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: 10,
                  }}
                >
                  {visibleBranches.map((br) => (
                    <div
                      key={br.id}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 10,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-light)",
                      }}
                    >
                      <div style={{ fontSize: "calc(12.2px * var(--ui-font-scale, 1))", fontWeight: 700, color: "var(--text-dark)" }}>{br.name}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(11.5px * var(--ui-font-scale, 1))", marginTop: 4 }}>
                        <span style={{ color: "var(--text-light)" }}>صافي الفرع</span>
                        <strong className="num-ltr" style={{ color: "var(--accent)" }}>
                          {formatMoney(br.revenueSar - br.expensesSar, currency)}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Attendance Ring & Stage Breakdown */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">مؤشر الحضور اليومي حسب المراحل</div>
                  <div className="card-subtitle">رصد لحظي متصل ببوابة المعلم وبوابة ولي الأمر</div>
                </div>
                <Link href="/erp/attendance" className="btn btn-outline btn-sm">
                  إدارة الحضور <ArrowLeft size={13} />
                </Link>
              </div>
              <div className="card-body" style={{ display: "grid", gap: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
                  <svg width="92" height="92" viewBox="0 0 92 92">
                    <circle cx="46" cy="46" r="38" fill="none" stroke="#EDF1F7" strokeWidth="9" />
                    <circle
                      cx="46"
                      cy="46"
                      r="38"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="9"
                      strokeDasharray={`${2 * Math.PI * 38 * 0.954} ${2 * Math.PI * 38}`}
                      strokeLinecap="round"
                      transform="rotate(-90 46 46)"
                    />
                    <text
                      x="46"
                      y="50"
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="800"
                      fill="var(--text-dark)"
                    >
                      95.4%
                    </text>
                  </svg>
                  <div style={{ display: "grid", gap: 4 }}>
                    <div style={{ fontSize: "calc(15px * var(--ui-font-scale, 1))", fontWeight: 800, color: "var(--text-dark)" }}>
                      1,251 طالبًا حاضرًا اليوم
                    </div>
                    <div style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                      54 غيابًا مسجلًا (منهم 38 بعذر طبي و16 بانتظار التواصل مع ولي الأمر)
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                      <span className="badge badge-green">
                        <TrendingUp size={12} /> أعلى من المتوسط بـ 1.8%
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gap: 11 }}>
                  {STAGE_ATTENDANCE_STATS.map((st) => (
                    <div key={st.stage}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "calc(12.2px * var(--ui-font-scale, 1))", marginBottom: 5 }}>
                        <span style={{ fontWeight: 600 }}>{st.stage}</span>
                        <span style={{ color: "var(--text-light)" }}>
                          <strong className="num-ltr" style={{ color: "var(--text-dark)" }}>
                            {st.presentPct}%
                          </strong>{" "}
                          · ({st.absentCount} غائب)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${st.presentPct}%`,
                            background: st.presentPct >= 95 ? "var(--accent)" : "var(--primary)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Managely-Style Dense Filterable Action Table */}
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">العمليات المالية والاعتمادات الحديثة</div>
                <div className="card-subtitle">اعتماد المصروفات وأوامر الصيانة وتحصيل الشيكات بترحيل فوري للأستاذ العام</div>
              </div>
              <Link href="/erp/finance" className="btn btn-outline btn-sm">
                عرض كل المعاملات <ArrowUpLeft size={14} />
              </Link>
            </div>

            <div className="erp-filter-bar">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[
                  { id: "all", label: `الكل (${state.expenses.length + state.cheques.length})` },
                  { id: "expenses", label: `مصروفات وصيانة (${state.expenses.length})` },
                  { id: "cheques", label: `حافظة الشيكات (${state.cheques.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTableFilter(f.id as typeof tableFilter)}
                    className={`btn btn-sm ${tableFilter === f.id ? "btn-dark" : "btn-outline"}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="erp-search-box" style={{ background: "#ffffff", width: 230 }}>
                <Search size={14} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="تصفية حسب البيان أو الفرع..."
                />
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>النوع</th>
                    <th>البيان</th>
                    <th>الفرع / المركز</th>
                    <th>التاريخ</th>
                    <th>المبلغ</th>
                    <th>الحالة</th>
                    <th>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {actionRows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <span className="badge badge-gray">{row.kindLabel}</span>
                      </td>
                      <td style={{ fontWeight: 700 }}>{row.title}</td>
                      <td style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{row.party}</td>
                      <td className="num-ltr" style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{row.date}</td>
                      <td className="num-ltr" style={{ fontWeight: 800 }}>
                        {formatMoney(row.amountSar, currency)}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            row.status.includes("مرحّل") || row.status === "محصّل"
                              ? "badge-green"
                              : row.status === "مرتد"
                              ? "badge-red"
                              : "badge-orange"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td>
                        {row.actionable ? (
                          <button type="button" onClick={row.onAction} className="btn btn-dark btn-sm">
                            {row.actionLabel}
                          </button>
                        ) : (
                          <span style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <CheckCircle2 size={14} /> مكتمل
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
