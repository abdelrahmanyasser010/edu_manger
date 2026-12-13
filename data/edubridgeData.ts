// ============================================================
//  EduBridge — Unified Saudi-First School ERP Data Model & Seed
//  Multi-tenant · Multi-branch · Multi-currency (Default: SAR)
//  Aligned with docs/11-edubridge-master-prd-detailed.md
// ============================================================

export type FontChoice = "readex" | "alexandria" | "tajawal" | "cairo" | "noto-kufi";
export type FontSizePreset = "sm" | "md" | "lg";
export type CurrencyCode = "SAR" | "EGP" | "AED" | "JOD" | "USD";
export type SidebarTone = "dark" | "light";
export type ThemeChoice =
  | "edubridge-minimal"
  | "edubridge-classic"
  | "obsidian-slate"
  | "indigo-saas"
  | "emerald-campus"
  | "royal-burgundy";

export type RoleId =
  | "school_director"
  | "academic_admin"
  | "accountant"
  | "student_affairs"
  | "hr_store"
  | "transport_supervisor"
  | "canteen_operator"
  | "teacher"
  | "parent"
  | "integration_client"
  | "super_admin";

export type PermissionAccessLevel = "none" | "view" | "manage";

export type AppTokenScope =
  | "app:dashboard"
  | "app:teacher"
  | "app:parent"
  | "app:transport"
  | "api:integration";

export const DEFAULT_CURRENCY: CurrencyCode = "SAR";
export const DEFAULT_TIMEZONE = "Asia/Riyadh";

export interface CurrencyConfig {
  code: CurrencyCode;
  country: string;
  label: string;
  symbol: string;
  decimals: number;
  rateFromSar: number; // Base dataset stored in SAR
  taxAuthorityLabel: string;
  paymentGatewaysLabel: string;
}

export const CURRENCY_OPTIONS: CurrencyConfig[] = [
  {
    code: "SAR",
    country: "السعودية",
    label: "ريال سعودي (SAR)",
    symbol: "ر.س",
    decimals: 2,
    rateFromSar: 1,
    taxAuthorityLabel: "هيئة الزكاة والضريبة والجمارك (ZATCA)",
    paymentGatewaysLabel: "سداد (SADAD) · مدى · التحويل البنكي · تابي · تمارا",
  },
  {
    code: "EGP",
    country: "مصر",
    label: "جنيه مصري (EGP)",
    symbol: "ج.م",
    decimals: 0,
    rateFromSar: 12.8,
    taxAuthorityLabel: "منظومة الفاتورة الإلكترونية المصرية",
    paymentGatewaysLabel: "فوري · إنستاباي · البطاقات البنكية",
  },
  {
    code: "AED",
    country: "الإمارات",
    label: "درهم إماراتي (AED)",
    symbol: "د.إ",
    decimals: 2,
    rateFromSar: 0.98,
    taxAuthorityLabel: "الفوترة الضريبية المعتمدة",
    paymentGatewaysLabel: "البطاقات البنكية · التحويل الفوري · تابي",
  },
  {
    code: "JOD",
    country: "الأردن",
    label: "دينار أردني (JOD)",
    symbol: "د.أ",
    decimals: 3,
    rateFromSar: 0.189,
    taxAuthorityLabel: "نظام الفوترة الوطني الإلكتروني",
    paymentGatewaysLabel: "إي فواتيركم · كليك · البطاقات",
  },
  {
    code: "USD",
    country: "دولي",
    label: "دولار أمريكي (USD)",
    symbol: "$",
    decimals: 2,
    rateFromSar: 0.2667,
    taxAuthorityLabel: "الفوترة الإلكترونية القياسية",
    paymentGatewaysLabel: "Visa · Mastercard · Stripe",
  },
];

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCY_OPTIONS.find((c) => c.code === code) ?? CURRENCY_OPTIONS[0];
}

export function formatMoney(baseSarAmount: number, currency: CurrencyCode = "SAR"): string {
  const cfg = getCurrencyConfig(currency);
  const converted = (Number.isFinite(baseSarAmount) ? baseSarAmount : 0) * cfg.rateFromSar;
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  });
  return cfg.code === "USD" ? `$${formatted}` : `${formatted} ${cfg.symbol}`;
}

export const SAUDI_PAYMENT_METHODS = [
  "سداد (SADAD)",
  "مدى",
  "التحويل البنكي",
  "تابي",
  "تمارا",
  "شيك بنكي",
  "نقدي",
] as const;

export type PaymentMethodName = (typeof SAUDI_PAYMENT_METHODS)[number];

export const SAUDI_STAGES = [
  "رياض الأطفال",
  "الابتدائي",
  "المتوسط",
  "الثانوي",
  "القسم الدولي",
] as const;

export const RIYADH_NEIGHBORHOODS = [
  "حي الياسمين",
  "حي النرجس",
  "حي الملقا",
  "حي النزهة",
  "حي العليا",
  "حي السليمانية",
] as const;

export const FONT_OPTIONS: Array<{
  key: FontChoice;
  name: string;
  subtitle: string;
  badge: string;
}> = [
  {
    key: "readex",
    name: "Readex Pro",
    subtitle: "خط هندسي عصري شديد الوضوح في الأرقام والجداول المالية",
    badge: "اختيار بديل",
  },
  {
    key: "alexandria",
    name: "Alexandria",
    subtitle: "طابع مؤسسي نظيف ومتزن للواجهات الإدارية والتقارير",
    badge: "الافتراضي",
  },
  {
    key: "tajawal",
    name: "Tajawal",
    subtitle: "خفيف ومريح للقراءة الطويلة في الجداول وبوابة الأسرة",
    badge: "مريح للعين",
  },
  {
    key: "cairo",
    name: "Cairo",
    subtitle: "خط عربي قوي وواضح في العناوين واللوحات التنفيذية",
    badge: "هوية EduBridge",
  },
  {
    key: "noto-kufi",
    name: "Noto Kufi Arabic",
    subtitle: "خط كوفي حديث بوضوح عالٍ على الشاشات والموبايل",
    badge: "متوازن",
  },
];

export const FONT_SIZE_OPTIONS: Array<{
  key: FontSizePreset;
  label: string;
  px: string;
  desc: string;
}> = [
  { key: "sm", label: "مضغوط", px: "13px", desc: "يعرض صفوفًا أكثر في جداول المحاسبة والدرجات" },
  { key: "md", label: "قياسي", px: "14px", desc: "التوازن المثالي للعمل اليومي على كل الشاشات" },
  { key: "lg", label: "مريح", px: "15.5px", desc: "خط أكبر لسهولة القراءة السريعة والعروض" },
];

export const THEME_OPTIONS: Array<{
  key: ThemeChoice;
  name: string;
  primary: string;
  accent: string;
  ink: string;
  description: string;
}> = [
  {
    key: "edubridge-minimal",
    name: "أزرق EduBridge التنفيذي",
    primary: "#1546D6",
    accent: "#10B981",
    ink: "#0B1220",
    description: "أبيض ناصع وكحلي عالي التباين مع أزرق وأخضر EduBridge الرسمي",
  },
  {
    key: "edubridge-classic",
    name: "هوية EduBridge الكلاسيكية",
    primary: "#176B9A",
    accent: "#65A30D",
    ink: "#0F293A",
    description: "الأزرق البترولي والأخضر المعتمد في تطبيقات EduBridge الحالية",
  },
  {
    key: "obsidian-slate",
    name: "جرافيت تنفيذي محايد",
    primary: "#0F172A",
    accent: "#2563EB",
    ink: "#090E1A",
    description: "طابع تنفيذي محايد وعالي الوضوح للمجموعات التعليمية الكبرى",
  },
  {
    key: "indigo-saas",
    name: "نيلي سحابي حديث",
    primary: "#4338CA",
    accent: "#0D9488",
    ink: "#1E1B4B",
    description: "تباين عصري ناعم يبرز التقارير والمقترحات",
  },
  {
    key: "emerald-campus",
    name: "أخضر هادئ",
    primary: "#059669",
    accent: "#D97706",
    ink: "#0B2920",
    description: "هوية تربوية هادئة ومريحة للعين مع لمسات ذهبية للتنبيهات",
  },
  {
    key: "royal-burgundy",
    name: "عنابي دولي فاخر",
    primary: "#881337",
    accent: "#B45309",
    ink: "#2E0915",
    description: "طابع كلاسيكي فاخر للأكاديميات والمدارس الدولية الخاصة",
  },
];

export interface RoleDefinition {
  id: RoleId;
  label: string;
  shortLabel: string;
  scope: string;
  tokenAbility: AppTokenScope | "platform";
  defaultRoute: string;
}

export const ROLE_DEFINITIONS: RoleDefinition[] = [
  { id: "school_director", label: "مدير المدرسة والمجموعة", shortLabel: "مدير المدرسة", scope: "كافة الفروع", tokenAbility: "app:dashboard", defaultRoute: "/erp" },
  { id: "academic_admin", label: "وكيل الشؤون التعليمية", shortLabel: "الشؤون التعليمية", scope: "المناهج والجداول والدرجات ونظام نور", tokenAbility: "app:dashboard", defaultRoute: "/erp" },
  { id: "student_affairs", label: "وكيل شؤون الطلاب", shortLabel: "شؤون الطلاب", scope: "القبول والحضور واستدعاء أولياء الأمور", tokenAbility: "app:dashboard", defaultRoute: "/erp" },
  { id: "accountant", label: "المدير المالي والمحاسب", shortLabel: "المحاسب", scope: "المالية والفوترة الإلكترونية والسجل المالي", tokenAbility: "app:dashboard", defaultRoute: "/erp" },
  { id: "hr_store", label: "الموارد البشرية والمخازن", shortLabel: "الموارد والمخازن", scope: "الرواتب والتأمينات والمخازن والمكتبة", tokenAbility: "app:dashboard", defaultRoute: "/erp" },
  { id: "transport_supervisor", label: "مشرف النقل المدرسي", shortLabel: "مشرف النقل", scope: "الحافلات والمسارات", tokenAbility: "app:transport", defaultRoute: "/erp" },
  { id: "canteen_operator", label: "مسؤول المقصف", shortLabel: "المقصف", scope: "المحفظة والمبيعات", tokenAbility: "app:dashboard", defaultRoute: "/erp" },
  { id: "teacher", label: "المعلم", shortLabel: "المعلم", scope: "الشعب المسندة", tokenAbility: "app:teacher", defaultRoute: "/portal/teacher" },
  { id: "parent", label: "ولي الأمر", shortLabel: "ولي الأمر", scope: "بوابة الأسرة ونداء الانصراف", tokenAbility: "app:parent", defaultRoute: "/portal/family" },
  { id: "integration_client", label: "مسؤول ربط الأنظمة", shortLabel: "ربط الأنظمة", scope: "نور · صحتي · الفوترة الإلكترونية", tokenAbility: "api:integration", defaultRoute: "/erp/settings" },
  { id: "super_admin", label: "مدير المنصة", shortLabel: "مدير المنصة", scope: "إدارة المدارس المشتركة", tokenAbility: "platform", defaultRoute: "/platform" },
];

// ── 69 Granular RBAC Permission Keys across 8 domains ─────────
export interface PermissionKeyDef {
  key: string;
  label: string;
  group: string;
}

export const PERMISSION_CATALOG: PermissionKeyDef[] = [
  // 1. Dashboard & Analytics (6)
  { key: "dashboard.summary", label: "عرض مؤشرات لوحة القيادة التنفيذية", group: "القيادة والتقارير" },
  { key: "dashboard.branch_pnl", label: "عرض صافي ربحية الفروع", group: "القيادة والتقارير" },
  { key: "analytics.early_warning", label: "تنبيهات الغياب والنتائج والرسوم", group: "القيادة والتقارير" },
  { key: "reports.academic", label: "التقارير الدراسية وتحليل النتائج", group: "القيادة والتقارير" },
  { key: "reports.financial", label: "التقارير المالية وأعمار الذمم", group: "القيادة والتقارير" },
  { key: "reports.export_excel", label: "تصدير التقارير بصيغة Excel / PDF", group: "القيادة والتقارير" },
  // 2. Students, Admissions, Summons & Behavior (11)
  { key: "admissions.pipeline", label: "إدارة طلبات القبول والمقابلات", group: "الطلاب والقبول" },
  { key: "admissions.enroll", label: "اعتماد التسجيل النهائي وإنشاء الفاتورة", group: "الطلاب والقبول" },
  { key: "students.directory", label: "ملفات الطلاب والربط العائلي", group: "الطلاب والقبول" },
  { key: "students.noor_sync", label: "استيراد وتصدير قوالب نظام نور", group: "الطلاب والقبول" },
  { key: "students.pickup_lock", label: "تحديد الأشخاص المصرح لهم باستلام الطالب وفق قرارات الحضانة", group: "الطلاب والقبول" },
  { key: "students.parent_warning", label: "إرسال إشعار وتحذير مباشر لولي الأمر", group: "الطلاب والقبول" },
  { key: "operations.summons", label: "إصدار ومتابعة استدعاءات أولياء الأمور", group: "الطلاب والقبول" },
  { key: "behavior.notes", label: "اعتماد الملاحظات السلوكية", group: "الطلاب والقبول" },
  { key: "behavior.recommendations", label: "إرفاق الخطط العلاجية والفيديو التوجيهي", group: "الطلاب والقبول" },
  { key: "nursery.daily_report", label: "التقرير اليومي لرياض الأطفال", group: "الطلاب والقبول" },
  { key: "health.clinic", label: "الملف الصحي وزيارات العيادة والحساسية", group: "الطلاب والقبول" },
  // 3. Attendance, Gate, Timetable, Grades & LMS (11)
  { key: "attendance.students", label: "رصد وتعديل حضور الطلاب", group: "الشؤون التعليمية والحضور" },
  { key: "attendance.excuses_sehhaty", label: "مراجعة الأعذار الطبية عبر صحتي", group: "الشؤون التعليمية والحضور" },
  { key: "operations.leave_permits", label: "اعتماد أذونات الخروج المبكر", group: "الشؤون التعليمية والحضور" },
  { key: "operations.smart_pickup", label: "إدارة طلبات انصراف الطلاب", group: "الشؤون التعليمية والحضور" },
  { key: "schedule.timetable", label: "إعداد الجداول واكتشاف التعارض", group: "الشؤون التعليمية والحضور" },
  { key: "operations.substitutes", label: "إسناد حصص الانتظار للبدلاء", group: "الشؤون التعليمية والحضور" },
  { key: "grades.entry", label: "إدخال الدرجات وأعمال السنة", group: "الشؤون التعليمية والحضور" },
  { key: "grades.approve_publish", label: "اعتماد الدرجات ونشرها وإصدار الشهادات", group: "الشؤون التعليمية والحضور" },
  { key: "grades.appeals", label: "مراجعة التظلمات والاعتراضات على الدرجات", group: "الشؤون التعليمية والحضور" },
  { key: "grades.noor_export", label: "استيراد كشوف الدرجات من نظام نور وتصديرها إليه", group: "الشؤون التعليمية والحضور" },
  { key: "lms.assignments", label: "الواجبات والمحتوى والحصص عن بُعد", group: "الشؤون التعليمية والحضور" },
  // 4. Finance, ZATCA, Cheques & GL (11)
  { key: "finance.fee_structures", label: "إعداد هياكل الرسوم والأقساط", group: "المالية والمحاسبة" },
  { key: "finance.invoices", label: "إصدار وعرض فواتير الرسوم", group: "المالية والمحاسبة" },
  { key: "finance.payments", label: "التحصيل عبر سداد/مدى/تابي/تمارا/البنك", group: "المالية والمحاسبة" },
  { key: "finance.discounts", label: "اعتماد الخصومات وخصم الأخوة", group: "المالية والمحاسبة" },
  { key: "finance.credit_notes", label: "إصدار إشعارات تعديل الفواتير", group: "المالية والمحاسبة" },
  { key: "finance.zatca_einvoice", label: "إرسال الفواتير الإلكترونية للجهة الرسمية", group: "المالية والمحاسبة" },
  { key: "finance.cheques", label: "إدارة حافظة الشيكات (تحصيل/ارتداد)", group: "المالية والمحاسبة" },
  { key: "finance.wallets", label: "إدارة محفظة الطالب وشحن الرصيد", group: "المالية والمحاسبة" },
  { key: "accounting.gl_journals", label: "الأستاذ العام ودفتر القيود المزدوجة", group: "المالية والمحاسبة" },
  { key: "accounting.expenses", label: "المصروفات التشغيلية واعتمادها", group: "المالية والمحاسبة" },
  { key: "accounting.fiscal_close", label: "إقفال الفترات المالية ومراكز التكلفة", group: "المالية والمحاسبة" },
  // 5. Saudi HR, GOSI, WPS, EOSB & Performance (8)
  { key: "hr.employees", label: "ملفات الموظفين والعقود", group: "الموارد البشرية" },
  { key: "hr.attendance", label: "سجل دوام وبصمة الموظفين", group: "الموارد البشرية" },
  { key: "hr.payroll_payrun", label: "تشغيل مسير الرواتب وأجر الحصص", group: "الموارد البشرية" },
  { key: "hr.gosi_wps", label: "استقطاع التأمينات وتجهيز ملف تحويل الرواتب", group: "الموارد البشرية" },
  { key: "hr.leaves", label: "أرصدة واعتماد طلبات الإجازات", group: "الموارد البشرية" },
  { key: "hr.iqama_alerts", label: "متابعة انتهاء الإقامات والوثائق", group: "الموارد البشرية" },
  { key: "hr.eosb_calc", label: "حساب مكافأة نهاية الخدمة", group: "الموارد البشرية" },
  { key: "hr.performance", label: "تقييم أداء المعلمين والموظفين", group: "الموارد البشرية" },
  // 6. Store, Procurement, Maintenance, Library & Canteen (8)
  { key: "store.inventory", label: "جرد مستودع الكتب والزي وقطع الغيار", group: "المخازن والصيانة والمكتبة" },
  { key: "store.issue_student", label: "صرف الكتب والزي للطلاب وفوترتها", group: "المخازن والصيانة والمكتبة" },
  { key: "procurement.requests", label: "إنشاء طلبات الشراء", group: "المخازن والصيانة والمكتبة" },
  { key: "procurement.po_receive", label: "اعتماد أوامر الشراء وتسجيل الاستلام", group: "المخازن والصيانة والمكتبة" },
  { key: "maintenance.assets", label: "سجل الأصول الثابتة وتذاكر الصيانة", group: "المخازن والصيانة والمكتبة" },
  { key: "maintenance.costs_gl", label: "اعتماد تكاليف الصيانة وإضافتها للسجل المالي", group: "المخازن والصيانة والمكتبة" },
  { key: "library.catalog_loans", label: "فهرسة المكتبة والاستعارة والإرجاع", group: "المخازن والصيانة والمكتبة" },
  { key: "canteen.pos_sale", label: "تشغيل نقطة بيع المقصف بالمحفظة", group: "المخازن والصيانة والمكتبة" },
  // 7. Transport & Communication (6)
  { key: "transport.routes", label: "إدارة خطوط الحافلات وأحياء الرياض", group: "النقل والتواصل" },
  { key: "transport.assignments", label: "تسكين الطلاب على الحافلات", group: "النقل والتواصل" },
  { key: "transport.driver_app", label: "تشغيل رحلات وتتبّع تطبيق النقل", group: "النقل والتواصل" },
  { key: "transport.costs", label: "متابعة تكلفة وقود وصيانة الحافلات", group: "النقل والتواصل" },
  { key: "comms.broadcasts", label: "التعاميم وقوالب واتساب والإشعارات", group: "النقل والتواصل" },
  { key: "comms.support_tickets", label: "تذاكر الدعم والمحادثات المدرسية", group: "النقل والتواصل" },
  // 8. Settings, Configurator, RBAC, Sessions & AI (8)
  { key: "settings.branding", label: "تغيير ألوان الواجهة والخط والعملة", group: "إعدادات المدرسة" },
  { key: "settings.configurator_canvas", label: "تعديل مخطط الفصول والحافلات", group: "إعدادات المدرسة" },
  { key: "settings.rbac_matrix", label: "تعديل صلاحيات الأدوار", group: "إعدادات المدرسة" },
  { key: "settings.device_sessions", label: "عرض الأجهزة المسجلة وإخراجها من الحساب", group: "إعدادات المدرسة" },
  { key: "settings.family_toggles", label: "تحديد ما يظهر في بوابة ولي الأمر", group: "إعدادات المدرسة" },
  { key: "settings.integrations", label: "إعداد الربط مع نور وصحتي والفوترة الإلكترونية", group: "إعدادات المدرسة" },
  { key: "ai.assistant_chat", label: "استخدام مساعد النظام للاستفسارات", group: "إعدادات المدرسة" },
  { key: "ai.approvals_governance", label: "مراجعة الاقتراحات قبل تطبيقها", group: "إعدادات المدرسة" },
];

export type RolePermissionsMatrix = Record<RoleId, Record<string, PermissionAccessLevel>>;

function buildInitialPermissionsMatrix(): RolePermissionsMatrix {
  const keys = PERMISSION_CATALOG.map((p) => p.key);
  const makeRole = (
    resolver: (key: string) => PermissionAccessLevel
  ): Record<string, PermissionAccessLevel> => {
    const map: Record<string, PermissionAccessLevel> = {};
    for (const k of keys) map[k] = resolver(k);
    return map;
  };

  return {
    school_director: makeRole(() => "manage"),
    super_admin: makeRole(() => "manage"),
    academic_admin: makeRole((k) => {
      if (k.startsWith("grades.") || k.startsWith("schedule.") || k.startsWith("lms.") || k === "operations.substitutes" || k === "students.noor_sync") return "manage";
      if (k.startsWith("students.") || k.startsWith("attendance.") || k.startsWith("reports.academic") || k === "dashboard.summary" || k === "ai.assistant_chat") return "view";
      return "none";
    }),
    student_affairs: makeRole((k) => {
      if (k.startsWith("admissions.") || k.startsWith("students.") || k.startsWith("behavior.") || k.startsWith("nursery.") || k.startsWith("health.") || k.startsWith("attendance.") || k.startsWith("operations.") || k.startsWith("comms.")) return "manage";
      if (k === "dashboard.summary" || k === "analytics.early_warning" || k === "ai.assistant_chat") return "view";
      return "none";
    }),
    accountant: makeRole((k) => {
      if (k.startsWith("finance.") || k.startsWith("accounting.") || k === "reports.financial" || k === "reports.export_excel" || k === "dashboard.branch_pnl" || k === "ai.approvals_governance") return "manage";
      if (k === "dashboard.summary" || k === "students.directory" || k === "procurement.po_receive" || k === "hr.payroll_payrun" || k === "hr.gosi_wps" || k === "ai.assistant_chat") return "view";
      return "none";
    }),
    hr_store: makeRole((k) => {
      if (k.startsWith("hr.") || k.startsWith("store.") || k.startsWith("procurement.") || k.startsWith("maintenance.") || k.startsWith("library.")) return "manage";
      if (k === "dashboard.summary" || k === "ai.assistant_chat") return "view";
      return "none";
    }),
    transport_supervisor: makeRole((k) => {
      if (k.startsWith("transport.") || k === "operations.smart_pickup") return "manage";
      if (k === "dashboard.summary" || k === "students.directory" || k === "settings.configurator_canvas" || k === "comms.broadcasts") return "view";
      return "none";
    }),
    canteen_operator: makeRole((k) => {
      if (k === "canteen.pos_sale") return "manage";
      if (k === "dashboard.summary" || k === "finance.wallets" || k === "health.clinic" || k === "store.inventory") return "view";
      return "none";
    }),
    teacher: makeRole((k) => {
      if (k === "attendance.students" || k === "grades.entry" || k === "lms.assignments" || k === "behavior.notes" || k === "nursery.daily_report") return "manage";
      if (k === "schedule.timetable" || k === "students.directory" || k === "ai.assistant_chat") return "view";
      return "none";
    }),
    parent: makeRole((k) => {
      if (k === "operations.smart_pickup" || k === "attendance.excuses_sehhaty" || k === "finance.payments") return "manage";
      if (k === "attendance.students" || k === "grades.entry" || k === "finance.invoices" || k === "behavior.notes" || k === "nursery.daily_report") return "view";
      return "none";
    }),
    integration_client: makeRole((k) => {
      if (k === "students.noor_sync" || k === "grades.noor_export" || k === "attendance.excuses_sehhaty" || k === "finance.zatca_einvoice" || k === "finance.payments" || k === "settings.integrations") return "manage";
      return "none";
    }),
  };
}

// ── Domain Entities ──────────────────────────────────────────

export interface BranchItem {
  id: string;
  name: string;
  city: string;
  curriculum: string;
  studentsCount: number;
  revenueSar: number;
  expensesSar: number;
  collectionRate: number;
}

export interface StudentRecord {
  id: string;
  studentCode: string;
  nameAr: string;
  officialNameEn: string;
  nationalId: string;
  noorStudentId: string;
  branchId: string;
  branchName: string;
  stage: (typeof SAUDI_STAGES)[number];
  section: string;
  neighborhood: string;
  householdCode: string;
  siblingDiscountPct: number;
  riskLevel: "low" | "medium" | "high";
  guardians: Array<{
    name: string;
    relation: string;
    phone: string;
    canPay: boolean;
    canPickup: boolean;
    isPickupBlocked?: boolean;
    blockReason?: string;
  }>;
  attendanceRate: number;
  todayStatus: "حاضر" | "غائب بعذر" | "غائب بدون عذر" | "متأخر";
  academicAvg: number;
  balanceDueSar: number;
  walletBalanceSar: number;
  busRouteName?: string;
  allergyAlert?: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNo: string;
  taxInvoiceNo: string;
  studentId: string;
  studentName: string;
  branchId: string;
  title: string;
  subtotalSar: number;
  vatRatePct: number;
  vatAmountSar: number;
  totalSar: number;
  paidSar: number;
  status: "مدفوعة" | "سداد جزئي" | "مستحقة" | "ملغاة بإشعار دائن";
  dueDate: string;
  paymentMethod: PaymentMethodName;
  eInvoiceProvider: "ZATCA";
  eInvoiceStatus: "معتمدة (ZATCA)" | "بانتظار الإرسال" | "إشعار دائن";
  zatcaUuid: string;
  zatcaQrPayload: string;
  isLocked: boolean;
  creditNoteRef?: string;
  creditNoteReason?: string;
}

export interface ChequeRecord {
  id: string;
  chequeNo: string;
  bankName: string;
  drawerName: string;
  studentName: string;
  invoiceNo: string;
  amountSar: number;
  dueDate: string;
  status: "في الحافظة" | "مودع للتحصيل" | "محصّل" | "مرتد";
}

export interface ExpenseOrMaintenanceRecord {
  id: string;
  kind: "مصروف تشغيلي" | "صيانة أصل وحافلة" | "صرف مخزن" | "فاتورة مورد (مشتريات)";
  title: string;
  branchName: string;
  costCenter: string;
  sparePartsSar: number;
  laborOrBillSar: number;
  totalSar: number;
  date: string;
  status: "مرحّل للأستاذ العام" | "بانتظار الاعتماد";
}

export interface JournalEntryRecord {
  id: string;
  entryNo: string;
  date: string;
  sourceModule:
    | "الرسوم"
    | "الشيكات"
    | "إشعار دائن"
    | "المشتريات"
    | "المصروفات"
    | "الصيانة"
    | "المخزن"
    | "الرواتب";
  description: string;
  debitAccount: string;
  creditAccount: string;
  amountSar: number;
}

export interface AiApprovalRecord {
  id: string;
  agentName: string;
  department: string;
  requestedBy: string;
  actionSummary: string;
  affectedRecords: string;
  channel: "واتساب" | "إشعار التطبيق" | "قيد محاسبي" | "تقرير";
  createdAt: string;
  status: "بانتظار الموافقة" | "تم التنفيذ" | "مرفوض";
}

export interface FamilyPortalToggles {
  portalEnabled: boolean;
  showAttendance: boolean;
  showPublishedGrades: boolean;
  showFeesAndInvoices: boolean;
  showBehaviorNotes: boolean;
  showNurseryDailyReport: boolean;
  allowExcuseSubmission: boolean;
}

export interface TenantSaasItem {
  id: string;
  name: string;
  subdomain: string;
  country: string;
  currency: CurrencyCode;
  plan: "التأسيس" | "المتكاملة" | "المجموعات";
  branches: number;
  students: number;
  status: "نشط" | "تجريبي" | "فترة سماح";
  aiUsagePct: number;
  whatsappSent: number;
  defaultTheme: ThemeChoice;
}

export interface ApplicantRecord {
  id: string;
  applicantName: string;
  guardianName: string;
  guardianPhone: string;
  branchId: string;
  targetStage: (typeof SAUDI_STAGES)[number];
  targetSection: string;
  pipelineStage: "استفسار" | "مقابلة واختبار" | "مقبول" | "مسجل نهائيًا";
  initialFeeSar: number;
  appliedAt: string;
}

export interface MedicalExcuseRecord {
  id: string;
  studentId: string;
  studentName: string;
  section: string;
  date: string;
  reason: string;
  sehhatyVerified: boolean;
  sehhatyRefNo?: string;
  sehhatyStatus: "موثق عبر صحتي" | "بانتظار التحقق" | "مرفق يدوي";
  status: "بانتظار المراجعة" | "مقبول" | "مرفوض";
}

export interface LeavePermitRecord {
  id: string;
  studentId: string;
  studentName: string;
  requesterName: string;
  gateCode: string;
  reason: string;
  status: "بانتظار البوابة" | "تم الخروج" | "ممنوع (حظر استلام)";
}

export interface ParentSummonsRecord {
  id: string;
  studentId: string;
  studentName: string;
  section: string;
  parentName: string;
  parentPhone: string;
  reason: string;
  meetingDate: string;
  meetingTime: string;
  supervisorName: string;
  status: "مجدول" | "تمت المقابلة" | "ملغي";
}

export interface BehaviorRecommendationRecord {
  id: string;
  studentId: string;
  studentName: string;
  section: string;
  severity: "منخفض" | "متوسط" | "عالي";
  noteTitle: string;
  planTitle: string;
  planDescription: string;
  videoUrl?: string;
  teacherName: string;
  status: "مفتوحة" | "قيد المعالجة" | "محلولة";
  createdAt: string;
}

export interface PickupCallRecord {
  id: string;
  studentId: string;
  studentName: string;
  section: string;
  guardianName: string;
  guardianRelation: string;
  gateName: string;
  vehicleInfo: string;
  requestedAt: string;
  status: "في الطابور" | "جاري النداء" | "تم التسليم" | "ممنوع (حظر قضائي)";
  blockedReason?: string;
}

export interface AssessmentControlRecord {
  id: string;
  title: string;
  subject: string;
  section: string;
  teacherName: string;
  weightsOk: boolean;
  missingGradesCount: number;
  noorSynced: boolean;
  status: "مسودة" | "بانتظار الاعتماد" | "معتمد" | "منشور" | "مقفول";
}

export interface StoreItemRecord {
  id: string;
  sku: string;
  name: string;
  category: "كتب دراسية" | "زي مدرسي" | "قطع غيار وصيانة";
  stockQty: number;
  unitPriceSar: number;
  costSar: number;
}

export interface PurchaseOrderRecord {
  id: string;
  poNo: string;
  vendorName: string;
  branchName: string;
  costCenter: string;
  itemId: string;
  itemName: string;
  qty: number;
  unitCostSar: number;
  totalSar: number;
  status: "طلب شراء" | "أمر شراء (PO)" | "تم الاستلام";
  requestedAt: string;
  receivedAt?: string;
  vendorInvoiceNo?: string;
}

export interface LibraryBookRecord {
  id: string;
  isbn: string;
  barcode: string;
  title: string;
  author: string;
  category: string;
  shelfCode: string;
  totalCopies: number;
  availableCopies: number;
}

export interface LibraryLoanRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookBarcode: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string;
  status: "معار" | "متأخر" | "تم الإرجاع";
}

export interface StaffMemberRecord {
  id: string;
  name: string;
  roleTitle: string;
  branchName: string;
  nationality: "سعودي" | "غير سعودي";
  idOrIqamaNo: string;
  idExpiryDate: string;
  contractExpiryDate: string;
  hireDate: string;
  iban: string;
  payMode: "راتب ثابت" | "راتب + أجر حصص";
  baseSalarySar: number;
  housingAllowanceSar: number;
  transportAllowanceSar: number;
  extraSessions: number;
  sessionRateSar: number;
  gosiEmployeeRatePct: number;
  gosiEmployerRatePct: number;
  leaveBalanceDays: number;
  hrAttendanceToday: "حاضر · 07:15 ص" | "إجازة معتمدة" | "ميداني · حافلة";
  payRunStatus: "جاهز للصرف" | "تم الصرف والترحيل";
}

export interface LeaveRequestRecord {
  id: string;
  staffId: string;
  staffName: string;
  leaveType: "سنوية" | "مرضية" | "اضطرارية";
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "بانتظار الاعتماد" | "معتمد" | "مرفوض";
}

export interface PerformanceReviewRecord {
  id: string;
  staffId: string;
  staffName: string;
  roleTitle: string;
  periodLabel: string;
  scorePct: number;
  rating: "ممتاز" | "جيد جدًا" | "يحتاج تطوير";
  reviewerName: string;
  notes: string;
  reviewedAt: string;
}

export interface EosbCalculationResult {
  staffId: string;
  staffName: string;
  serviceYears: number;
  monthlyWageSar: number;
  reason: "resignation" | "termination";
  entitlementFactor: number;
  fullAwardSar: number;
  finalAwardSar: number;
  legalNote: string;
}

export interface WpsExportRow {
  employeeId: string;
  employeeName: string;
  idOrIqamaNo: string;
  iban: string;
  basicSalarySar: number;
  housingAllowanceSar: number;
  otherEarningsSar: number;
  gosiDeductionSar: number;
  netSalarySar: number;
}

export interface DeviceSessionRecord {
  id: string;
  userName: string;
  roleLabel: string;
  appScope: AppTokenScope;
  deviceName: string;
  ipAddress: string;
  lastUsedAt: string;
  isCurrent?: boolean;
  status: "نشطة" | "تم الإبطال";
}

export interface ConfiguratorCanvasNode {
  id: string;
  type: "section" | "bus";
  x: number;
  y: number;
  label: string;
  sublabel: string;
  color: string;
  stage?: (typeof SAUDI_STAGES)[number];
  neighborhood?: string;
  roomNumber?: string;
  assignedTeachers: string[];
  studentsCount: number;
  driverName?: string;
  plateNumber?: string;
}

export interface ConfiguratorCanvasConnection {
  id: string;
  fromId: string;
  toId: string;
  color: string;
}

export interface ConfiguratorCanvasState {
  nodes: ConfiguratorCanvasNode[];
  connections: ConfiguratorCanvasConnection[];
}

export interface MonthlyFinancePoint {
  month: string;
  revenueSar: number;
  expensesSar: number;
}

export const MONTHLY_FINANCE_SERIES: MonthlyFinancePoint[] = [
  { month: "يوليو", revenueSar: 245000, expensesSar: 148000 },
  { month: "أغسطس", revenueSar: 465000, expensesSar: 215000 },
  { month: "سبتمبر", revenueSar: 682000, expensesSar: 294000 },
  { month: "أكتوبر", revenueSar: 412000, expensesSar: 256000 },
  { month: "نوفمبر", revenueSar: 368000, expensesSar: 242000 },
  { month: "ديسمبر", revenueSar: 495000, expensesSar: 268000 },
];

export const STAGE_ATTENDANCE_STATS = [
  { stage: "رياض الأطفال", presentPct: 97.4, absentCount: 4 },
  { stage: "الابتدائي", presentPct: 96.2, absentCount: 15 },
  { stage: "المتوسط", presentPct: 94.9, absentCount: 14 },
  { stage: "الثانوي", presentPct: 93.8, absentCount: 11 },
  { stage: "القسم الدولي", presentPct: 95.1, absentCount: 9 },
];

export interface ErpDemoState {
  schoolDisplayName: string;
  schoolTagline: string;
  timezone: string;
  branches: BranchItem[];
  students: StudentRecord[];
  applicants: ApplicantRecord[];
  medicalExcuses: MedicalExcuseRecord[];
  leavePermits: LeavePermitRecord[];
  parentSummons: ParentSummonsRecord[];
  behaviorRecommendations: BehaviorRecommendationRecord[];
  pickupCalls: PickupCallRecord[];
  assessments: AssessmentControlRecord[];
  storeItems: StoreItemRecord[];
  purchaseOrders: PurchaseOrderRecord[];
  libraryBooks: LibraryBookRecord[];
  libraryLoans: LibraryLoanRecord[];
  staff: StaffMemberRecord[];
  leaveRequests: LeaveRequestRecord[];
  performanceReviews: PerformanceReviewRecord[];
  invoices: InvoiceRecord[];
  cheques: ChequeRecord[];
  expenses: ExpenseOrMaintenanceRecord[];
  journals: JournalEntryRecord[];
  aiApprovals: AiApprovalRecord[];
  familyToggles: FamilyPortalToggles;
  deviceSessions: DeviceSessionRecord[];
  rolePermissionsMatrix: RolePermissionsMatrix;
  configuratorCanvas: ConfiguratorCanvasState;
  tenants: TenantSaasItem[];
}

export const INITIAL_ERP_STATE: ErpDemoState = {
  schoolDisplayName: "مدارس أفق الرياض الأهلية",
  schoolTagline: "فرع حي الياسمين · فرع حي النرجس — الرياض",
  timezone: DEFAULT_TIMEZONE,
  branches: [
    {
      id: "br-yasmin",
      name: "فرع حي الياسمين — الرياض",
      city: "الرياض",
      curriculum: "وطني + القسم الدولي (IGCSE)",
      studentsCount: 860,
      revenueSar: 1745000,
      expensesSar: 985000,
      collectionRate: 91.2,
    },
    {
      id: "br-narjis",
      name: "فرع حي النرجس — الرياض",
      city: "الرياض",
      curriculum: "وطني + رياض أطفال",
      studentsCount: 485,
      revenueSar: 922000,
      expensesSar: 538000,
      collectionRate: 87.6,
    },
  ],
  students: [
    {
      id: "stu-1",
      studentCode: "EB-2026-0142",
      nameAr: "فيصل عبد الله القحطاني",
      officialNameEn: "Faisal Abdullah Al-Qahtani",
      nationalId: "1109482716",
      noorStudentId: "NOOR-4410829",
      branchId: "br-yasmin",
      branchName: "فرع حي الياسمين",
      stage: "المتوسط",
      section: "الثاني المتوسط / أ",
      neighborhood: "حي الياسمين",
      householdCode: "HH-402",
      siblingDiscountPct: 0,
      riskLevel: "low",
      guardians: [
        { name: "أ. عبد الله القحطاني", relation: "الأب", phone: "0504819201", canPay: true, canPickup: true },
        { name: "أ. نورة السبيعي", relation: "الأم", phone: "0552910443", canPay: true, canPickup: true },
      ],
      attendanceRate: 96.8,
      todayStatus: "حاضر",
      academicAvg: 93.4,
      balanceDueSar: 4200,
      walletBalanceSar: 185,
      busRouteName: "مسار حي الياسمين — الملقا (حافلة 4)",
    },
    {
      id: "stu-2",
      studentCode: "EB-2026-0143",
      nameAr: "لمى عبد الله القحطاني",
      officialNameEn: "Lama Abdullah Al-Qahtani",
      nationalId: "1128491032",
      noorStudentId: "NOOR-4410830",
      branchId: "br-yasmin",
      branchName: "فرع حي الياسمين",
      stage: "الابتدائي",
      section: "الصف الخامس الابتدائي / ب",
      neighborhood: "حي الياسمين",
      householdCode: "HH-402",
      siblingDiscountPct: 10,
      riskLevel: "low",
      guardians: [
        { name: "أ. عبد الله القحطاني", relation: "الأب", phone: "0504819201", canPay: true, canPickup: true },
      ],
      attendanceRate: 98.4,
      todayStatus: "حاضر",
      academicAvg: 95.8,
      balanceDueSar: 0,
      walletBalanceSar: 140,
      busRouteName: "مسار حي الياسمين — الملقا (حافلة 4)",
      allergyAlert: "حساسية مكسرات وفول سوداني",
    },
    {
      id: "stu-3",
      studentCode: "EB-2026-0289",
      nameAr: "راكان طارق الدوسري",
      officialNameEn: "Rakan Tarek Al-Dosari",
      nationalId: "1098412205",
      noorStudentId: "NOOR-4411022",
      branchId: "br-yasmin",
      branchName: "فرع حي الياسمين",
      stage: "القسم الدولي",
      section: "Grade 9 - A",
      neighborhood: "حي العليا",
      householdCode: "HH-618",
      siblingDiscountPct: 0,
      riskLevel: "high",
      guardians: [
        { name: "أ. سارة العتيبي", relation: "الأم (الوصية)", phone: "0548821904", canPay: true, canPickup: true },
        {
          name: "طارق الدوسري",
          relation: "الأب",
          phone: "0561194022",
          canPay: false,
          canPickup: false,
          isPickupBlocked: true,
          blockReason: "قرار حضانة موثق — الاستلام للأم فقط",
        },
      ],
      attendanceRate: 83.4,
      todayStatus: "غائب بدون عذر",
      academicAvg: 78.5,
      balanceDueSar: 9600,
      walletBalanceSar: 45,
      busRouteName: "مسار حي العليا — السليمانية (حافلة 2)",
    },
    {
      id: "stu-4",
      studentCode: "EB-2026-0411",
      nameAr: "تالا فهد الشهري",
      officialNameEn: "Tala Fahad Al-Shehri",
      nationalId: "1145029811",
      noorStudentId: "NOOR-4412194",
      branchId: "br-narjis",
      branchName: "فرع حي النرجس",
      stage: "رياض الأطفال",
      section: "تمهيدي — الزهور",
      neighborhood: "حي النرجس",
      householdCode: "HH-790",
      siblingDiscountPct: 15,
      riskLevel: "low",
      guardians: [
        { name: "م. فهد الشهري", relation: "الأب", phone: "0537740198", canPay: true, canPickup: true },
      ],
      attendanceRate: 95.2,
      todayStatus: "غائب بعذر",
      academicAvg: 97.0,
      balanceDueSar: 2800,
      walletBalanceSar: 90,
      busRouteName: "مسار حي النرجس — النزهة (حافلة 7)",
    },
  ],
  applicants: [
    {
      id: "app-1",
      applicantName: "سعود وليد الغامدي",
      guardianName: "م. وليد الغامدي",
      guardianPhone: "0509184420",
      branchId: "br-yasmin",
      targetStage: "الابتدائي",
      targetSection: "الصف الرابع الابتدائي / أ",
      pipelineStage: "مقبول",
      initialFeeSar: 4500,
      appliedAt: "2026-12-09",
    },
    {
      id: "app-2",
      applicantName: "يارا خالد الحربي",
      guardianName: "د. خالد الحربي",
      guardianPhone: "0553201894",
      branchId: "br-narjis",
      targetStage: "رياض الأطفال",
      targetSection: "روضة — النجوم",
      pipelineStage: "مقابلة واختبار",
      initialFeeSar: 3600,
      appliedAt: "2026-12-10",
    },
  ],
  medicalExcuses: [
    {
      id: "exc-1",
      studentId: "stu-3",
      studentName: "راكان طارق الدوسري",
      section: "Grade 9 - A",
      date: "2026-12-12",
      reason: "إجازة مرضية ليوم واحد — رمز تقرير منصة صحتي مرفق",
      sehhatyVerified: true,
      sehhatyRefNo: "PSL-2026-984120",
      sehhatyStatus: "موثق عبر صحتي",
      status: "بانتظار المراجعة",
    },
    {
      id: "exc-2",
      studentId: "stu-4",
      studentName: "تالا فهد الشهري",
      section: "تمهيدي — الزهور",
      date: "2026-12-12",
      reason: "مراجعة عيادة أطفال موثقة عبر تطبيق صحتي",
      sehhatyVerified: true,
      sehhatyRefNo: "PSL-2026-983904",
      sehhatyStatus: "موثق عبر صحتي",
      status: "مقبول",
    },
  ],
  leavePermits: [
    {
      id: "prm-1",
      studentId: "stu-1",
      studentName: "فيصل عبد الله القحطاني",
      requesterName: "أ. عبد الله القحطاني (الأب)",
      gateCode: "GT-8421",
      reason: "موعد طبي مبكر الساعة 12:15 ظهرًا",
      status: "بانتظار البوابة",
    },
    {
      id: "prm-2",
      studentId: "stu-3",
      studentName: "راكان طارق الدوسري",
      requesterName: "طارق الدوسري (محظور استلام)",
      gateCode: "BLOCKED",
      reason: "طلب استلام مرفوض تلقائيًا بسبب قرار الحضانة المسجل",
      status: "ممنوع (حظر استلام)",
    },
  ],
  parentSummons: [
    {
      id: "sum-1",
      studentId: "stu-3",
      studentName: "راكان طارق الدوسري",
      section: "Grade 9 - A",
      parentName: "أ. سارة العتيبي",
      parentPhone: "0548821904",
      reason: "تكرار الغياب بدون عذر وتراجع الأداء في اختبار الفيزياء",
      meetingDate: "2026-12-15",
      meetingTime: "10:00 صباحًا",
      supervisorName: "أ. بندر الشمري (وكيل شؤون الطلبة)",
      status: "مجدول",
    },
  ],
  behaviorRecommendations: [
    {
      id: "brec-1",
      studentId: "stu-3",
      studentName: "راكان طارق الدوسري",
      section: "Grade 9 - A",
      severity: "متوسط",
      noteTitle: "تكرار التأخر عن الطابور الصباحي",
      planTitle: "خطة تعزيز الانضباط الصباحي + فيديو توجيهي",
      planDescription: "متابعة منزلية لجدول النوم والمواظبة اليومية مع جلسة إرشادية أسبوعية.",
      videoUrl: "https://edubridge.sa/guidance/morning-discipline",
      teacherName: "أ. سلمان الزهراني",
      status: "قيد المعالجة",
      createdAt: "2026-12-10",
    },
    {
      id: "brec-2",
      studentId: "stu-1",
      studentName: "فيصل عبد الله القحطاني",
      section: "الثاني المتوسط / أ",
      severity: "منخفض",
      noteTitle: "تميّز ومبادرة في نادي الروبوت والبرمجة",
      planTitle: "شهادة شكر وترشيح لأولمبياد إبداع",
      planDescription: "مشاركة متميزة وقيادة فريق المرحلة المتوسطة بنجاح.",
      teacherName: "أ. عبد الرحمن المالكي",
      status: "محلولة",
      createdAt: "2026-12-11",
    },
  ],
  pickupCalls: [
    {
      id: "pk-1",
      studentId: "stu-1",
      studentName: "فيصل عبد الله القحطاني",
      section: "الثاني المتوسط / أ",
      guardianName: "أ. عبد الله القحطاني",
      guardianRelation: "الأب",
      gateName: "البوابة الرئيسية (1) — الياسمين",
      vehicleInfo: "لكزس أبيض · أ ب د 4821",
      requestedAt: "01:18 م",
      status: "في الطابور",
    },
    {
      id: "pk-2",
      studentId: "stu-2",
      studentName: "لمى عبد الله القحطاني",
      section: "الصف الخامس الابتدائي / ب",
      guardianName: "أ. عبد الله القحطاني",
      guardianRelation: "الأب",
      gateName: "البوابة الرئيسية (1) — الياسمين",
      vehicleInfo: "لكزس أبيض · أ ب د 4821",
      requestedAt: "01:18 م",
      status: "جاري النداء",
    },
  ],
  assessments: [
    {
      id: "asm-1",
      title: "اختبار منتصف الفصل الأول",
      subject: "الرياضيات",
      section: "الثاني المتوسط / أ",
      teacherName: "أ. عبد الرحمن المالكي",
      weightsOk: true,
      missingGradesCount: 0,
      noorSynced: true,
      status: "بانتظار الاعتماد",
    },
    {
      id: "asm-2",
      title: "أعمال السنة والتجارب العملية",
      subject: "Physics (IGCSE)",
      section: "Grade 9 - A",
      teacherName: "أ. ريم العسيري",
      weightsOk: true,
      missingGradesCount: 2,
      noorSynced: false,
      status: "مسودة",
    },
    {
      id: "asm-3",
      title: "تقييم مهارات لغتي الخالدة",
      subject: "لغتي",
      section: "الصف الخامس الابتدائي / ب",
      teacherName: "أ. منيرة التميمي",
      weightsOk: true,
      missingGradesCount: 0,
      noorSynced: true,
      status: "منشور",
    },
  ],
  storeItems: [
    {
      id: "itm-1",
      sku: "BK-M2-2026",
      name: "حزمة كتب الصف الثاني المتوسط (إثرائي ودولي)",
      category: "كتب دراسية",
      stockQty: 42,
      unitPriceSar: 480,
      costSar: 310,
    },
    {
      id: "itm-2",
      sku: "UNF-WIN-M",
      name: "طقم الزي المدرسي الشتوي المعتمد",
      category: "زي مدرسي",
      stockQty: 24,
      unitPriceSar: 340,
      costSar: 215,
    },
    {
      id: "itm-3",
      sku: "SP-BUS-04",
      name: "طقم فلاتر وزيوت صيانة الحافلات",
      category: "قطع غيار وصيانة",
      stockQty: 11,
      unitPriceSar: 0,
      costSar: 290,
    },
  ],
  purchaseOrders: [
    {
      id: "po-1",
      poNo: "PO-2026-0118",
      vendorName: "شركة المعرفة للتوريدات التعليمية — الرياض",
      branchName: "فرع حي الياسمين",
      costCenter: "مستودع الكتب والزي",
      itemId: "itm-1",
      itemName: "حزمة كتب الصف الثاني المتوسط (إثرائي ودولي)",
      qty: 20,
      unitCostSar: 310,
      totalSar: 6200,
      status: "أمر شراء (PO)",
      requestedAt: "2026-12-10",
    },
    {
      id: "po-2",
      poNo: "PO-2026-0114",
      vendorName: "مصنع النسيج الوطني للزي المدرسي",
      branchName: "فرع حي النرجس",
      costCenter: "مستودع الكتب والزي",
      itemId: "itm-2",
      itemName: "طقم الزي المدرسي الشتوي المعتمد",
      qty: 15,
      unitCostSar: 215,
      totalSar: 3225,
      status: "تم الاستلام",
      requestedAt: "2026-12-04",
      receivedAt: "2026-12-08",
      vendorInvoiceNo: "VINV-8841",
    },
  ],
  libraryBooks: [
    {
      id: "lib-1",
      isbn: "978-603-04-1120-8",
      barcode: "LIB-00142",
      title: "موسوعة العلوم المبسطة للناشئة",
      author: "د. صالح العليان",
      category: "علوم وتقنية",
      shelfCode: "A-12",
      totalCopies: 6,
      availableCopies: 5,
    },
    {
      id: "lib-2",
      isbn: "978-603-04-2984-5",
      barcode: "LIB-00219",
      title: "مهارات التفكير الرياضي والإبداعي",
      author: "أ. ناصر الحارثي",
      category: "رياضيات ومنطق",
      shelfCode: "B-04",
      totalCopies: 4,
      availableCopies: 3,
    },
    {
      id: "lib-3",
      isbn: "978-1-108-74631-1",
      barcode: "LIB-00308",
      title: "Cambridge IGCSE Physics Coursebook",
      author: "David Sang",
      category: "القسم الدولي",
      shelfCode: "INT-07",
      totalCopies: 5,
      availableCopies: 5,
    },
  ],
  libraryLoans: [
    {
      id: "loan-1",
      bookId: "lib-1",
      bookTitle: "موسوعة العلوم المبسطة للناشئة",
      bookBarcode: "LIB-00142",
      studentId: "stu-1",
      studentName: "فيصل عبد الله القحطاني",
      studentCode: "EB-2026-0142",
      borrowedAt: "2026-12-05",
      dueDate: "2026-12-19",
      status: "معار",
    },
    {
      id: "loan-2",
      bookId: "lib-2",
      bookTitle: "مهارات التفكير الرياضي والإبداعي",
      bookBarcode: "LIB-00219",
      studentId: "stu-3",
      studentName: "راكان طارق الدوسري",
      studentCode: "EB-2026-0289",
      borrowedAt: "2026-11-24",
      dueDate: "2026-12-08",
      status: "متأخر",
    },
  ],
  staff: [
    {
      id: "stf-1",
      name: "أ. عبد الرحمن المالكي",
      roleTitle: "معلم رياضيات أول",
      branchName: "فرع حي الياسمين",
      nationality: "سعودي",
      idOrIqamaNo: "1065418820",
      idExpiryDate: "2029-05-14",
      contractExpiryDate: "2027-08-31",
      hireDate: "2021-08-25",
      iban: "SA4480000412608010167519",
      payMode: "راتب + أجر حصص",
      baseSalarySar: 8500,
      housingAllowanceSar: 2125,
      transportAllowanceSar: 800,
      extraSessions: 12,
      sessionRateSar: 95,
      gosiEmployeeRatePct: 9.75,
      gosiEmployerRatePct: 11.75,
      leaveBalanceDays: 24,
      hrAttendanceToday: "حاضر · 07:15 ص",
      payRunStatus: "جاهز للصرف",
    },
    {
      id: "stf-2",
      name: "أ. ريم العسيري",
      roleTitle: "معلمة فيزياء — القسم الدولي",
      branchName: "فرع حي الياسمين",
      nationality: "غير سعودي",
      idOrIqamaNo: "2491820415",
      idExpiryDate: "2027-01-05",
      contractExpiryDate: "2027-06-30",
      hireDate: "2023-09-01",
      iban: "SA1510000021400009184201",
      payMode: "راتب ثابت",
      baseSalarySar: 9200,
      housingAllowanceSar: 2300,
      transportAllowanceSar: 750,
      extraSessions: 0,
      sessionRateSar: 0,
      gosiEmployeeRatePct: 0,
      gosiEmployerRatePct: 2,
      leaveBalanceDays: 19,
      hrAttendanceToday: "حاضر · 07:15 ص",
      payRunStatus: "جاهز للصرف",
    },
    {
      id: "stf-3",
      name: "خالد فهد العنزي",
      roleTitle: "سائق حافلة مدرسية (حافلة 4)",
      branchName: "فرع حي النرجس",
      nationality: "سعودي",
      idOrIqamaNo: "1082941103",
      idExpiryDate: "2028-11-20",
      contractExpiryDate: "2027-02-15",
      hireDate: "2020-01-10",
      iban: "SA8920000001948201140029",
      payMode: "راتب ثابت",
      baseSalarySar: 4800,
      housingAllowanceSar: 1200,
      transportAllowanceSar: 400,
      extraSessions: 0,
      sessionRateSar: 0,
      gosiEmployeeRatePct: 9.75,
      gosiEmployerRatePct: 11.75,
      leaveBalanceDays: 14,
      hrAttendanceToday: "ميداني · حافلة",
      payRunStatus: "تم الصرف والترحيل",
    },
  ],
  leaveRequests: [
    {
      id: "lv-1",
      staffId: "stf-2",
      staffName: "أ. ريم العسيري",
      leaveType: "اضطرارية",
      startDate: "2026-12-20",
      endDate: "2026-12-21",
      days: 2,
      reason: "ظروف عائلية طارئة مع ترتيب معلم بديل",
      status: "بانتظار الاعتماد",
    },
    {
      id: "lv-2",
      staffId: "stf-1",
      staffName: "أ. عبد الرحمن المالكي",
      leaveType: "سنوية",
      startDate: "2026-12-27",
      endDate: "2026-12-30",
      days: 4,
      reason: "إجازة سنوية مجدولة خلال فترة الإجازة المطولة",
      status: "معتمد",
    },
  ],
  performanceReviews: [
    {
      id: "pr-1",
      staffId: "stf-1",
      staffName: "أ. عبد الرحمن المالكي",
      roleTitle: "معلم رياضيات أول",
      periodLabel: "الفصل الأول 2026–2027",
      scorePct: 95,
      rating: "ممتاز",
      reviewerName: "أ. ماجد العبد الله (وكيل الشؤون التعليمية)",
      notes: "التزام تام برصد الحضور في 30 ثانية وتطور ملحوظ في نتائج المتوسط.",
      reviewedAt: "2026-12-08",
    },
    {
      id: "pr-2",
      staffId: "stf-2",
      staffName: "أ. ريم العسيري",
      roleTitle: "معلمة فيزياء — القسم الدولي",
      periodLabel: "الفصل الأول 2026–2027",
      scorePct: 89,
      rating: "جيد جدًا",
      reviewerName: "أ. ماجد العبد الله (وكيل الشؤون التعليمية)",
      notes: "أداء مختبري ممتاز مع التوصية باستكمال رصد أعمال السنة مبكرًا.",
      reviewedAt: "2026-12-09",
    },
  ],
  invoices: [
    {
      id: "inv-1",
      invoiceNo: "INV-2026-0891",
      taxInvoiceNo: "ZATCA-2026-000891",
      studentId: "stu-1",
      studentName: "فيصل عبد الله القحطاني",
      branchId: "br-yasmin",
      title: "القسط الدراسي الثاني + اشتراك الحافلة",
      subtotalSar: 8400,
      vatRatePct: 0,
      vatAmountSar: 0,
      totalSar: 8400,
      paidSar: 4200,
      status: "سداد جزئي",
      dueDate: "2026-12-18",
      paymentMethod: "سداد (SADAD)",
      eInvoiceProvider: "ZATCA",
      eInvoiceStatus: "معتمدة (ZATCA)",
      zatcaUuid: "8f4a21c0-9b3e-4e61-a5d2-7012c94f891a",
      zatcaQrPayload: "AQzZhdGFyYWgBMDMxMDI5ODQ3NTAwMDAzAw8yMDI2LTEyLTEyVDA5OjMwWkQENAo4NDAwLjAwBQQwLjAw",
      isLocked: true,
    },
    {
      id: "inv-2",
      invoiceNo: "INV-2026-0892",
      taxInvoiceNo: "ZATCA-2026-000892",
      studentId: "stu-2",
      studentName: "لمى عبد الله القحطاني",
      branchId: "br-yasmin",
      title: "القسط الدراسي الثاني (شامل خصم الأخوة 10%)",
      subtotalSar: 6750,
      vatRatePct: 0,
      vatAmountSar: 0,
      totalSar: 6750,
      paidSar: 6750,
      status: "مدفوعة",
      dueDate: "2026-12-10",
      paymentMethod: "مدى",
      eInvoiceProvider: "ZATCA",
      eInvoiceStatus: "معتمدة (ZATCA)",
      zatcaUuid: "3c1b90e2-5d1a-4782-9e10-9914b12d892c",
      zatcaQrPayload: "AQzZhdGFyYWgBMDMxMDI5ODQ3NTAwMDAzAw8yMDI2LTEyLTEwVDEwOjE1WkQENAo2NzUwLjAwBQQwLjAw",
      isLocked: true,
    },
    {
      id: "inv-3",
      invoiceNo: "INV-2026-0904",
      taxInvoiceNo: "ZATCA-2026-000904",
      studentId: "stu-3",
      studentName: "راكان طارق الدوسري",
      branchId: "br-yasmin",
      title: "رسوم القسم الدولي IGCSE — الفصل الأول",
      subtotalSar: 12000,
      vatRatePct: 15,
      vatAmountSar: 1800,
      totalSar: 13800,
      paidSar: 4200,
      status: "مستحقة",
      dueDate: "2026-12-05",
      paymentMethod: "تابي",
      eInvoiceProvider: "ZATCA",
      eInvoiceStatus: "بانتظار الإرسال",
      zatcaUuid: "QUEUED-ZATCA-0904",
      zatcaQrPayload: "AQzZhdGFyYWgBMDMxMDI5ODQ3NTAwMDAzAw8yMDI2LTEyLTA1VDEyOjAwWkQFNTEzODAwLjAwBQcxODAwLjAw",
      isLocked: false,
    },
  ],
  cheques: [
    {
      id: "chq-1",
      chequeNo: "CHQ-774821",
      bankName: "مصرف الراجحي",
      drawerName: "أ. عبد الله القحطاني",
      studentName: "فيصل عبد الله القحطاني",
      invoiceNo: "INV-2026-0891",
      amountSar: 4200,
      dueDate: "2026-12-18",
      status: "في الحافظة",
    },
    {
      id: "chq-2",
      chequeNo: "CHQ-559102",
      bankName: "البنك الأهلي السعودي (SNB)",
      drawerName: "م. فهد الشهري",
      studentName: "تالا فهد الشهري",
      invoiceNo: "INV-2026-0877",
      amountSar: 2800,
      dueDate: "2026-12-22",
      status: "مودع للتحصيل",
    },
  ],
  expenses: [
    {
      id: "exp-1",
      kind: "صيانة أصل وحافلة",
      title: "صيانة دورية وتغيير إطارات الحافلة رقم 4",
      branchName: "فرع حي الياسمين",
      costCenter: "أسطول النقل — حافلة 4",
      sparePartsSar: 1450,
      laborOrBillSar: 450,
      totalSar: 1900,
      date: "2026-12-09",
      status: "مرحّل للأستاذ العام",
    },
    {
      id: "exp-2",
      kind: "مصروف تشغيلي",
      title: "فواتير الكهرباء والمياه والتكييف — نوفمبر",
      branchName: "فرع حي الياسمين",
      costCenter: "المرافق والمباني",
      sparePartsSar: 0,
      laborOrBillSar: 11850,
      totalSar: 11850,
      date: "2026-12-11",
      status: "بانتظار الاعتماد",
    },
    {
      id: "exp-3",
      kind: "صيانة أصل وحافلة",
      title: "صيانة أجهزة العرض والشبكة في معمل الحاسب",
      branchName: "فرع حي النرجس",
      costCenter: "معامل التكنولوجيا",
      sparePartsSar: 820,
      laborOrBillSar: 380,
      totalSar: 1200,
      date: "2026-12-12",
      status: "بانتظار الاعتماد",
    },
  ],
  journals: [
    {
      id: "jrn-1",
      entryNo: "JE-2026-4410",
      date: "2026-12-10",
      sourceModule: "الرسوم",
      description: "تحصيل القسط الثاني للطالبة لمى عبد الله القحطاني عبر مدى",
      debitAccount: "1102 — الحساب البنكي الجاري (الراجحي)",
      creditAccount: "4101 — إيرادات الرسوم الدراسية",
      amountSar: 6750,
    },
    {
      id: "jrn-2",
      entryNo: "JE-2026-4409",
      date: "2026-12-09",
      sourceModule: "الصيانة",
      description: "قيد تكلفة صيانة الحافلة رقم 4 (قطع غيار + أجور)",
      debitAccount: "5204 — مصروفات صيانة الحافلات",
      creditAccount: "1301 — المخزون / 2101 الموردون",
      amountSar: 1900,
    },
  ],
  aiApprovals: [
    {
      id: "ai-1",
      agentName: "مراجعة الرسوم",
      department: "التحصيل والمالية",
      requestedBy: "المدير المالي",
      actionSummary: "تجهيز 14 رسالة تذكير واتساب ودودة للأقساط المستحقة مع رمز فاتورة سداد (SADAD) ورابط مدى",
      affectedRecords: "14 ولي أمر · إجمالي مستحق 48,600.00 ر.س",
      channel: "واتساب",
      createdAt: "منذ دقيقتين",
      status: "بانتظار الموافقة",
    },
    {
      id: "ai-2",
      agentName: "متابعة شؤون الطلبة",
      department: "الحضور والمواظبة",
      requestedBy: "وكيل شؤون الطلبة",
      actionSummary: "إرسال إشعار متابعة لولي أمر الطالب راكان الدوسري لتكرار الغياب وتجهيز موعد استدعاء",
      affectedRecords: "طالب واحد (Grade 9 - A)",
      channel: "إشعار التطبيق",
      createdAt: "منذ 6 دقائق",
      status: "بانتظار الموافقة",
    },
  ],
  familyToggles: {
    portalEnabled: true,
    showAttendance: true,
    showPublishedGrades: true,
    showFeesAndInvoices: true,
    showBehaviorNotes: true,
    showNurseryDailyReport: true,
    allowExcuseSubmission: true,
  },
  deviceSessions: [
    {
      id: "ses-9041-web",
      userName: "أ. طارق المنصور",
      roleLabel: "مدير المدرسة والمجموعة",
      appScope: "app:dashboard",
      deviceName: "Chrome على Windows — لوحة الإدارة",
      ipAddress: "176.44.18.92 (الرياض)",
      lastUsedAt: "نشط الآن",
      isCurrent: true,
      status: "نشطة",
    },
    {
      id: "ses-9042-ios",
      userName: "أ. عبد الرحمن المالكي",
      roleLabel: "المعلم",
      appScope: "app:teacher",
      deviceName: "iPhone 15 Pro — تطبيق المعلم",
      ipAddress: "51.39.210.14 (الرياض)",
      lastUsedAt: "منذ 12 دقيقة",
      status: "نشطة",
    },
    {
      id: "ses-9043-bus",
      userName: "خالد فهد العنزي",
      roleLabel: "سائق الحافلة",
      appScope: "app:transport",
      deviceName: "Samsung Tab Active — تطبيق النقل",
      ipAddress: "51.39.188.45 (الرياض)",
      lastUsedAt: "منذ 25 دقيقة",
      status: "نشطة",
    },
  ],
  rolePermissionsMatrix: buildInitialPermissionsMatrix(),
  configuratorCanvas: {
    nodes: [
      {
        id: "node-sec-1",
        type: "section",
        x: 60,
        y: 60,
        label: "الثاني المتوسط / أ",
        sublabel: "فرع حي الياسمين · قاعة 204",
        color: "#1546D6",
        stage: "المتوسط",
        neighborhood: "حي الياسمين",
        roomNumber: "204",
        assignedTeachers: ["أ. عبد الرحمن المالكي"],
        studentsCount: 28,
      },
      {
        id: "node-sec-2",
        type: "section",
        x: 60,
        y: 230,
        label: "الصف الخامس الابتدائي / ب",
        sublabel: "فرع حي الياسمين · قاعة 108",
        color: "#059669",
        stage: "الابتدائي",
        neighborhood: "حي الياسمين",
        roomNumber: "108",
        assignedTeachers: ["أ. منيرة التميمي"],
        studentsCount: 26,
      },
      {
        id: "node-sec-3",
        type: "section",
        x: 60,
        y: 400,
        label: "Grade 9 - A (IGCSE)",
        sublabel: "فرع حي الياسمين · مختبر 1",
        color: "#7C3AED",
        stage: "القسم الدولي",
        neighborhood: "حي العليا",
        roomNumber: "Lab-1",
        assignedTeachers: ["أ. ريم العسيري"],
        studentsCount: 22,
      },
      {
        id: "node-bus-4",
        type: "bus",
        x: 420,
        y: 120,
        label: "حافلة 4 — حي الياسمين والملقا",
        sublabel: "السائق: خالد فهد العنزي",
        color: "#D97706",
        neighborhood: "حي الياسمين",
        assignedTeachers: [],
        studentsCount: 34,
        driverName: "خالد فهد العنزي",
        plateNumber: "ح د ر 4812",
      },
      {
        id: "node-bus-2",
        type: "bus",
        x: 420,
        y: 340,
        label: "حافلة 2 — حي العليا والسليمانية",
        sublabel: "السائق: سعد المطيري",
        color: "#0D9488",
        neighborhood: "حي العليا",
        assignedTeachers: [],
        studentsCount: 29,
        driverName: "سعد المطيري",
        plateNumber: "ب ن س 2094",
      },
    ],
    connections: [
      { id: "conn-1", fromId: "node-sec-1", toId: "node-bus-4", color: "#1546D6" },
      { id: "conn-2", fromId: "node-sec-2", toId: "node-bus-4", color: "#059669" },
      { id: "conn-3", fromId: "node-sec-3", toId: "node-bus-2", color: "#7C3AED" },
    ],
  },
  tenants: [
    {
      id: "ten-1",
      name: "مدارس أفق الرياض الأهلية",
      subdomain: "ofoq-riyadh.edubridge.sa",
      country: "السعودية",
      currency: "SAR",
      plan: "المجموعات",
      branches: 2,
      students: 1345,
      status: "نشط",
      aiUsagePct: 46,
      whatsappSent: 4620,
      defaultTheme: "edubridge-minimal",
    },
    {
      id: "ten-2",
      name: "أكاديمية النخبة العالمية — جدة",
      subdomain: "nokhba-jeddah.edubridge.sa",
      country: "السعودية",
      currency: "SAR",
      plan: "المتكاملة",
      branches: 3,
      students: 1840,
      status: "نشط",
      aiUsagePct: 61,
      whatsappSent: 6890,
      defaultTheme: "emerald-campus",
    },
    {
      id: "ten-3",
      name: "أكاديمية الرواد الدولية — القاهرة",
      subdomain: "alrowad.edubridge.app",
      country: "مصر",
      currency: "EGP",
      plan: "التأسيس",
      branches: 1,
      students: 420,
      status: "تجريبي",
      aiUsagePct: 19,
      whatsappSent: 540,
      defaultTheme: "edubridge-classic",
    },
  ],
};
