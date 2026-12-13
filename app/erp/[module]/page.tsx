"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookMarked,
  Bot,
  Building2,
  Bus,
  CalendarDays,
  Check,
  ClipboardCheck,
  Download,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  HeartPulse,
  KeyRound,
  MessageSquare,
  Network,
  Package,
  Palette,
  QrCode,
  Receipt,
  RotateCcw,
  Shield,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import ErpSidebar from "@/components/ErpSidebar";
import ErpHeader from "@/components/ErpHeader";
import SchoolBrandingCustomizer from "@/components/SchoolBrandingCustomizer";
import StudentProfileModal from "@/components/StudentProfileModal";
import ZatcaInvoiceModal from "@/components/ZatcaInvoiceModal";
import {
  AdmissionsModuleView,
  AttendanceModuleView,
} from "@/components/modules/AttendanceAndAdmissions";
import {
  GradesModuleView,
  LibraryModuleView,
  MaintenanceModuleView,
  StoreModuleView,
} from "@/components/modules/OperationsAndControl";
import { ParentSummonsModuleView } from "@/components/modules/ParentSummonsModule";
import { RbacAndSessionsModuleView } from "@/components/modules/RbacAndSessionsModule";
import { SaudiHrModuleView, HrTabKey } from "@/components/modules/SaudiHrModule";
import { SchoolConfiguratorCanvas } from "@/components/modules/SchoolConfiguratorCanvas";
import {
  BehaviorAndHealthModuleView,
  SetupModuleView,
  TimetableModuleView,
  TransportAndCommsModuleView,
} from "@/components/modules/AcademicAndComms";
import { useErp } from "@/context/ErpContext";
import {
  FamilyPortalToggles,
  InvoiceRecord,
  StudentRecord,
  formatMoney,
  getCurrencyConfig,
} from "@/data/edubridgeData";
import { downloadCsvUtf8Bom } from "@/lib/exportHelpers";

type DomainKey = "students" | "attendance" | "finance" | "hr" | "operations" | "transport" | "settings";

const MODULE_PERMISSION_KEYS: Record<DomainKey, Record<string, string[]>> = {
  students: {
    list: ["students.directory"],
    admissions: ["admissions.pipeline"],
    summons: ["operations.summons"],
    behavior: ["behavior.notes", "behavior.recommendations"],
    health: ["health.clinic"],
  },
  attendance: {
    attendance: ["attendance.students"],
    timetable: ["schedule.timetable"],
    grades: ["grades.entry", "grades.approve_publish"],
    lms: ["lms.assignments"],
  },
  finance: {
    fees: ["finance.invoices", "finance.fee_structures"],
    cheques: ["finance.cheques"],
    accounting: ["accounting.gl_journals", "accounting.expenses"],
    einvoice: ["finance.zatca_einvoice"],
  },
  hr: {
    payroll: ["hr.payroll_payrun", "hr.gosi_wps"],
    compliance: ["hr.iqama_alerts", "hr.leaves", "hr.eosb_calc"],
    performance: ["hr.performance"],
  },
  operations: {
    store: ["store.inventory", "procurement.requests", "procurement.po_receive", "canteen.pos_sale"],
    library: ["library.catalog_loans"],
    maintenance: ["maintenance.assets", "maintenance.costs_gl"],
  },
  transport: {
    transport: ["transport.routes", "transport.driver_app", "operations.smart_pickup"],
    comms: ["comms.broadcasts", "comms.support_tickets"],
    reports: ["reports.academic", "reports.financial", "analytics.early_warning", "reports.export_excel"],
  },
  settings: {
    branding: ["settings.branding"],
    setup: [],
    canvas: ["settings.configurator_canvas"],
    security: ["settings.rbac_matrix", "settings.device_sessions"],
    family: ["settings.family_toggles"],
    ai: ["ai.approvals_governance", "ai.assistant_chat"],
  },
};

function resolveDomainAndTab(slug: string): { domain: DomainKey; initialTab: string } {
  switch (slug) {
    case "admissions":
      return { domain: "students", initialTab: "admissions" };
    case "summons":
      return { domain: "students", initialTab: "summons" };
    case "behavior":
      return { domain: "students", initialTab: "behavior" };
    case "health":
      return { domain: "students", initialTab: "health" };
    case "students":
      return { domain: "students", initialTab: "list" };

    case "timetable":
      return { domain: "attendance", initialTab: "timetable" };
    case "grades":
      return { domain: "attendance", initialTab: "grades" };
    case "lms":
      return { domain: "attendance", initialTab: "lms" };
    case "attendance":
      return { domain: "attendance", initialTab: "attendance" };

    case "cheques":
      return { domain: "finance", initialTab: "cheques" };
    case "accounting":
      return { domain: "finance", initialTab: "accounting" };
    case "e-invoicing":
      return { domain: "finance", initialTab: "einvoice" };
    case "fees":
    case "finance":
      return { domain: "finance", initialTab: "fees" };

    case "hr":
      return { domain: "hr", initialTab: "payroll" };

    case "library":
      return { domain: "operations", initialTab: "library" };
    case "maintenance":
      return { domain: "operations", initialTab: "maintenance" };
    case "store":
    case "operations":
      return { domain: "operations", initialTab: "store" };

    case "comms":
      return { domain: "transport", initialTab: "comms" };
    case "reports":
      return { domain: "transport", initialTab: "reports" };
    case "transport":
      return { domain: "transport", initialTab: "transport" };

    case "setup":
      return { domain: "settings", initialTab: "setup" };
    case "configurator":
    case "canvas":
      return { domain: "settings", initialTab: "canvas" };
    case "security":
    case "rbac":
      return { domain: "settings", initialTab: "security" };
    case "ai-agent":
      return { domain: "settings", initialTab: "ai" };
    case "settings":
    default:
      return { domain: "settings", initialTab: "branding" };
  }
}

const DOMAIN_META: Record<
  DomainKey,
  {
    title: string;
    subtitle: string;
    tabs: Array<{ id: string; label: string; icon: React.ComponentType<{ size?: number }> }>;
  }
> = {
  students: {
    title: "الطلاب والقبول",
    subtitle: "ملفات الطلاب 360 والربط العائلي، طلبات القبول، استدعاءات أولياء الأمور، السلوك والخطط العلاجية، والعيادة",
    tabs: [
      { id: "list", label: "ملفات الطلاب", icon: GraduationCap },
      { id: "admissions", label: "طلبات القبول", icon: UserPlus },
      { id: "summons", label: "الاستدعاءات والمقابلات", icon: CalendarDays },
      { id: "behavior", label: "السلوك والتقرير اليومي", icon: Shield },
      { id: "health", label: "العيادة الصحية", icon: HeartPulse },
    ],
  },
  attendance: {
    title: "الشؤون التعليمية والحضور",
    subtitle: "الحضور الثلاثي وأذونات البوابة، الجداول والبدلاء، الدرجات والكنترول، والواجبات",
    tabs: [
      { id: "attendance", label: "الحضور والبوابة", icon: ClipboardCheck },
      { id: "timetable", label: "الجداول والبدلاء", icon: CalendarDays },
      { id: "grades", label: "الدرجات والكنترول", icon: Award },
      { id: "lms", label: "الواجبات والـ LMS", icon: BookMarked },
    ],
  },
  finance: {
    title: "المالية والمحاسبة",
    subtitle: "الرسوم والأقساط، حافظة الشيكات، الأستاذ العام والمصروفات، والفوترة الإلكترونية",
    tabs: [
      { id: "fees", label: "الرسوم والفواتير", icon: Wallet },
      { id: "cheques", label: "حافظة الشيكات", icon: Receipt },
      { id: "accounting", label: "الأستاذ العام والمصروفات", icon: FileSpreadsheet },
      { id: "einvoice", label: "الفوترة الإلكترونية", icon: ShieldCheck },
    ],
  },
  hr: {
    title: "الموارد البشرية والرواتب",
    subtitle: "الرواتب والتأمينات وملفات التحويل، والإقامات والإجازات ومكافأة نهاية الخدمة وتقييم الأداء",
    tabs: [
      { id: "payroll", label: "مسير الرواتب والتأمينات", icon: Users },
      { id: "compliance", label: "الإقامات والإجازات ونهاية الخدمة", icon: Shield },
      { id: "performance", label: "تقييم الأداء", icon: Award },
    ],
  },
  operations: {
    title: "المخازن والصيانة",
    subtitle: "مستودع الكتب والزي وطلبات الشراء، والمكتبة والاستعارة، والأصول وتكاليف الصيانة",
    tabs: [
      { id: "store", label: "المخازن والمشتريات", icon: Package },
      { id: "library", label: "المكتبة والاستعارة", icon: BookMarked },
      { id: "maintenance", label: "الأصول والصيانة", icon: Wrench },
    ],
  },
  transport: {
    title: "النقل والتواصل والتقارير",
    subtitle: "إدارة الحافلات وتكاليفها، التواصل والتعاميم، والتقارير والإنذار المبكر",
    tabs: [
      { id: "transport", label: "النقل والحافلات", icon: Bus },
      { id: "comms", label: "التواصل وواتساب", icon: MessageSquare },
      { id: "reports", label: "التقارير والإنذار المبكر", icon: BarChart3 },
    ],
  },
  settings: {
    title: "الإعدادات وهوية المؤسسة",
    subtitle: "إدارة هوية المدرسة ومخطط الفصول والحافلات وصلاحيات المستخدمين والأجهزة المسجلة وإعدادات بوابة الأسرة.",
    tabs: [
      { id: "branding", label: "الهوية والألوان والخط والعملة", icon: Palette },
      { id: "setup", label: "إعداد المدرسة", icon: Building2 },
      { id: "canvas", label: "مخطط المدرسة ومرافقها", icon: Network },
      { id: "security", label: "الصلاحيات والأمان", icon: KeyRound },
      { id: "family", label: "مفاتيح بوابة الأسرة", icon: Shield },
      { id: "ai", label: "مراجعة الاقتراحات", icon: Bot },
    ],
  },
};

const FAMILY_TOGGLE_LABELS: Array<{ key: keyof FamilyPortalToggles; label: string; desc: string }> = [
  { key: "portalEnabled", label: "تفعيل بوابة الأسرة", desc: "فتح أو إغلاق بوابة الأسرة على مستوى المدرسة" },
  { key: "showAttendance", label: "إظهار سجل الحضور والغياب", desc: "عرض الحضور اليومي ونسب المواظبة لولي الأمر" },
  { key: "showPublishedGrades", label: "إظهار الدرجات والشهادات المنشورة", desc: "تظهر التقييمات المعتمدة والمنشورة فقط" },
  { key: "showFeesAndInvoices", label: "إظهار الرسوم والأقساط والدفع", desc: "كشف الحساب الفوري وبوابات السداد الإلكتروني" },
  { key: "showBehaviorNotes", label: "إظهار الملاحظات السلوكية المعتمدة", desc: "تظهر بعد مراجعة شؤون الطلبة والتوصيات التربوية" },
  { key: "showNurseryDailyReport", label: "إظهار التقرير اليومي (الروضة)", desc: "النشاط والوجبات والملاحظات اليومية للطفل" },
  { key: "allowExcuseSubmission", label: "السماح برفع أعذار الغياب إلكترونيًا", desc: "رفع المرفق الطبي للمراجعة من شؤون الطلبة" },
];

export default function ErpWorkspacePage() {
  const params = useParams();
  const slug = typeof params?.module === "string" ? params.module : "settings";
  const resolved = resolveDomainAndTab(slug);
  const meta = DOMAIN_META[resolved.domain];
  const [activeTab, setActiveTab] = useState(resolved.initialTab);
  const activeScreenTitle = meta.tabs.find((tab) => tab.id === activeTab)?.label ?? meta.title;

  useEffect(() => {
    const syncTabFromLocation = () => {
      const requestedTab = new URLSearchParams(window.location.search).get("tab");
      const validTab = meta.tabs.some((tab) => tab.id === requestedTab);
      setActiveTab(validTab && requestedTab ? requestedTab : resolved.initialTab);
    };
    const handleTabChange = (event: Event) => {
      const requestedTab = (event as CustomEvent<string>).detail;
      if (meta.tabs.some((tab) => tab.id === requestedTab)) setActiveTab(requestedTab);
    };
    syncTabFromLocation();
    window.addEventListener("popstate", syncTabFromLocation);
    window.addEventListener("erp:tab-change", handleTabChange);
    return () => {
      window.removeEventListener("popstate", syncTabFromLocation);
      window.removeEventListener("erp:tab-change", handleTabChange);
    };
  }, [slug, resolved.initialTab, meta.tabs]);

  const {
    state,
    activeRole,
    currency,
    approveAiProposal,
    rejectAiProposal,
    issueCreditNote,
    clearCheque,
    bounceCheque,
    approveExpenseAndPostGl,
    toggleFamilyKey,
    resetDemoState,
    pushToast,
  } = useErp();

  const requiredPermissions = MODULE_PERMISSION_KEYS[resolved.domain][activeTab] ?? [];
  const rolePermissions = state.rolePermissionsMatrix[activeRole] ?? {};
  const isSetupScreen = resolved.domain === "settings" && activeTab === "setup";
  const canOpenScreen = isSetupScreen
    ? activeRole === "school_director" || activeRole === "super_admin"
    : requiredPermissions.some((key) => rolePermissions[key] && rolePermissions[key] !== "none");
  const canManageScreen = isSetupScreen
    ? activeRole === "school_director" || activeRole === "super_admin"
    : requiredPermissions.some((key) => rolePermissions[key] === "manage");

  const [previewInvoice, setPreviewInvoice] = useState<InvoiceRecord | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [noorStudentsImportPreview, setNoorStudentsImportPreview] = useState(false);

  const currencyCfg = getCurrencyConfig(currency);
  const modulePermissions = state.rolePermissionsMatrix[activeRole] ?? {};
  const canViewStudentFees = modulePermissions["finance.invoices"] !== "none" && !!modulePermissions["finance.invoices"];
  const canViewCanteenWallet = modulePermissions["finance.wallets"] !== "none" && !!modulePermissions["finance.wallets"];

  if (!canOpenScreen) {
    return (
      <div className="dashboard-shell">
        <ErpSidebar />
        <div className="main-content">
          <ErpHeader title={activeScreenTitle} />
          <main className="page-body">
            <section className="erp-access-denied card">
              <span className="erp-access-denied-icon"><Shield size={22} /></span>
              <div>
                <h1>هذه الشاشة غير متاحة للدور النشط</h1>
                <p>لا يملك هذا الدور صلاحية الوصول إلى «{meta.title}». بدّل الدور من الشريط العلوي أو اطلب من مدير المدرسة تحديث مصفوفة الصلاحيات.</p>
              </div>
            </section>
          </main>
        </div>
      </div>
    );
  }

  const handleExportNoorStudents = () => {
    const headers = [
      "رقم الطالب في نور",
      "رقم الهوية / الإقامة",
      "الرقم المدرسي",
      "اسم الطالب بالعربية",
      "الاسم الرسمي بالإنجليزية",
      "الفرع",
      "المرحلة",
      "الشعبة",
      "نسبة المواظبة %",
      "المعدل التراكمي %",
      "ولي الأمر الرئيسي",
      "جوال ولي الأمر",
    ];
    const rows = state.students.map((stu) => [
      stu.noorStudentId,
      stu.nationalId,
      stu.studentCode,
      stu.nameAr,
      stu.officialNameEn,
      stu.branchName,
      stu.stage,
      stu.section,
      stu.attendanceRate,
      stu.academicAvg,
      stu.guardians[0]?.name ?? "",
      stu.guardians[0]?.phone ?? "",
    ]);
    downloadCsvUtf8Bom("noor-students-template-2026.csv", headers, rows);
    pushToast(
      "تصدير قالب نظام نور",
      `تم تنزيل ملف بيانات الطلاب بصيغة نظام نور (${state.students.length} سجل بترميز UTF-8 BOM).`,
      "success"
    );
  };

  return (
    <div className="dashboard-shell">
      <ErpSidebar />
      <div className="main-content">
          <ErpHeader title={activeScreenTitle} />

        <main className="page-body">
          {!canManageScreen && (
            <div className="erp-readonly-notice" role="status">
              <Shield size={15} />
              <span>وضع عرض — أوامر الحفظ والاعتماد تتطلب صلاحية إدارة. أي محاولة غير مسموحة ستُرفض مع توضيح السبب.</span>
            </div>
          )}
          <div className="erp-page-head">
            <div>
              <h1 className="erp-page-title">{activeScreenTitle}</h1>
              <p className="erp-page-sub">{meta.subtitle}</p>
            </div>
            {resolved.domain === "settings" && (
              <button type="button" onClick={resetDemoState} className="btn btn-outline btn-sm">
                <RotateCcw size={14} /> استعادة البيانات الافتراضية
              </button>
            )}
          </div>

          {/* ── 1. STUDENTS & ADMISSIONS DOMAIN ─────────────────── */}
          {resolved.domain === "students" && activeTab === "list" && (
            <div style={{ display: "grid", gap: 14 }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">دليل الطلاب والملف العائلي الموحد</div>
                    <div className="card-subtitle">ربط الأخوة التلقائي، قيود استلام البوابة، قوالب نظام نور، والحالة الصحية والمالية</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <button type="button" onClick={handleExportNoorStudents} className="btn btn-dark btn-sm">
                      <Download size={14} /> تصدير بصيغة نظام نور (Excel/CSV)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoorStudentsImportPreview((v) => !v)}
                      className="btn btn-outline btn-sm"
                    >
                      <Upload size={14} /> استيراد قالب نور
                    </button>
                    <span className="badge badge-blue">{state.students.length} طلاب معروضين</span>
                  </div>
                </div>
                {noorStudentsImportPreview && (
                  <div
                    style={{
                      margin: "12px 18px 0",
                      padding: 12,
                      borderRadius: 12,
                      background: "var(--primary-50)",
                      border: "1px solid var(--primary-100)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ fontSize: "calc(12.4px * var(--ui-font-scale, 1))" }}>
                      <strong>معاينة جاهزية استيراد قالب «نظام نور» للطلاب:</strong> المطابقة التلقائية مفعّلة على عمود (رقم الهوية / الإقامة + رقم الطالب في نور + الشعبة) مع منع تكرار السجلات.
                    </div>
                    <button
                      type="button"
                      className="btn btn-accent btn-sm"
                      onClick={() => {
                        setNoorStudentsImportPreview(false);
                        pushToast(
                          "تأكيد استيراد نظام نور",
                          `قالب استيراد الطلاب متوافق بنسبة 100% وجاهز للمزامنة مع ${state.students.length} ملف طالب.`,
                          "success"
                        );
                      }}
                    >
                      <Check size={14} /> تأكيد جاهزية الاستيراد
                    </button>
                  </div>
                )}
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>الطالب والرقم</th>
                        <th>الفرع والشعبة</th>
                        <th>الأوصياء وقيود الاستلام</th>
                        <th>الحضور والمعدل</th>
                        {(canViewStudentFees || canViewCanteenWallet) && <th>{canViewStudentFees ? "الرصيد المستحق" : "محفظة المقصف"}</th>}
                        <th>ملف الطالب 360</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.students.map((stu) => {
                        const blocked = stu.guardians.find((g) => g.isPickupBlocked);
                        return (
                          <tr
                            key={stu.id}
                            onClick={() => setSelectedStudent(stu)}
                            style={{ cursor: "pointer" }}
                          >
                            <td>
                              <strong>{stu.nameAr}</strong>
                              <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                                {stu.studentCode} · نور: {stu.noorStudentId}
                              </div>
                              {stu.allergyAlert && (
                                <span className="badge badge-red" style={{ marginTop: 4 }}>
                                  {stu.allergyAlert}
                                </span>
                              )}
                            </td>
                            <td>
                              <div style={{ fontWeight: 600 }}>{stu.section}</div>
                              <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{stu.branchName}</div>
                              {stu.siblingDiscountPct > 0 && (
                                <span className="badge badge-green" style={{ marginTop: 4 }}>
                                  خصم أخوة {stu.siblingDiscountPct}%
                                </span>
                              )}
                            </td>
                            <td>
                              {stu.guardians.map((g) => (
                                <div key={g.name} style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", marginBottom: 3 }}>
                                  <strong>{g.name}</strong> ({g.relation})
                                </div>
                              ))}
                              {blocked && (
                                <span className="badge badge-red" style={{ marginTop: 3 }}>
                                  <AlertTriangle size={12} /> {blocked.blockReason}
                                </span>
                              )}
                            </td>
                            <td>
                              <span className={`badge ${stu.todayStatus === "حاضر" ? "badge-green" : "badge-red"}`}>
                                {stu.todayStatus} ({stu.attendanceRate}%)
                              </span>
                              <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 4 }}>
                                المعدل: <strong className="num-ltr">{stu.academicAvg}%</strong>
                              </div>
                            </td>
                            {(canViewStudentFees || canViewCanteenWallet) && <td className="num-ltr" style={{ fontWeight: 800 }}>
                              {canViewStudentFees && formatMoney(stu.balanceDueSar, currency)}
                              {canViewCanteenWallet && <div style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", fontWeight: 500, color: "var(--text-light)" }}>
                                محفظة المقصف: {formatMoney(stu.walletBalanceSar, currency)}
                              </div>}
                            </td>}
                            <td>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedStudent(stu);
                                }}
                              >
                                <Eye size={14} /> ملف 360 وإجراءات
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {resolved.domain === "students" && activeTab === "admissions" && <AdmissionsModuleView />}
          {resolved.domain === "students" && activeTab === "summons" && <ParentSummonsModuleView />}
          {resolved.domain === "students" && activeTab === "behavior" && <BehaviorAndHealthModuleView mode="behavior" />}
          {resolved.domain === "students" && activeTab === "health" && <BehaviorAndHealthModuleView mode="health" />}

          {/* ── 2. ACADEMIC & ATTENDANCE DOMAIN ─────────────────── */}
          {resolved.domain === "attendance" && activeTab === "attendance" && <AttendanceModuleView />}
          {resolved.domain === "attendance" && activeTab === "timetable" && <TimetableModuleView />}
          {resolved.domain === "attendance" && activeTab === "grades" && <GradesModuleView />}
          {resolved.domain === "attendance" && activeTab === "lms" && <BehaviorAndHealthModuleView mode="lms" />}

          {/* ── 3. FINANCE & ACCOUNTING DOMAIN ──────────────────── */}
          {resolved.domain === "finance" && activeTab === "fees" && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">فواتير الرسوم الدراسية والأقساط</div>
                  <div className="card-subtitle">بوابات السداد المتاحة: {currencyCfg.paymentGatewaysLabel}</div>
                </div>
                <span className="badge badge-blue">العملة: {currencyCfg.label}</span>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>رقم الفاتورة</th>
                      <th>الطالب والبيان</th>
                      <th>الإجمالي</th>
                      <th>المدفوع</th>
                      <th>حالة السداد</th>
                      <th>الفوترة الإلكترونية</th>
                      <th>معاينة ضريبية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="num-ltr" style={{ fontWeight: 700 }}>{inv.invoiceNo}</td>
                        <td>
                          <strong>{inv.studentName}</strong>
                          <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{inv.title}</div>
                        </td>
                        <td className="num-ltr" style={{ fontWeight: 700 }}>{formatMoney(inv.totalSar, currency)}</td>
                        <td className="num-ltr">{formatMoney(inv.paidSar, currency)}</td>
                        <td>
                          <span className={`badge ${inv.status === "مدفوعة" ? "badge-green" : inv.status === "سداد جزئي" ? "badge-orange" : "badge-red"}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${inv.eInvoiceStatus === "معتمدة (ZATCA)" ? "badge-green" : inv.eInvoiceStatus === "إشعار دائن" ? "badge-red" : "badge-blue"}`}>
                            {inv.eInvoiceStatus}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setPreviewInvoice(inv)}
                          >
                            <QrCode size={14} /> معاينة الفاتورة الإلكترونية
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {resolved.domain === "finance" && activeTab === "cheques" && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">حافظة الشيكات (أوراق القبض)</div>
                  <div className="card-subtitle">تحصيل الشيك أو تسجيل ارتداده يولّد القيد المحاسبي تلقائيًا</div>
                </div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>رقم الشيك والبنك</th>
                      <th>الساحب والطالب</th>
                      <th>الاستحقاق</th>
                      <th>المبلغ</th>
                      <th>الحالة</th>
                      <th>الإجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.cheques.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <strong className="num-ltr">{c.chequeNo}</strong>
                          <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{c.bankName}</div>
                        </td>
                        <td>
                          {c.drawerName}
                          <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{c.studentName} · {c.invoiceNo}</div>
                        </td>
                        <td className="num-ltr">{c.dueDate}</td>
                        <td className="num-ltr" style={{ fontWeight: 800 }}>{formatMoney(c.amountSar, currency)}</td>
                        <td>
                          <span className={`badge ${c.status === "محصّل" ? "badge-green" : c.status === "مرتد" ? "badge-red" : "badge-orange"}`}>
                            {c.status}
                          </span>
                        </td>
                        <td>
                          {c.status !== "محصّل" && c.status !== "مرتد" ? (
                            <div style={{ display: "flex", gap: 6 }}>
                              <button type="button" onClick={() => clearCheque(c.id)} className="btn btn-accent btn-sm">
                                تحصيل
                              </button>
                              <button type="button" onClick={() => bounceCheque(c.id)} className="btn btn-danger-soft btn-sm">
                                ارتداد
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>تم القيد</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {resolved.domain === "finance" && activeTab === "accounting" && (
            <div style={{ display: "grid", gap: 16 }}>
              <div className="card">
                <div className="card-header">
                  <div>
                    <div className="card-title">المصروفات التشغيلية وتكاليف الصيانة</div>
                    <div className="card-subtitle">اعتماد المصروف يرحّله فورًا إلى دفتر الأستاذ العام ومراكز التكلفة</div>
                  </div>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>النوع</th>
                        <th>البيان ومركز التكلفة</th>
                        <th>الإجمالي</th>
                        <th>الحالة</th>
                        <th>الإجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.expenses.map((exp) => (
                        <tr key={exp.id}>
                          <td><span className="badge badge-gray">{exp.kind}</span></td>
                          <td>
                            <strong>{exp.title}</strong>
                            <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{exp.branchName} · {exp.costCenter}</div>
                          </td>
                          <td className="num-ltr" style={{ fontWeight: 800 }}>{formatMoney(exp.totalSar, currency)}</td>
                          <td>
                            <span className={`badge ${exp.status === "مرحّل للأستاذ العام" ? "badge-green" : "badge-orange"}`}>
                              {exp.status}
                            </span>
                          </td>
                          <td>
                            {exp.status === "بانتظار الاعتماد" ? (
                              <button type="button" onClick={() => approveExpenseAndPostGl(exp.id)} className="btn btn-dark btn-sm">
                                اعتماد وترحيل
                              </button>
                            ) : (
                              <span className="badge badge-green">مرحّل</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title">دفتر القيود اليومية التلقائية (الأستاذ العام)</div>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>رقم القيد</th>
                        <th>المصدر</th>
                        <th>البيان</th>
                        <th>مدين</th>
                        <th>دائن</th>
                        <th>المبلغ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.journals.map((jrn) => (
                        <tr key={jrn.id}>
                          <td className="num-ltr" style={{ fontWeight: 700 }}>{jrn.entryNo}</td>
                          <td><span className="badge badge-blue">{jrn.sourceModule}</span></td>
                          <td>{jrn.description}</td>
                          <td style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{jrn.debitAccount}</td>
                          <td style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{jrn.creditAccount}</td>
                          <td className="num-ltr" style={{ fontWeight: 800 }}>{formatMoney(jrn.amountSar, currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {resolved.domain === "finance" && activeTab === "einvoice" && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">مركز الفوترة الإلكترونية ({currencyCfg.taxAuthorityLabel})</div>
                  <div className="card-subtitle">يتكيف الربط الضريبي تلقائيًا مع الدولة والعملة المختارة في إعدادات المدرسة</div>
                </div>
                <span className="badge badge-green">البيئة مهيأة للربط</span>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>رقم الفاتورة الضريبي</th>
                      <th>الطالب</th>
                      <th>المبلغ</th>
                      <th>مرجع الفاتورة الإلكترونية</th>
                      <th>الحالة</th>
                      <th>إجراء ضريبي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td>
                          <strong className="num-ltr">{inv.taxInvoiceNo}</strong>
                          <div className="num-ltr" style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{inv.invoiceNo}</div>
                        </td>
                        <td>{inv.studentName}</td>
                        <td className="num-ltr" style={{ fontWeight: 700 }}>{formatMoney(inv.totalSar, currency)}</td>
                        <td className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          {inv.creditNoteRef ? `إشعار: ${inv.creditNoteRef}` : inv.zatcaUuid.slice(0, 18)}
                        </td>
                        <td>
                          <span className={`badge ${inv.eInvoiceStatus === "معتمدة (ZATCA)" ? "badge-green" : inv.eInvoiceStatus === "إشعار دائن" ? "badge-red" : "badge-orange"}`}>
                            {inv.eInvoiceStatus}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                            <button
                              type="button"
                              className="btn btn-dark btn-sm"
                              onClick={() => setPreviewInvoice(inv)}
                            >
                              <QrCode size={14} /> معاينة الفاتورة الإلكترونية
                            </button>
                            {inv.eInvoiceStatus !== "إشعار دائن" ? (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => issueCreditNote(inv.id, "تسوية مالية عبر إشعار دائن ZATCA")}
                              >
                                إصدار إشعار دائن
                              </button>
                            ) : (
                              <span style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>مقفل ضريبيًا</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── 4. HR & PAYROLL DOMAIN ──────────────────────────── */}
          {resolved.domain === "hr" && <SaudiHrModuleView tab={activeTab as HrTabKey} />}

          {/* ── 5. OPERATIONS (STORE, LIBRARY & MAINTENANCE) DOMAIN ─ */}
          {resolved.domain === "operations" && activeTab === "store" && <StoreModuleView />}
          {resolved.domain === "operations" && activeTab === "library" && <LibraryModuleView />}
          {resolved.domain === "operations" && activeTab === "maintenance" && <MaintenanceModuleView />}

          {/* ── 6. TRANSPORT, COMMS & REPORTS DOMAIN ────────────── */}
          {resolved.domain === "transport" && activeTab === "transport" && <TransportAndCommsModuleView mode="transport" />}
          {resolved.domain === "transport" && activeTab === "comms" && <TransportAndCommsModuleView mode="comms" />}
          {resolved.domain === "transport" && activeTab === "reports" && <TransportAndCommsModuleView mode="reports" />}

          {/* ── 7. SETTINGS, BRANDING, CANVAS, RBAC & AI DOMAIN ─── */}
          {resolved.domain === "settings" && activeTab === "branding" && <SchoolBrandingCustomizer />}
          {resolved.domain === "settings" && activeTab === "setup" && <SetupModuleView />}
          {resolved.domain === "settings" && activeTab === "canvas" && <SchoolConfiguratorCanvas />}
          {resolved.domain === "settings" && activeTab === "security" && <RbacAndSessionsModuleView />}

          {resolved.domain === "settings" && activeTab === "family" && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">مفاتيح التحكم السبعة لبوابة ولي الأمر</div>
                  <div className="card-subtitle">تعديل أي مفتاح ينعكس فورًا على بوابة الأسرة</div>
                </div>
                <Link href="/portal/family" className="btn btn-dark btn-sm">
                  معاينة بوابة الأسرة
                </Link>
              </div>
              <div className="card-body" style={{ display: "grid", gap: 10 }}>
                {FAMILY_TOGGLE_LABELS.map((item) => {
                  const enabled = state.familyToggles[item.key];
                  return (
                    <div
                      key={item.key}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: 12,
                        borderRadius: 11,
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-light)",
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "calc(13px * var(--ui-font-scale, 1))" }}>{item.label}</div>
                        <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{item.desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFamilyKey(item.key)}
                        className={`btn btn-sm ${enabled ? "btn-accent" : "btn-outline"}`}
                      >
                        {enabled ? "مفعل" : "مغلق"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {resolved.domain === "settings" && activeTab === "ai" && (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">اقتراحات بانتظار المراجعة</div>
                  <div className="card-subtitle">راجع كل اقتراح واعتمده قبل تطبيق التعديل أو إرسال الرسالة</div>
                </div>
              </div>
              <div className="card-body" style={{ display: "grid", gap: 12 }}>
                {state.aiApprovals.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: 15,
                      borderRadius: 12,
                      background: "var(--bg-subtle)",
                      border: "1px solid var(--border-light)",
                      display: "grid",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <strong>{item.agentName} · {item.department}</strong>
                      <span className={`badge ${item.status === "تم التنفيذ" ? "badge-green" : item.status === "مرفوض" ? "badge-red" : "badge-orange"}`}>
                        {item.status}
                      </span>
                    </div>
                    <p style={{ fontSize: "calc(12.8px * var(--ui-font-scale, 1))", color: "var(--text-mid)" }}>{item.actionSummary}</p>
                    <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                      {item.affectedRecords} · القناة: {item.channel}
                    </div>
                    {item.status === "بانتظار الموافقة" && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button type="button" onClick={() => approveAiProposal(item.id)} className="btn btn-accent btn-sm">
                          <Check size={14} /> اعتماد وتنفيذ
                        </button>
                        <button type="button" onClick={() => rejectAiProposal(item.id)} className="btn btn-danger-soft btn-sm">
                          <X size={14} /> رفض
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
      <ZatcaInvoiceModal
        invoice={previewInvoice ? (state.invoices.find((i) => i.id === previewInvoice.id) ?? previewInvoice) : null}
        onClose={() => setPreviewInvoice(null)}
      />
      <StudentProfileModal
        student={selectedStudent ? (state.students.find((s) => s.id === selectedStudent.id) ?? selectedStudent) : null}
        onClose={() => setSelectedStudent(null)}
      />
    </div>
  );
}
