"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AssessmentControlRecord,
  ConfiguratorCanvasState,
  CurrencyCode,
  DEFAULT_CURRENCY,
  EosbCalculationResult,
  ErpDemoState,
  FamilyPortalToggles,
  FontChoice,
  FontSizePreset,
  INITIAL_ERP_STATE,
  PERMISSION_CATALOG,
  ROLE_DEFINITIONS,
  JournalEntryRecord,
  ParentSummonsRecord,
  PermissionAccessLevel,
  RoleId,
  SidebarTone,
  StudentRecord,
  ThemeChoice,
  WpsExportRow,
  formatMoney,
} from "@/data/edubridgeData";

interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: "success" | "info" | "warning" | "error";
}

interface ErpContextValue {
  state: ErpDemoState;
  activeRole: RoleId;
  setActiveRole: (role: RoleId) => void;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  fontChoice: FontChoice;
  setFontChoice: (font: FontChoice) => void;
  fontSize: FontSizePreset;
  setFontSize: (size: FontSizePreset) => void;
  themeChoice: ThemeChoice;
  setThemeChoice: (theme: ThemeChoice) => void;
  sidebarTone: SidebarTone;
  setSidebarTone: (tone: SidebarTone) => void;
  selectedBranchId: string;
  setSelectedBranchId: (branchId: string) => void;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  updateSchoolBranding: (displayName: string, tagline: string) => void;
  setPlatformTenantTheme: (tenantId: string, theme: ThemeChoice) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  toasts: ToastItem[];
  pushToast: (title: string, message: string, tone?: ToastItem["tone"]) => void;
  removeToast: (id: string) => void;
  // AI Governance
  approveAiProposal: (id: string) => void;
  rejectAiProposal: (id: string) => void;
  // Finance, ZATCA & Cheques
  issueCreditNote: (invoiceId: string, reason: string) => void;
  clearCheque: (id: string) => void;
  bounceCheque: (id: string) => void;
  approveExpenseAndPostGl: (id: string) => void;
  // Family, Students, Admissions & Behavior
  toggleFamilyKey: (key: keyof FamilyPortalToggles) => void;
  setStudentTodayStatus: (studentId: string, status: StudentRecord["todayStatus"]) => void;
  reviewMedicalExcuse: (excuseId: string, decision: "مقبول" | "مرفوض") => void;
  releaseGatePermit: (permitId: string) => void;
  enrollApplicant: (applicantId: string) => void;
  sendParentWarning: (studentId: string, reason: string) => void;
  issueParentSummons: (
    studentId: string,
    reason: string,
    meetingDate: string,
    meetingTime: string
  ) => void;
  updateSummonsStatus: (summonsId: string, status: ParentSummonsRecord["status"]) => void;
  attachBehaviorRecommendation: (
    studentId: string,
    noteTitle: string,
    planTitle: string,
    planDescription: string,
    severity?: "منخفض" | "متوسط" | "عالي",
    videoUrl?: string
  ) => void;
  // Smart Pickup Queue
  requestSmartPickup: (
    studentId: string,
    guardianName: string,
    gateName: string,
    vehicleInfo: string
  ) => void;
  confirmSmartPickup: (callId: string) => void;
  // Assessments
  advanceAssessment: (assessmentId: string) => void;
  // Store, Procurement, Maintenance & Library
  issueStoreItemToStudent: (itemId: string, studentId: string, qty: number) => void;
  createPurchaseOrder: (
    vendorName: string,
    itemId: string,
    qty: number,
    unitCostSar: number,
    costCenter?: string
  ) => void;
  receivePurchaseOrder: (poId: string) => void;
  createMaintenanceOrder: (
    title: string,
    costCenter: string,
    sparePartsSar: number,
    laborSar: number
  ) => void;
  borrowLibraryBook: (bookId: string, studentId: string, dueDate?: string) => void;
  returnLibraryBook: (loanId: string) => void;
  // Saudi HR, GOSI, WPS, Leaves & EOSB
  runStaffPayRun: (staffId: string) => void;
  approveLeaveRequest: (leaveId: string, decision: "معتمد" | "مرفوض") => void;
  calculateEOSB: (
    staffId: string,
    reason: "resignation" | "termination",
    referenceDate?: string
  ) => EosbCalculationResult | null;
  generateWpsExportRows: () => WpsExportRow[];
  // Security, RBAC Matrix, Sessions & Configurator
  revokeDeviceSession: (sessionId: string) => void;
  updateRolePermission: (
    roleId: RoleId,
    permKey: string,
    level: PermissionAccessLevel
  ) => void;
  saveConfiguratorCanvas: (canvas: ConfiguratorCanvasState) => void;
  resetDemoState: () => void;
}

const STORAGE_KEY = "edubridge_erp_state_v4";
const PREFS_KEY = "edubridge_erp_prefs_v4";

const ErpContext = createContext<ErpContextValue | null>(null);

function makeJournal(
  existing: JournalEntryRecord[],
  payload: Omit<JournalEntryRecord, "id" | "entryNo" | "date">
): JournalEntryRecord[] {
  return [
    {
      id: `jrn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      entryNo: `JE-2026-${4411 + existing.length}`,
      date: "2026-12-13",
      ...payload,
    },
    ...existing,
  ];
}

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ErpDemoState>(INITIAL_ERP_STATE);
  const [activeRole, setActiveRole] = useState<RoleId>("school_director");
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [fontChoice, setFontChoice] = useState<FontChoice>("tajawal");
  const [fontSize, setFontSize] = useState<FontSizePreset>("md");
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>("edubridge-minimal");
  const [sidebarTone, setSidebarTone] = useState<SidebarTone>("dark");
  const [selectedBranchId, setSelectedBranchId] = useState<string>("all");
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedState = localStorage.getItem(STORAGE_KEY);
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed && Array.isArray(parsed.students)) {
          const rolePermissionsMatrix = {
            ...INITIAL_ERP_STATE.rolePermissionsMatrix,
            ...Object.fromEntries(
              Object.entries(parsed.rolePermissionsMatrix ?? {}).filter(([roleId]) => roleId !== "student")
            ),
          } as ErpDemoState["rolePermissionsMatrix"];
          setState({ ...INITIAL_ERP_STATE, ...parsed, rolePermissionsMatrix });
        }
      }
      const savedPrefs = localStorage.getItem(PREFS_KEY);
      if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs);
        if (prefs.currency) setCurrency(prefs.currency);
        if (prefs.fontChoice) setFontChoice(prefs.fontChoice);
        if (prefs.fontSize) setFontSize(prefs.fontSize);
        if (prefs.themeChoice) setThemeChoice(prefs.themeChoice);
        if (prefs.sidebarTone) setSidebarTone(prefs.sidebarTone);
        if (prefs.activeRole) {
          const savedRole = ROLE_DEFINITIONS.find((role) => role.id === prefs.activeRole);
          const migratedRole = prefs.activeRole === "student" ? "parent" : savedRole?.id ?? "school_director";
          setActiveRole(migratedRole);
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-font", fontChoice);
    document.documentElement.setAttribute("data-theme", themeChoice);
    document.documentElement.setAttribute("data-sidebar", sidebarTone);
    document.documentElement.setAttribute("data-font-size", fontSize);
    if (!hydrated) return;
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ currency, fontChoice, fontSize, themeChoice, sidebarTone, activeRole })
      );
    } catch {
      // ignore
    }
  }, [currency, fontChoice, fontSize, themeChoice, sidebarTone, activeRole, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.body.classList.toggle("sidebar-collapsed", sidebarCollapsed);
  }, [sidebarCollapsed]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushToast = (title: string, message: string, tone: ToastItem["tone"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const requirePermission = (permissionKey: string) => {
    if (state.rolePermissionsMatrix[activeRole]?.[permissionKey] === "manage") return true;
    const label = PERMISSION_CATALOG.find((permission) => permission.key === permissionKey)?.label ?? permissionKey;
    pushToast("الإجراء غير متاح لهذا الدور", `لا يمكن تنفيذ «${label}» ضمن صلاحيات الدور النشط.`, "warning");
    return false;
  };

  const updateSchoolBranding = (displayName: string, tagline: string) => {
    if (!requirePermission("settings.branding")) return;
    const cleanName = displayName.trim() || INITIAL_ERP_STATE.schoolDisplayName;
    const cleanTag = tagline.trim() || INITIAL_ERP_STATE.schoolTagline;
    setState((prev) => ({ ...prev, schoolDisplayName: cleanName, schoolTagline: cleanTag }));
    pushToast("حفظ هوية المدرسة", "تم حفظ اسم المدرسة ووصفها على هذا الجهاز.", "success");
  };

  const setPlatformTenantTheme = (tenantId: string, theme: ThemeChoice) => {
    if (activeRole !== "super_admin") {
      pushToast("الإجراء غير متاح لهذا الدور", "تغيير هوية مدرسة أخرى متاح لمدير المنصة فقط.", "warning");
      return;
    }
    setState((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) => (t.id === tenantId ? { ...t, defaultTheme: theme } : t)),
    }));
    if (tenantId === "ten-1") {
      setThemeChoice(theme);
    }
    pushToast("تحديث إعدادات المدرسة", "تم اعتماد حزمة الألوان الافتراضية للمؤسسة بنجاح.", "success");
  };

  // ── AI Governance ───────────────────────────────────────────
  const approveAiProposal = (id: string) => {
    if (!requirePermission("ai.approvals_governance")) return;
    const target = state.aiApprovals.find((a) => a.id === id);
    if (!target || target.status !== "بانتظار الموافقة") return;
    setState((prev) => ({
      ...prev,
      aiApprovals: prev.aiApprovals.map((a) => (a.id === id ? { ...a, status: "تم التنفيذ" } : a)),
    }));
    pushToast("تم الاعتماد والتنفيذ", `نُفّذ مقترح (${target.agentName}) وسُجل في سجل التدقيق.`, "success");
  };

  const rejectAiProposal = (id: string) => {
    if (!requirePermission("ai.approvals_governance")) return;
    setState((prev) => ({
      ...prev,
      aiApprovals: prev.aiApprovals.map((a) => (a.id === id ? { ...a, status: "مرفوض" } : a)),
    }));
    pushToast("تم رفض الإجراء", "أُلغي المقترح دون أي تعديل على بيانات المدرسة.", "warning");
  };

  // ── Finance, ZATCA Credit Note & Cheques ────────────────────
  const issueCreditNote = (invoiceId: string, reason: string) => {
    if (!requirePermission("finance.credit_notes")) return;
    const inv = state.invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    if (inv.status === "ملغاة بإشعار دائن" || inv.eInvoiceStatus === "إشعار دائن") {
      pushToast("إشعار دائن صادر مسبقًا", `الفاتورة ${inv.invoiceNo} معالجة بالفعل بإشعار دائن.`, "warning");
      return;
    }
    const cleanReason = reason.trim() || "تسوية مالية / إلغاء فاتورة مرحّلة وفق ZATCA";
    const creditNoteNo = `CN-ZATCA-${400 + state.journals.length}`;
    const unpaidPart = Math.max(0, inv.totalSar - inv.paidSar);

    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.id === invoiceId
          ? {
              ...i,
              status: "ملغاة بإشعار دائن",
              eInvoiceStatus: "إشعار دائن",
              isLocked: true,
              creditNoteRef: creditNoteNo,
              creditNoteReason: cleanReason,
            }
          : i
      ),
      students: prev.students.map((s) =>
        s.id === inv.studentId
          ? { ...s, balanceDueSar: Math.max(0, Number((s.balanceDueSar - unpaidPart).toFixed(2))) }
          : s
      ),
      journals: makeJournal(prev.journals, {
        sourceModule: "إشعار دائن",
        description: `إشعار دائن ${creditNoteNo} لعكس الفاتورة ${inv.taxInvoiceNo} (${inv.studentName}) — ${cleanReason}`,
        debitAccount: "4109 — مرتجعات وإشعارات دائنة (ZATCA)",
        creditAccount: "1201 — ذمم أولياء الأمور / 1102 البنك",
        amountSar: inv.totalSar,
      }),
    }));

    pushToast(
      "إصدار إشعار دائن (ZATCA)",
      `تم إصدار ${creditNoteNo} بقيمة ${formatMoney(inv.totalSar, currency)} مع قيد عكسي متوازن في الأستاذ العام.`,
      "success"
    );
  };

  const clearCheque = (id: string) => {
    if (!requirePermission("finance.cheques")) return;
    const target = state.cheques.find((c) => c.id === id);
    if (!target || target.status === "محصّل") return;
    setState((prev) => ({
      ...prev,
      cheques: prev.cheques.map((c) => (c.id === id ? { ...c, status: "محصّل" } : c)),
      invoices: prev.invoices.map((inv) =>
        inv.invoiceNo === target.invoiceNo
          ? {
              ...inv,
              paidSar: Math.min(inv.totalSar, inv.paidSar + target.amountSar),
              status: inv.paidSar + target.amountSar >= inv.totalSar ? "مدفوعة" : "سداد جزئي",
            }
          : inv
      ),
      journals: makeJournal(prev.journals, {
        sourceModule: "الشيكات",
        description: `تحصيل شيك ${target.chequeNo} — ${target.studentName}`,
        debitAccount: "1102 — الحساب البنكي الجاري (الراجحي)",
        creditAccount: "1205 — شيكات تحت التحصيل",
        amountSar: target.amountSar,
      }),
    }));
    pushToast(
      "تحصيل الشيك بنجاح",
      `تم قيد ${formatMoney(target.amountSar, currency)} وتحديث كشف حساب الطالب تلقائيًا.`,
      "success"
    );
  };

  const bounceCheque = (id: string) => {
    if (!requirePermission("finance.cheques")) return;
    const target = state.cheques.find((c) => c.id === id);
    if (!target || target.status === "مرتد") return;
    setState((prev) => ({
      ...prev,
      cheques: prev.cheques.map((c) => (c.id === id ? { ...c, status: "مرتد" } : c)),
      journals: makeJournal(prev.journals, {
        sourceModule: "الشيكات",
        description: `قيد عكسي لشيك مرتد ${target.chequeNo} — ${target.studentName}`,
        debitAccount: "1201 — ذمم أولياء الأمور",
        creditAccount: "1205 — شيكات تحت التحصيل",
        amountSar: target.amountSar,
      }),
    }));
    pushToast("تسجيل شيك مرتد", `أُعيد رصيد ${formatMoney(target.amountSar, currency)} إلى ذمة ولي الأمر.`, "error");
  };

  const approveExpenseAndPostGl = (id: string) => {
    if (!requirePermission("accounting.expenses")) return;
    const target = state.expenses.find((e) => e.id === id);
    if (!target || target.status === "مرحّل للأستاذ العام") return;
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, status: "مرحّل للأستاذ العام" } : e)),
      journals: makeJournal(prev.journals, {
        sourceModule: target.kind === "صيانة أصل وحافلة" ? "الصيانة" : "المصروفات",
        description: `${target.title} (${target.costCenter})`,
        debitAccount: target.kind === "صيانة أصل وحافلة" ? "5204 — مصروفات الصيانة" : "5301 — المصروفات التشغيلية",
        creditAccount: "1102 — الحساب البنكي / الصندوق",
        amountSar: target.totalSar,
      }),
    }));
    pushToast("اعتماد وترحيل المصروف", `تم ترحيل ${formatMoney(target.totalSar, currency)} إلى الأستاذ العام.`, "success");
  };

  // ── Family, Students, Admissions, Summons & Behavior ────────
  const toggleFamilyKey = (key: keyof FamilyPortalToggles) => {
    if (!requirePermission("settings.family_toggles")) return;
    setState((prev) => ({
      ...prev,
      familyToggles: { ...prev.familyToggles, [key]: !prev.familyToggles[key] },
    }));
    pushToast("تحديث صلاحيات بوابة الأسرة", "انطبق التغيير فورًا على بوابة ولي الأمر.", "info");
  };

  const setStudentTodayStatus = (studentId: string, status: StudentRecord["todayStatus"]) => {
    if (!requirePermission("attendance.students")) return;
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) return;
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, todayStatus: status } : s)),
    }));
    pushToast(
      "تحديث الحضور",
      status === "غائب بدون عذر"
        ? `تم تسجيل غياب (${stu.nameAr}) وتجهيز إشعار فوري لولي الأمر.`
        : `تم تحديث حالة (${stu.nameAr}) إلى: ${status}.`,
      status === "غائب بدون عذر" ? "warning" : "success"
    );
  };

  const reviewMedicalExcuse = (excuseId: string, decision: "مقبول" | "مرفوض") => {
    if (!requirePermission("attendance.excuses_sehhaty")) return;
    const exc = state.medicalExcuses.find((e) => e.id === excuseId);
    if (!exc || exc.status !== "بانتظار المراجعة") return;
    setState((prev) => ({
      ...prev,
      medicalExcuses: prev.medicalExcuses.map((e) => (e.id === excuseId ? { ...e, status: decision } : e)),
      students:
        decision === "مقبول"
          ? prev.students.map((s) => (s.id === exc.studentId ? { ...s, todayStatus: "غائب بعذر" } : s))
          : prev.students,
    }));
    pushToast(
      decision === "مقبول" ? "قبول العذر الطبي (صحتي)" : "رفض العذر الطبي",
      decision === "مقبول"
        ? `تغيّرت حالة (${exc.studentName}) تلقائيًا إلى غائب بعذر.`
        : `تم إشعار ولي الأمر برفض العذر المرفوع.`,
      decision === "مقبول" ? "success" : "warning"
    );
  };

  const releaseGatePermit = (permitId: string) => {
    if (!requirePermission("operations.leave_permits")) return;
    const prm = state.leavePermits.find((p) => p.id === permitId);
    if (!prm) return;
    if (prm.status.includes("حظر")) {
      pushToast("منع استلام قانوني مفعل", `يُحظر تسليم (${prm.studentName}) لهذا الشخص وفق قرار الحضانة المسجل.`, "error");
      return;
    }
    setState((prev) => ({
      ...prev,
      leavePermits: prev.leavePermits.map((p) => (p.id === permitId ? { ...p, status: "تم الخروج" } : p)),
    }));
    pushToast("توثيق خروج البوابة", `تم تأكيد خروج (${prm.studentName}) عبر رمز ${prm.gateCode}.`, "success");
  };

  const enrollApplicant = (applicantId: string) => {
    if (!requirePermission("admissions.enroll")) return;
    const app = state.applicants.find((a) => a.id === applicantId);
    if (!app || app.pipelineStage === "مسجل نهائيًا") return;
    const newId = `stu-${Date.now()}`;
    const newCode = `EB-2026-0${420 + state.students.length}`;
    const newInvNo = `INV-2026-0${910 + state.invoices.length}`;
    const newTaxNo = `ZATCA-2026-000${910 + state.invoices.length}`;
    setState((prev) => ({
      ...prev,
      applicants: prev.applicants.map((a) => (a.id === applicantId ? { ...a, pipelineStage: "مسجل نهائيًا" } : a)),
      students: [
        {
          id: newId,
          studentCode: newCode,
          nameAr: app.applicantName,
          officialNameEn: "New Enrolled Student",
          nationalId: "1134908214",
          noorStudentId: `NOOR-441${3000 + prev.students.length}`,
          branchId: app.branchId,
          branchName: app.branchId === "br-yasmin" ? "فرع حي الياسمين" : "فرع حي النرجس",
          stage: app.targetStage,
          section: app.targetSection,
          neighborhood: app.branchId === "br-yasmin" ? "حي الياسمين" : "حي النرجس",
          householdCode: `HH-${800 + prev.students.length}`,
          siblingDiscountPct: 0,
          riskLevel: "low",
          guardians: [{ name: app.guardianName, relation: "ولي الأمر", phone: app.guardianPhone, canPay: true, canPickup: true }],
          attendanceRate: 100,
          todayStatus: "حاضر",
          academicAvg: 0,
          balanceDueSar: app.initialFeeSar,
          walletBalanceSar: 0,
        },
        ...prev.students,
      ],
      invoices: [
        {
          id: `inv-${Date.now()}`,
          invoiceNo: newInvNo,
          taxInvoiceNo: newTaxNo,
          studentId: newId,
          studentName: app.applicantName,
          branchId: app.branchId,
          title: "رسوم القبول والتسجيل الأولي",
          subtotalSar: app.initialFeeSar,
          vatRatePct: 0,
          vatAmountSar: 0,
          totalSar: app.initialFeeSar,
          paidSar: 0,
          status: "مستحقة",
          dueDate: "2026-12-24",
          paymentMethod: "سداد (SADAD)",
          eInvoiceProvider: "ZATCA",
          eInvoiceStatus: "بانتظار الإرسال",
          zatcaUuid: `QUEUED-${newInvNo}`,
          zatcaQrPayload: "AQzZhdGFyYWgBMDMxMDI5ODQ3NTAwMDAzAw8yMDI2LTEyLTEzVDEwOjAwWkQENAA0NTAwLjAwBQQwLjAw",
          isLocked: false,
        },
        ...prev.invoices,
      ],
      journals: makeJournal(prev.journals, {
        sourceModule: "الرسوم",
        description: `استحقاق رسوم قبول وتسجيل الطالب ${app.applicantName} (${newInvNo})`,
        debitAccount: "1201 — ذمم أولياء الأمور",
        creditAccount: "4101 — إيرادات الرسوم الدراسية",
        amountSar: app.initialFeeSar,
      }),
    }));
    pushToast("اعتماد التسجيل النهائي", `أُنشئ ملف (${app.applicantName}) وفاتورة ${newInvNo} وقيدها المحاسبي تلقائيًا.`, "success");
  };

  const sendParentWarning = (studentId: string, reason: string) => {
    if (!requirePermission("students.parent_warning")) return;
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) return;
    const guardian = stu.guardians[0]?.name ?? "ولي الأمر";
    pushToast(
      "إرسال إشعار لولي الأمر",
      `تم إرسال تنبيه إلى (${guardian}) بخصوص الطالب ${stu.nameAr}: ${reason}.`,
      "info"
    );
  };

  const issueParentSummons = (
    studentId: string,
    reason: string,
    meetingDate: string,
    meetingTime: string
  ) => {
    if (!requirePermission("operations.summons")) return;
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu || !reason.trim()) return;
    const primaryGuardian = stu.guardians.find((g) => !g.isPickupBlocked) ?? stu.guardians[0];
    setState((prev) => ({
      ...prev,
      parentSummons: [
        {
          id: `sum-${Date.now()}`,
          studentId: stu.id,
          studentName: stu.nameAr,
          section: stu.section,
          parentName: primaryGuardian?.name ?? "ولي الأمر",
          parentPhone: primaryGuardian?.phone ?? "0500000000",
          reason: reason.trim(),
          meetingDate,
          meetingTime,
          supervisorName: "أ. بندر الشمري (وكيل شؤون الطلبة)",
          status: "مجدول",
        },
        ...prev.parentSummons,
      ],
    }));
    pushToast(
      "إصدار استدعاء رسمي",
      `تمت جدولة مقابلة لولي أمر (${stu.nameAr}) بتاريخ ${meetingDate} الساعة ${meetingTime}.`,
      "warning"
    );
  };

  const updateSummonsStatus = (summonsId: string, status: ParentSummonsRecord["status"]) => {
    if (!requirePermission("operations.summons")) return;
    const item = state.parentSummons.find((s) => s.id === summonsId);
    if (!item || item.status === status) return;
    setState((prev) => ({
      ...prev,
      parentSummons: prev.parentSummons.map((s) =>
        s.id === summonsId ? { ...s, status } : s
      ),
    }));
    pushToast(
      "تحديث حالة الاستدعاء",
      `تغيّرت حالة مقابلة ولي أمر (${item.studentName}) إلى: ${status}.`,
      status === "تمت المقابلة" ? "success" : status === "ملغي" ? "warning" : "info"
    );
  };

  const attachBehaviorRecommendation = (
    studentId: string,
    noteTitle: string,
    planTitle: string,
    planDescription: string,
    severity: "منخفض" | "متوسط" | "عالي" = "متوسط",
    videoUrl?: string
  ) => {
    if (!requirePermission("behavior.recommendations")) return;
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu || !planTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      behaviorRecommendations: [
        {
          id: `brec-${Date.now()}`,
          studentId: stu.id,
          studentName: stu.nameAr,
          section: stu.section,
          severity,
          noteTitle: noteTitle.trim() || "متابعة سلوكية وتربوية",
          planTitle: planTitle.trim(),
          planDescription: planDescription.trim(),
          videoUrl: videoUrl?.trim() || undefined,
          teacherName: "وكيل شؤون الطلبة",
          status: "قيد المعالجة",
          createdAt: "2026-12-13",
        },
        ...prev.behaviorRecommendations,
      ],
    }));
    pushToast(
      "إرفاق خطة علاجية وتوجيهية",
      `تم إرسال الخطة العلاجية (${planTitle.trim()}) لولي أمر الطالب ${stu.nameAr}.`,
      "success"
    );
  };

  // ── Smart Pickup Queue (with Custody Lock Enforcement) ──────
  const requestSmartPickup = (
    studentId: string,
    guardianName: string,
    gateName: string,
    vehicleInfo: string
  ) => {
    if (!requirePermission("operations.smart_pickup")) return;
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) return;
    const matchedGuardian = stu.guardians.find(
      (g) => g.name.includes(guardianName.trim()) || guardianName.trim().includes(g.name)
    );
    const isBlocked = Boolean(matchedGuardian?.isPickupBlocked);

    setState((prev) => ({
      ...prev,
      pickupCalls: [
        {
          id: `pk-${Date.now()}`,
          studentId: stu.id,
          studentName: stu.nameAr,
          section: stu.section,
          guardianName: matchedGuardian?.name ?? guardianName.trim(),
          guardianRelation: matchedGuardian?.relation ?? "ولي أمر",
          gateName: gateName.trim() || "البوابة الرئيسية (1)",
          vehicleInfo: vehicleInfo.trim() || "مركبة خاصة",
          requestedAt: "الآن",
          status: isBlocked ? "ممنوع (حظر قضائي)" : "في الطابور",
          blockedReason: matchedGuardian?.blockReason,
        },
        ...prev.pickupCalls,
      ],
    }));

    if (isBlocked) {
      pushToast(
        "تنبيه أمني — حظر استلام قضائي",
        `تم حجب نداء الانصراف للطالب (${stu.nameAr}): ${matchedGuardian?.blockReason ?? "شخص غير مخول بالاستلام"}.`,
        "error"
      );
      return;
    }

    pushToast(
      "نداء الانصراف الذكي",
      `أُضيف (${stu.nameAr}) لطابور النداء في ${gateName.trim() || "البوابة الرئيسية"}.`,
      "success"
    );
  };

  const confirmSmartPickup = (callId: string) => {
    if (!requirePermission("operations.smart_pickup")) return;
    const call = state.pickupCalls.find((c) => c.id === callId);
    if (!call) return;
    const stu = state.students.find((s) => s.id === call.studentId);
    const guardianBlocked = stu?.guardians.some(
      (g) => g.isPickupBlocked && (g.name === call.guardianName || call.guardianName.includes(g.name))
    );

    if (call.status === "ممنوع (حظر قضائي)" || guardianBlocked) {
      pushToast(
        "رفض التسليم — حظر استلام قضائي",
        `لا يمكن تسليم الطالب (${call.studentName}) إلى (${call.guardianName}) لوجود قرار حضانة نافذ.`,
        "error"
      );
      return;
    }

    const nextStatus =
      call.status === "في الطابور"
        ? "جاري النداء"
        : call.status === "جاري النداء"
          ? "تم التسليم"
          : "تم التسليم";

    setState((prev) => ({
      ...prev,
      pickupCalls: prev.pickupCalls.map((c) => (c.id === callId ? { ...c, status: nextStatus } : c)),
    }));
    pushToast(
      nextStatus === "تم التسليم" ? "توثيق تسليم الطالب" : "نداء الطالب عند البوابة",
      `تحدّثت حالة (${call.studentName}) في طابور البوابة إلى: ${nextStatus}.`,
      "success"
    );
  };

  // ── Assessments ─────────────────────────────────────────────
  const advanceAssessment = (assessmentId: string) => {
    if (!requirePermission("grades.entry")) return;
    const asm = state.assessments.find((a) => a.id === assessmentId);
    if (!asm) return;
    const flow: AssessmentControlRecord["status"][] = ["مسودة", "بانتظار الاعتماد", "معتمد", "منشور", "مقفول"];
    const idx = flow.indexOf(asm.status);
    if (idx === -1 || idx >= flow.length - 1) return;
    const nextStatus = flow[idx + 1];
    if (nextStatus === "منشور" && asm.missingGradesCount > 0) {
      pushToast("تعذر النشر — درجات ناقصة", `يرجى استكمال ${asm.missingGradesCount} درجة غير مرصودة قبل النشر للأسرة.`, "error");
      return;
    }
    setState((prev) => ({
      ...prev,
      assessments: prev.assessments.map((a) => (a.id === assessmentId ? { ...a, status: nextStatus } : a)),
    }));
    pushToast("تحديث حالة التقييم", `انتقل (${asm.title}) إلى مرحلة: ${nextStatus}.`, "success");
  };

  // ── Store, Mini Procurement, Maintenance & Library ──────────
  const issueStoreItemToStudent = (itemId: string, studentId: string, qty: number) => {
    if (!requirePermission("store.issue_student")) return;
    const item = state.storeItems.find((i) => i.id === itemId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!item || !stu || qty <= 0) return;
    if (qty > item.stockQty) {
      pushToast("الرصيد لا يكفي", `الكمية المطلوبة (${qty}) تتجاوز المتاح بالمستودع (${item.stockQty}).`, "error");
      return;
    }
    const totalSale = Number((item.unitPriceSar * qty).toFixed(2));
    const totalCost = Number((item.costSar * qty).toFixed(2));
    const vatAmount = Number((totalSale * 0.15).toFixed(2));
    const grandTotal = Number((totalSale + vatAmount).toFixed(2));
    const newInvNo = `INV-STR-${300 + state.invoices.length}`;
    const newTaxNo = `ZATCA-STR-${300 + state.invoices.length}`;

    setState((prev) => ({
      ...prev,
      storeItems: prev.storeItems.map((i) => (i.id === itemId ? { ...i, stockQty: i.stockQty - qty } : i)),
      invoices:
        totalSale > 0
          ? [
              {
                id: `inv-s-${Date.now()}`,
                invoiceNo: newInvNo,
                taxInvoiceNo: newTaxNo,
                studentId: stu.id,
                studentName: stu.nameAr,
                branchId: stu.branchId,
                title: `صرف مخزن: ${item.name} × ${qty}`,
                subtotalSar: totalSale,
                vatRatePct: 15,
                vatAmountSar: vatAmount,
                totalSar: grandTotal,
                paidSar: 0,
                status: "مستحقة",
                dueDate: "2026-12-25",
                paymentMethod: "مدى",
                eInvoiceProvider: "ZATCA",
                eInvoiceStatus: "بانتظار الإرسال",
                zatcaUuid: `QUEUED-${newInvNo}`,
                zatcaQrPayload: "AQzZhdGFyYWgBMDMxMDI5ODQ3NTAwMDAzAw8yMDI2LTEyLTEzVDEwOjMwWkQENAo1NTIuMDAFBDIyLjAw",
                isLocked: false,
              },
              ...prev.invoices,
            ]
          : prev.invoices,
      journals: makeJournal(prev.journals, {
        sourceModule: "المخزن",
        description: `صرف ${item.name} × ${qty} للطالب ${stu.nameAr}`,
        debitAccount: totalSale > 0 ? "1201 ذمم الأهل / 5401 تكلفة مبيعات" : "5401 تكلفة مستلزمات",
        creditAccount: totalSale > 0 ? "4201 إيراد كتب وزي / 1301 المخزون / 2201 ضريبة القيمة المضافة" : "1301 — المخزون",
        amountSar: totalSale > 0 ? grandTotal : totalCost,
      }),
    }));
    pushToast("تم الصرف وتحديث المخزون", `خُصم ${qty} من (${item.name}) مع فاتورة ZATCA ${newInvNo} وقيد آلي.`, "success");
  };

  const createPurchaseOrder = (
    vendorName: string,
    itemId: string,
    qty: number,
    unitCostSar: number,
    costCenter = "مستودع الكتب والزي"
  ) => {
    if (!requirePermission("procurement.requests")) return;
    const item = state.storeItems.find((i) => i.id === itemId);
    if (!item || !vendorName.trim() || qty <= 0 || unitCostSar <= 0) return;
    const totalSar = Number((qty * unitCostSar).toFixed(2));
    const poNo = `PO-2026-0${120 + state.purchaseOrders.length}`;

    setState((prev) => ({
      ...prev,
      purchaseOrders: [
        {
          id: `po-${Date.now()}`,
          poNo,
          vendorName: vendorName.trim(),
          branchName: "فرع حي الياسمين",
          costCenter,
          itemId: item.id,
          itemName: item.name,
          qty,
          unitCostSar,
          totalSar,
          status: "أمر شراء (PO)",
          requestedAt: "2026-12-13",
        },
        ...prev.purchaseOrders,
      ],
    }));
    pushToast("إصدار أمر شراء (PO)", `تم إنشاء ${poNo} للمورد (${vendorName.trim()}) بقيمة ${formatMoney(totalSar, currency)}.`, "success");
  };

  const receivePurchaseOrder = (poId: string) => {
    if (!requirePermission("procurement.po_receive")) return;
    const po = state.purchaseOrders.find((p) => p.id === poId);
    if (!po || po.status === "تم الاستلام") {
      pushToast("تم الاستلام مسبقًا", "تم استلام أمر الشراء وتحديث المخزن بالفعل.", "warning");
      return;
    }
    const vendorInvoiceNo = `VINV-${8850 + state.purchaseOrders.length}`;

    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((p) =>
        p.id === poId
          ? { ...p, status: "تم الاستلام", receivedAt: "2026-12-13", vendorInvoiceNo }
          : p
      ),
      storeItems: prev.storeItems.map((i) =>
        i.id === po.itemId ? { ...i, stockQty: i.stockQty + po.qty, costSar: po.unitCostSar } : i
      ),
      expenses: [
        {
          id: `exp-po-${Date.now()}`,
          kind: "فاتورة مورد (مشتريات)",
          title: `توريد ${po.itemName} × ${po.qty} — ${po.vendorName} (${vendorInvoiceNo})`,
          branchName: po.branchName,
          costCenter: po.costCenter,
          sparePartsSar: po.totalSar,
          laborOrBillSar: 0,
          totalSar: po.totalSar,
          date: "2026-12-13",
          status: "مرحّل للأستاذ العام",
        },
        ...prev.expenses,
      ],
      journals: makeJournal(prev.journals, {
        sourceModule: "المشتريات",
        description: `استلام أمر شراء ${po.poNo} وفاتورة مورد ${vendorInvoiceNo} (${po.itemName} × ${po.qty})`,
        debitAccount: "1301 — المخزون والمستودع",
        creditAccount: "2101 — حسابات الموردين",
        amountSar: po.totalSar,
      }),
    }));
    pushToast(
      "استلام مخزني وفاتورة مورد",
      `أُضيفت ${po.qty} وحدة لرصيد (${po.itemName}) ورُحّلت فاتورة المورد ${vendorInvoiceNo} للأستاذ العام.`,
      "success"
    );
  };

  const createMaintenanceOrder = (
    title: string,
    costCenter: string,
    sparePartsSar: number,
    laborSar: number
  ) => {
    if (!requirePermission("maintenance.assets")) return;
    const total = Number((sparePartsSar + laborSar).toFixed(2));
    if (!title.trim() || total <= 0) return;
    setState((prev) => ({
      ...prev,
      expenses: [
        {
          id: `exp-${Date.now()}`,
          kind: "صيانة أصل وحافلة",
          title: title.trim(),
          branchName: "فرع حي الياسمين",
          costCenter,
          sparePartsSar,
          laborOrBillSar: laborSar,
          totalSar: total,
          date: "2026-12-13",
          status: "بانتظار الاعتماد",
        },
        ...prev.expenses,
      ],
    }));
    pushToast("تسجيل أمر صيانة", `أُضيف أمر الصيانة بتكلفة ${formatMoney(total, currency)} بانتظار الاعتماد.`, "success");
  };

  const borrowLibraryBook = (bookId: string, studentId: string, dueDate = "2026-12-27") => {
    if (!requirePermission("library.catalog_loans")) return;
    const book = state.libraryBooks.find((b) => b.id === bookId);
    const stu = state.students.find((s) => s.id === studentId);
    if (!book || !stu) return;
    if (book.availableCopies <= 0) {
      pushToast("لا توجد نسخ متاحة", `جميع نسخ كتاب (${book.title}) معارة حاليًا.`, "error");
      return;
    }
    setState((prev) => ({
      ...prev,
      libraryBooks: prev.libraryBooks.map((b) =>
        b.id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b
      ),
      libraryLoans: [
        {
          id: `loan-${Date.now()}`,
          bookId: book.id,
          bookTitle: book.title,
          bookBarcode: book.barcode,
          studentId: stu.id,
          studentName: stu.nameAr,
          studentCode: stu.studentCode,
          borrowedAt: "2026-12-13",
          dueDate,
          status: "معار",
        },
        ...prev.libraryLoans,
      ],
    }));
    pushToast("تسجيل استعارة مكتبية", `أُعير كتاب (${book.title}) للطالب ${stu.nameAr} حتى ${dueDate}.`, "success");
  };

  const returnLibraryBook = (loanId: string) => {
    if (!requirePermission("library.catalog_loans")) return;
    const loan = state.libraryLoans.find((l) => l.id === loanId);
    if (!loan || loan.status === "تم الإرجاع") return;
    setState((prev) => ({
      ...prev,
      libraryLoans: prev.libraryLoans.map((l) =>
        l.id === loanId ? { ...l, status: "تم الإرجاع", returnedAt: "2026-12-13" } : l
      ),
      libraryBooks: prev.libraryBooks.map((b) =>
        b.id === loan.bookId
          ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
          : b
      ),
    }));
    pushToast("إرجاع كتاب للمكتبة", `تم توثيق إرجاع (${loan.bookTitle}) وتحديث النسخ المتاحة.`, "success");
  };

  // ── Saudi HR: PayRun (GOSI + WPS), Leaves & EOSB ────────────
  const runStaffPayRun = (staffId: string) => {
    if (!requirePermission("hr.payroll_payrun")) return;
    const member = state.staff.find((m) => m.id === staffId);
    if (!member || member.payRunStatus === "تم الصرف والترحيل") {
      pushToast("تم الصرف مسبقًا", "مستحقات هذا الموظف مصروفة ومرحّلة للشهر الحالي.", "warning");
      return;
    }
    const extraPay = member.extraSessions * member.sessionRateSar;
    const grossPay =
      member.baseSalarySar + member.housingAllowanceSar + member.transportAllowanceSar + extraPay;
    const gosiBase = member.baseSalarySar + member.housingAllowanceSar;
    const gosiEmployeeDeduction = Number(((gosiBase * member.gosiEmployeeRatePct) / 100).toFixed(2));
    const gosiEmployerShare = Number(((gosiBase * member.gosiEmployerRatePct) / 100).toFixed(2));
    const netPay = Number((grossPay - gosiEmployeeDeduction).toFixed(2));

    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((m) => (m.id === staffId ? { ...m, payRunStatus: "تم الصرف والترحيل" } : m)),
      journals: makeJournal(prev.journals, {
        sourceModule: "الرواتب",
        description: `مسير راتب (${member.name}) — صافي الراتب وتأمينات GOSI`,
        debitAccount: "5101 — الرواتب والحصص + 5105 حصة المؤسسة GOSI",
        creditAccount: "1102 — البنك (WPS) + 2205 مستحقات التأمينات GOSI",
        amountSar: Number((grossPay + gosiEmployerShare).toFixed(2)),
      }),
    }));
    pushToast(
      "صرف الراتب وترحيل GOSI/WPS",
      `تم صرف صافي ${formatMoney(netPay, currency)} لـ ${member.name} (استقطاع GOSI: ${formatMoney(gosiEmployeeDeduction, currency)}).`,
      "success"
    );
  };

  const approveLeaveRequest = (leaveId: string, decision: "معتمد" | "مرفوض") => {
    if (!requirePermission("hr.leaves")) return;
    const req = state.leaveRequests.find((l) => l.id === leaveId);
    if (!req || req.status !== "بانتظار الاعتماد") return;
    setState((prev) => ({
      ...prev,
      leaveRequests: prev.leaveRequests.map((l) => (l.id === leaveId ? { ...l, status: decision } : l)),
      staff:
        decision === "معتمد"
          ? prev.staff.map((m) =>
              m.id === req.staffId
                ? { ...m, leaveBalanceDays: Math.max(0, m.leaveBalanceDays - req.days) }
                : m
            )
          : prev.staff,
    }));
    pushToast(
      decision === "معتمد" ? "اعتماد طلب الإجازة" : "رفض طلب الإجازة",
      decision === "معتمد"
        ? `تم اعتماد إجازة (${req.staffName}) لمدة ${req.days} أيام وتحديث رصيده.`
        : `تم رفض طلب إجازة (${req.staffName}).`,
      decision === "معتمد" ? "success" : "warning"
    );
  };

  const calculateEOSB = (
    staffId: string,
    reason: "resignation" | "termination",
    referenceDate = "2026-12-13"
  ): EosbCalculationResult | null => {
    if (!requirePermission("hr.eosb_calc")) return null;
    const member = state.staff.find((m) => m.id === staffId);
    if (!member) return null;

    const start = new Date(member.hireDate).getTime();
    const end = new Date(referenceDate).getTime();
    const serviceYears = Math.max(0, Number(((end - start) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(2)));
    const monthlyWageSar =
      member.baseSalarySar + member.housingAllowanceSar + member.transportAllowanceSar;

    const firstFiveYears = Math.min(serviceYears, 5);
    const remainingYears = Math.max(0, serviceYears - 5);
    const fullAwardSar = Number(
      (firstFiveYears * (monthlyWageSar * 0.5) + remainingYears * monthlyWageSar).toFixed(2)
    );

    let entitlementFactor = 1;
    let legalNote = "استحقاق كامل وفق المادة (84) من نظام العمل السعودي.";

    if (reason === "resignation") {
      if (serviceYears < 2) {
        entitlementFactor = 0;
        legalNote = "استقالة بمدة خدمة أقل من سنتين — لا يستحق مكافأة (المادة 85).";
      } else if (serviceYears < 5) {
        entitlementFactor = 1 / 3;
        legalNote = "استقالة بمدة خدمة بين سنتين و5 سنوات — يستحق ثلث المكافأة (المادة 85).";
      } else if (serviceYears < 10) {
        entitlementFactor = 2 / 3;
        legalNote = "استقالة بمدة خدمة بين 5 و10 سنوات — يستحق ثلثي المكافأة (المادة 85).";
      } else {
        entitlementFactor = 1;
        legalNote = "استقالة بمدة خدمة 10 سنوات فأكثر — يستحق المكافأة كاملة (المادة 85).";
      }
    }

    const finalAwardSar = Number((fullAwardSar * entitlementFactor).toFixed(2));
    return {
      staffId: member.id,
      staffName: member.name,
      serviceYears,
      monthlyWageSar,
      reason,
      entitlementFactor: Number(entitlementFactor.toFixed(4)),
      fullAwardSar,
      finalAwardSar,
      legalNote,
    };
  };

  const generateWpsExportRows = (): WpsExportRow[] => {
    if (!requirePermission("hr.gosi_wps")) return [];
    return state.staff.map((m) => {
      const otherEarningsSar = Number((m.transportAllowanceSar + m.extraSessions * m.sessionRateSar).toFixed(2));
      const gosiBase = m.baseSalarySar + m.housingAllowanceSar;
      const gosiDeductionSar = Number(((gosiBase * m.gosiEmployeeRatePct) / 100).toFixed(2));
      const netSalarySar = Number(
        (m.baseSalarySar + m.housingAllowanceSar + otherEarningsSar - gosiDeductionSar).toFixed(2)
      );
      return {
        employeeId: m.id,
        employeeName: m.name,
        idOrIqamaNo: m.idOrIqamaNo,
        iban: m.iban,
        basicSalarySar: m.baseSalarySar,
        housingAllowanceSar: m.housingAllowanceSar,
        otherEarningsSar,
        gosiDeductionSar,
        netSalarySar,
      };
    });
  };

  // ── Security, RBAC Matrix, Device Sessions & Configurator ───
  const revokeDeviceSession = (sessionId: string) => {
    if (!requirePermission("settings.device_sessions")) return;
    const ses = state.deviceSessions.find((s) => s.id === sessionId);
    if (!ses || ses.status === "تم الإبطال") return;
    if (ses.isCurrent) {
      pushToast("الجلسة الحالية", "لا يمكن إبطال جلسة المتصفح التي تستخدمها حاليًا.", "warning");
      return;
    }
    setState((prev) => ({
      ...prev,
      deviceSessions: prev.deviceSessions.map((s) =>
        s.id === sessionId ? { ...s, status: "تم الإبطال" } : s
      ),
    }));
    pushToast("إبطال جلسة الجهاز", `تم فصل (${ses.deviceName}) وإلغاء توكن الدخول فورًا.`, "success");
  };

  const updateRolePermission = (
    roleId: RoleId,
    permKey: string,
    level: PermissionAccessLevel
  ) => {
    if (!requirePermission("settings.rbac_matrix")) return;
    if (roleId === "school_director" || roleId === "super_admin") {
      pushToast("دور محمي", "لا يمكن تقييد صلاحيات مدير المدرسة الأعلى أو مدير المنصة.", "warning");
      return;
    }
    setState((prev) => ({
      ...prev,
      rolePermissionsMatrix: {
        ...prev.rolePermissionsMatrix,
        [roleId]: {
          ...(prev.rolePermissionsMatrix[roleId] ?? {}),
          [permKey]: level,
        },
      },
    }));
  };

  const saveConfiguratorCanvas = (canvas: ConfiguratorCanvasState) => {
    if (!requirePermission("settings.configurator_canvas")) return;
    setState((prev) => ({ ...prev, configuratorCanvas: canvas }));
    pushToast("حفظ مخطط المدرسة", "تم حفظ مخطط الفصول والحافلات على هذا الجهاز.", "success");
  };

  const resetDemoState = () => {
    if (!requirePermission("settings.branding")) return;
    setState(INITIAL_ERP_STATE);
    localStorage.removeItem(STORAGE_KEY);
    pushToast("إعادة التهيئة", "تمت استعادة البيانات السعودية الافتراضية بنجاح.", "info");
  };

  return (
    <ErpContext.Provider
      value={{
        state,
        activeRole,
        setActiveRole,
        currency,
        setCurrency,
        fontChoice,
        setFontChoice,
        fontSize,
        setFontSize,
        themeChoice,
        setThemeChoice,
        sidebarTone,
        setSidebarTone,
        selectedBranchId,
        setSelectedBranchId,
        aiDrawerOpen,
        setAiDrawerOpen,
        updateSchoolBranding,
        setPlatformTenantTheme,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        toasts,
        pushToast,
        removeToast,
        approveAiProposal,
        rejectAiProposal,
        issueCreditNote,
        clearCheque,
        bounceCheque,
        approveExpenseAndPostGl,
        toggleFamilyKey,
        setStudentTodayStatus,
        reviewMedicalExcuse,
        releaseGatePermit,
        enrollApplicant,
        sendParentWarning,
        issueParentSummons,
        updateSummonsStatus,
        attachBehaviorRecommendation,
        requestSmartPickup,
        confirmSmartPickup,
        advanceAssessment,
        issueStoreItemToStudent,
        createPurchaseOrder,
        receivePurchaseOrder,
        createMaintenanceOrder,
        borrowLibraryBook,
        returnLibraryBook,
        runStaffPayRun,
        approveLeaveRequest,
        calculateEOSB,
        generateWpsExportRows,
        revokeDeviceSession,
        updateRolePermission,
        saveConfiguratorCanvas,
        resetDemoState,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error("useErp must be used inside ErpProvider");
  return ctx;
}
