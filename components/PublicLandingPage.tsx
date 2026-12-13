"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BarChart3,
  BellRing,
  BookOpenCheck,
  Building2,
  Bus,
  CalendarCheck2,
  Check,
  CircleDollarSign,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  Laptop,
  Layers,
  LockKeyhole,
  Pause,
  Play,
  Plug,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";
import PublicShell from "@/components/PublicShell";
import BookingTrigger from "@/components/BookingTrigger";
import { useErp } from "@/context/ErpContext";
import { getCurrencyConfig } from "@/data/edubridgeData";

interface WorkspaceShowcaseItem {
  id: string;
  name: string;
  shortName: string;
  href: string;
  icon: typeof GraduationCap;
  number: string;
  unit: string;
  trend: string;
  secondaryMetric: string;
  secondaryLabel: string;
  completionPct: string;
  note: string;
  summary: string;
  bars: number[];
  rows: Array<[string, string, string, "green" | "blue" | "orange"]>;
}

const workspaces: WorkspaceShowcaseItem[] = [
  {
    id: "students",
    name: "الطلاب والقبول",
    shortName: "الطلاب",
    href: "/erp/students",
    icon: GraduationCap,
    number: "1,345",
    unit: "طالب مقيد",
    trend: "+6.4%",
    secondaryMetric: "38",
    secondaryLabel: "طلب قبول نشط",
    completionPct: "96%",
    note: "ملف 360، أشقاء، قوالب نور، واستدعاءات أولياء الأمور",
    summary:
      "سجل موحد يجمع البيانات الأكاديمية، الأشقاء وخصوماتهم، قيود الاستلام القضائي، استدعاءات أولياء الأمور، وتصدير قوالب نظام نور.",
    bars: [52, 68, 60, 84, 74, 92, 86, 95],
    rows: [
      ["فيصل عبد الله القحطاني", "الثاني المتوسط · أ · نور", "منتظم", "green"],
      ["سعود وليد الغامدي", "طلب التحاق · فرع الياسمين", "مقابلة", "orange"],
      ["راكان طارق الدوسري", "Grade 9 · A · ملف 360", "متابعة", "blue"],
    ],
  },
  {
    id: "attendance",
    name: "الحضور والأكاديمي",
    shortName: "الأكاديمي",
    href: "/erp/attendance",
    icon: CalendarCheck2,
    number: "95.4%",
    unit: "نسبة الحضور اليوم",
    trend: "+1.6%",
    secondaryMetric: "1,251",
    secondaryLabel: "طالب حاضر الآن",
    completionPct: "98%",
    note: "حضور سريع، منصة صحتي، نداء الانصراف الذكي، والكنترول",
    summary:
      "رصد حضور الفصول في أقل من 30 ثانية مع أعذار طبية موثّقة عبر منصة صحتي، طابور نداء انصراف ذكي عند البوابة، وجداول البدلاء.",
    bars: [78, 86, 82, 91, 88, 94, 90, 96],
    rows: [
      ["الثاني المتوسط · أ", "28 من 29 حاضرًا · بصمة", "مكتمل", "green"],
      ["عذر طبي · راكان الدوسري", "موثّق عبر منصة صحتي", "موثّق", "blue"],
      ["نداء انصراف · البوابة 1", "فيصل القحطاني · الدور #1", "جاري النداء", "orange"],
    ],
  },
  {
    id: "finance",
    name: "المالية والمحاسبة",
    shortName: "المالية",
    href: "/erp/finance",
    icon: WalletCards,
    number: "2.66M",
    unit: "تحصيل فصلي",
    trend: "+11.2%",
    secondaryMetric: "ZATCA",
    secondaryLabel: "فوترة إلكترونية + QR",
    completionPct: "94%",
    note: "أقساط، سداد ومدى، حافظة شيكات، وأستاذ عام تلقائي",
    summary:
      "فوترة إلكترونية متوافقة مع ZATCA برمز QR مرئي وإشعارات دائنة، سداد ومدى وتابي وتمارا، حافظة شيكات، وقيود أستاذ عام متوازنة تلقائيًا.",
    bars: [44, 62, 88, 72, 66, 84, 79, 93],
    rows: [
      ["INV-2026-0891 · ZATCA", "مدفوعة · سداد / مدى", "معتمدة", "green"],
      ["CHQ-774821 · الراجحي", "حافظة أوراق القبض", "قيد التحصيل", "orange"],
      ["قيد أستاذ عام #JE-104", "ترحيل تلقائي متوازن", "مرحّل", "blue"],
    ],
  },
  {
    id: "hr",
    name: "الموارد البشرية",
    shortName: "الرواتب",
    href: "/erp/hr",
    icon: Users,
    number: "148",
    unit: "موظف ومعلم",
    trend: "WPS",
    secondaryMetric: "GOSI",
    secondaryLabel: "تأمينات وحماية الأجور",
    completionPct: "100%",
    note: "مسير رواتب، GOSI وWPS، إقامات، وحاسبة نهاية الخدمة EOSB",
    summary:
      "مسير رواتب بالراتب الثابت والحصص الإضافية مع احتساب التأمينات GOSI وتصدير ملف WPS، تنبيهات الإقامات والعقود، وحاسبة EOSB.",
    bars: [70, 74, 78, 82, 80, 86, 89, 92],
    rows: [
      ["أ. عبد الرحمن المالكي", "راتب + 8 حصص إضافية · GOSI", "جاهز للصرف", "green"],
      ["إقامة موظف · تنبيه مبكر", "متبقي 24 يومًا على الانتهاء", "تنبيه حرج", "orange"],
      ["ملف حماية الأجور WPS", "تصدير CSV جاهز للبنك", "مكتمل", "blue"],
    ],
  },
  {
    id: "operations",
    name: "المخازن والعمليات",
    shortName: "المخازن",
    href: "/erp/operations",
    icon: Building2,
    number: "420",
    unit: "صنف وكتاب متاح",
    trend: "PO",
    secondaryMetric: "3",
    secondaryLabel: "مخزون · مكتبة · صيانة",
    completionPct: "91%",
    note: "دورة مشتريات PO، المكتبة والاستعارة، وتكاليف الصيانة",
    summary:
      "صرف الكتب والزي للطلاب، دورة أوامر شراء PO مربوطة بفواتير الموردين والأستاذ العام، مكتبة استعارة مستقلة، وأوامر صيانة الأصول.",
    bars: [58, 66, 72, 64, 79, 85, 81, 88],
    rows: [
      ["أمر شراء #PO-2026-14", "استلام مخزني + فاتورة مورد", "تم الاستلام", "green"],
      ["المكتبة · استعارة نشطة", "فيصل القحطاني · أطلس العلوم", "معار", "blue"],
      ["صيانة تكييف مبنى المتوسط", "مركز تكلفة فرع الياسمين", "قيد التنفيذ", "orange"],
    ],
  },
  {
    id: "transport",
    name: "النقل والتواصل",
    shortName: "النقل",
    href: "/erp/transport",
    icon: Bus,
    number: "14",
    unit: "حافلة نشطة الآن",
    trend: "GPS",
    secondaryMetric: "90",
    secondaryLabel: "طالب صعد الحافلة",
    completionPct: "97%",
    note: "سياق app:transport، تتبع حي، وبث تعاميم واتساب",
    summary:
      "متابعة حية لتطبيق السائق والمشرفة (app:transport)، توثيق صعود ونزول الطلاب، تنبيهات قرب الوصول، وبث تعاميم واتساب الموجهة.",
    bars: [64, 76, 84, 80, 88, 92, 95, 97],
    rows: [
      ["حافلة 4 · حي الياسمين والملقا", "34/40 مقعدًا · app:transport", "في الموعد", "green"],
      ["حافلة 2 · العليا والسليمانية", "29/35 مقعدًا · صعود مكتمل", "وصلت", "blue"],
      ["إشعار قرب الوصول", "بث فوري لأولياء أمور المسار", "تم الإرسال", "green"],
    ],
  },
  {
    id: "portals",
    name: "بوابات الأسرة والمعلم",
    shortName: "البوابات",
    href: "/portal/family",
    icon: Smartphone,
    number: "02",
    unit: "بوابات مخصصة",
    trend: "RTL",
    secondaryMetric: "7",
    secondaryLabel: "مفاتيح تحكم لولي الأمر",
    completionPct: "100%",
    note: "حساب عائلي موحد، نداء انصراف، وخطط علاجية وفيديو",
    summary:
      "بوابة أسرة بحساب واحد لكل الأبناء تشمل السداد، الحضور، نداء الانصراف الذكي، والخطط العلاجية؛ بجانب بوابة معلم سريعة للحصص والدرجات.",
    bars: [72, 80, 86, 84, 90, 93, 96, 99],
    rows: [
      ["بوابة الأسرة · أ. عبد الله القحطاني", "فيصل ولمى · نداء انصراف ذكي", "نشطة", "green"],
      ["بوابة المعلم · رصد سريع", "الحضور والدرجات وحصص الانتظار", "متزامنة", "blue"],
      ["إعدادات بوابة الأسرة", "تحكم بما يراه ولي الأمر", "مفعّلة", "green"],
    ],
  },
  {
    id: "insights",
    name: "الهيكل والأمان",
    shortName: "الإعدادات",
    href: "/erp/settings",
    icon: Sparkles,
    number: "69",
    unit: "صلاحية قابلة للتعديل",
    trend: "Live",
    secondaryMetric: "مخطط",
    secondaryLabel: "مخطط المدرسة والأجهزة المسجّلة",
    completionPct: "100%",
    note: "مخطط المدرسة، وصلاحيات المستخدمين، والأجهزة المسجّلة، وهوية المدرسة",
    summary:
      "مُنشئ بصري لربط الشُعب والحافلات وأحياء الرياض، محرر 69 صلاحية لـ 12 دورًا، إبطال جلسات الأجهزة، وتخصيص كامل للألوان والخطوط والعملة.",
    bars: [60, 74, 82, 88, 91, 95, 97, 100],
    rows: [
      ["مخطط المدرسة", "ترتيب الشعب والحافلات", "محفوظ", "green"],
      ["صلاحيات المستخدمين (69 صلاحية)", "3 مستويات لكل دور", "مفعّلة", "blue"],
      ["الأجهزة المسجّلة", "عرض الأجهزة وإنهاء الجلسات", "آمن", "green"],
    ],
  },
];

const faqs: Array<[string, string]> = [
  [
    "هل أستطيع تجربة النظام قبل الاشتراك؟",
    "نعم. افتح تجربة النظام الحي وجرّب الشاشات ببيانات تجريبية من دون تسجيل، أو احجز عرضًا يشرح ما يناسب مدرستك.",
  ],
  [
    "هل يمكن إدارة أكثر من فرع ومناهج مختلفة؟",
    "نعم. يمكنك متابعة الفروع من لوحة واحدة، وتحديد المراحل والمناهج التي تعمل بها كل مدرسة.",
  ],
  [
    "ما الأدوات المتاحة للمدارس في السعودية؟",
    "تتضمن التجربة معاينة فاتورة إلكترونية ورمز QR، وقوالب لاستيراد وتصدير بيانات نور، وحساب الرواتب والتأمينات، وتسجيل الأعذار الصحية. تختلف خطوات الربط والاعتماد حسب متطلبات المدرسة والجهة المختصة.",
  ],
  [
    "هل أستطيع تغيير ألوان النظام والخط والعملة؟",
    "نعم. غيّر الألوان والخط وحجمه من إعدادات الهوية، واختر الدولة والعملة. يظهر اختيار العملة في الأسعار والمبالغ المالية داخل النظام.",
  ],
  [
    "ما المعلومات التي يراها ولي الأمر؟",
    "تختار المدرسة ما تعرضه، مثل الحضور والدرجات والفواتير والإعلانات، ويمكنها إخفاء أي قسم لا تريد إتاحته للأسر.",
  ],
  [
    "كم يستغرق تجهيز النظام؟",
    "تعتمد المدة على عدد الفروع وجاهزية بيانات المدرسة. تشمل خطوات التجهيز إدخال بيانات المدرسة واستيراد الملفات، ويمكن ترتيب تدريب للفريق.",
  ],
];

const trustFacts: Array<[string, string, string]> = [
  ["08", "مساحات ERP متكاملة", "من القبول إلى الأستاذ العام"],
  ["69", "صلاحية للمستخدمين", "بـ 3 مستويات و12 دورًا"],
  ["05", "عملات وأنظمة محلية", "SAR افتراضي · ZATCA · نور"],
  ["02", "بوابات للأسرة والمعلم", "متزامنة لحظيًا مع الإدارة"],
];

const featureCards = [
  {
    icon: GraduationCap,
    tag: "Student 360 + نور",
    title: "رحلة الطالب والقبول",
    description:
      "استقبال طلبات الالتحاق، ربط الأشقاء وخصوماتهم تلقائيًا، قيود الاستلام القضائي، استدعاءات أولياء الأمور، وقوالب نظام نور.",
    href: "/erp/students",
  },
  {
    icon: CircleDollarSign,
    tag: "ZATCA QR + أستاذ عام",
    title: "الرسوم والمحاسبة المتكاملة",
    description:
      "أقساط مرنة، سداد ومدى وتابي وتمارا، حافظة شيكات، فواتير ZATCA بإشعار دائن، وقيود يومية مزدوجة ومراكز تكلفة لكل فرع.",
    href: "/erp/finance",
  },
  {
    icon: Users,
    tag: "GOSI + WPS + EOSB",
    title: "الموارد البشرية والرواتب السعودية",
    description:
      "مسير الرواتب والحصص الإضافية، استقطاعات التأمينات وتصدير ملف حماية الأجور، تنبيهات الإقامات والعقود، وحاسبة نهاية الخدمة.",
    href: "/erp/hr",
  },
  {
    icon: Bus,
    tag: "app:transport + PO + مكتبة",
    title: "النقل والمخازن والمكتبة والصيانة",
    description:
      "متابعة حية لسياق تطبيق السائق والمشرفة، أوامر شراء PO مربوطة بالموردين، مكتبة استعارة مستقلة، وأوامر صيانة الأصول.",
    href: "/erp/operations",
  },
  {
    icon: LockKeyhole,
    tag: "مخطط المدرسة والصلاحيات",
    title: "مُنشئ الهيكل والصلاحيات والهوية",
    description:
      "مخطط تفاعلي لترتيب الشعب والحافلات، وإدارة صلاحيات المستخدمين، ومراجعة الأجهزة المسجّلة، وتخصيص ألوان الواجهة والخطوط.",
    href: "/erp/settings",
  },
  {
    icon: BarChart3,
    tag: "Multi-Branch BI",
    title: "تقارير المجموعة والإنذار المبكر",
    description:
      "لوحات قرار مجمّعة لكل فرع، مقارنة الإيرادات بالمصروفات والرواتب، ومؤشر إنذار مبكر يرصد الغياب وتراجع الدرجات والتعثر.",
    href: "/platform",
  },
];

const integrationsList = [
  { key: "noor", title: "نظام نور", sub: "قوالب استيراد وتصدير الطلاب والدرجات", cls: "wordmark-noor" },
  { key: "zatca", title: "ZATCA", sub: "فوترة إلكترونية + QR + إشعار دائن", cls: "wordmark-zatca" },
  { key: "mada", title: "مدى", sub: "بوابات السداد الإلكتروني الفوري", cls: "wordmark-mada" },
  { key: "sadad", title: "سداد", sub: "ربط فواتير الأقساط والمطابقة الآلية", cls: "wordmark-sadad" },
  { key: "gosi", title: "GOSI & WPS", sub: "التأمينات الاجتماعية وحماية الأجور", cls: "wordmark-gosi" },
  { key: "sehhaty", title: "صحتي", sub: "التحقق من الأعذار والتقارير الطبية", cls: "wordmark-sehhaty" },
  { key: "whatsapp", title: "WhatsApp", sub: "تنبيهات الغياب والأقساط والتعاميم", cls: "wordmark-message" },
];

export default function PublicLandingPage() {
  const { currency } = useErp();
  const [activeId, setActiveId] = useState(workspaces[0].id);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const active = useMemo(
    () => workspaces.find((item) => item.id === activeId) ?? workspaces[0],
    [activeId]
  );
  const currencyConfig = getCurrencyConfig(currency);
  const financeAmount = 2_660_000 * currencyConfig.rateFromSar;
  const compactFinanceAmount = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(financeAmount);
  const activeNumber = active.id === "finance"
    ? currency === "USD"
      ? `$${compactFinanceAmount}`
      : `${compactFinanceAmount} ${currencyConfig.symbol}`
    : active.number;
  const activeUnit = active.id === "finance" ? "تحصيل فصلي" : active.unit;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveId((current) => {
        const index = workspaces.findIndex((item) => item.id === current);
        return workspaces[(index + 1) % workspaces.length].id;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, activeId]);

  // Smooth scroll-reveal observer (GPU-composited opacity + transform only)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      nodes.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [reducedMotion]);

  const pause = () => setPaused(true);
  const resume = () => setPaused(false);
  const ActiveIcon = active.icon;

  return (
    <PublicShell>
      <div className="marketing-v2" ref={rootRef}>
        {/* ── 1. HERO SECTION ─────────────────────────────────────── */}
        <section className="public-hero">
          <div className="hero-bg-grid" aria-hidden="true" />
          <div className="hero-bg-glow hero-bg-glow-a" aria-hidden="true" />
          <div className="hero-bg-glow hero-bg-glow-b" aria-hidden="true" />

          <div className="public-container public-hero-grid">
            <div className="public-hero-copy">
              <span className="public-eyebrow hero-stagger-1">
                <span className="eyebrow-dot" />
                منظومة School ERP متكاملة للمدارس والمجموعات التعليمية
              </span>

              <h1 className="hero-stagger-2">
                كل تفاصيل المدرسة،
                <br />
                <span>في منظومة واحدة تعمل بوضوح.</span>
              </h1>

              <p className="hero-stagger-3">
                من ملف الطالب والقبول حتى الفوترة الإلكترونية (ZATCA)، الرواتب والتأمينات (GOSI/WPS)،
                المخازن والمكتبة، ونداء الانصراف الذكي — لوحة تشغيل واحدة تربط الإدارة والمعلم وولي الأمر لحظيًا.
              </p>

              <div className="public-hero-actions hero-stagger-4">
                <Link href="/erp" className="public-button public-button-primary">
                  استكشف النظام الحي
                </Link>
                <BookingTrigger className="public-button public-button-secondary">
                  احجز عرضًا لمدرستك
                </BookingTrigger>
              </div>

              <div className="public-hero-points hero-stagger-5">
                <span>
                  <Check size={16} /> 8 مساحات ERP مترابطة
                </span>
                <span>
                  <Check size={16} /> جاهز للسوق السعودي (ZATCA · نور · GOSI)
                </span>
                <span>
                  <Check size={16} /> هوية وألوان وخطوط ديناميكية
                </span>
              </div>
            </div>

            {/* Interactive Executive ERP Window Showcase */}
            <div
              className="public-hero-visual hero-stagger-visual"
              onMouseEnter={pause}
              onMouseLeave={resume}
              onFocusCapture={pause}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  resume();
                }
              }}
            >
              <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
              <div className="hero-orbit hero-orbit-two" aria-hidden="true" />

              <div className="hero-preview-window" key={active.id}>
                <div className="hero-preview-top">
                  <div className="preview-lights" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="preview-url-pill">
                    edubridge.sa/erp/{active.id} · {active.name}
                  </span>
                  <span className="preview-live">
                    <i /> مباشر
                  </span>
                </div>

                <div className="hero-preview-body">
                  <aside className="preview-sidebar" aria-hidden="true">
                    <div className="preview-mini-logo">EB</div>
                    {workspaces.slice(0, 6).map((w) => {
                      const WIcon = w.icon;
                      const isCurrent = w.id === active.id;
                      return (
                        <span
                          key={w.id}
                          className={`preview-rail-item ${isCurrent ? "selected" : ""}`}
                        >
                          <WIcon size={14} />
                        </span>
                      );
                    })}
                    <div className="preview-sidebar-bottom">
                      <span />
                    </div>
                  </aside>

                  <div className="preview-content">
                    <div className="preview-heading">
                      <div>
                        <small>مدارس أفق الرياض الأهلية · فرعا الياسمين والنرجس</small>
                        <strong>{active.name}</strong>
                      </div>
                      <span className="preview-trend-pill">
                        <TrendingUp size={12} /> {active.trend}
                      </span>
                    </div>

                    <div className="preview-stat-row">
                      <div className="preview-stat-card primary">
                        <small>{activeUnit}</small>
                        <strong className="numeric-font">{activeNumber}</strong>
                      </div>
                      <div className="preview-stat-card">
                        <small>{active.secondaryLabel}</small>
                        <strong className="numeric-font">{active.secondaryMetric}</strong>
                      </div>
                      <div className="preview-stat-card">
                        <small>مؤشر الإنجاز</small>
                        <strong className="numeric-font">{active.completionPct}</strong>
                      </div>
                    </div>

                    <div className="preview-chart-card">
                      <div className="preview-card-title">
                        <strong>الأداء التشغيلي الشهري</strong>
                        <span>{active.note}</span>
                      </div>
                      <div className="preview-bars">
                        {active.bars.map((height, idx) => (
                          <i
                            key={`${active.id}-bar-${idx}`}
                            style={
                              {
                                "--bar-h": `${height}%`,
                                "--bar-delay": `${idx * 45}ms`,
                              } as React.CSSProperties
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="preview-list-card">
                      {active.rows.slice(0, 2).map(([title, meta, status, tone]) => (
                        <div className="preview-list-row" key={title}>
                          <span className={`preview-row-mark tone-${tone}`} />
                          <div className="preview-row-text">
                            <strong>{title}</strong>
                            <span>{meta}</span>
                          </div>
                          <small className={`preview-pill tone-${tone}`}>{status}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Controls & Live Sync Strip (Zero Overlap) */}
              <div className="hero-bottom-strip">
                <div className="hero-preview-caption">
                  <span className="hero-caption-icon">
                    <ActiveIcon size={17} />
                  </span>
                  <span className="hero-caption-copy">
                    <strong>{active.name}</strong>
                    <small>معاينة تفاعلية مترابطة</small>
                  </span>
                  <button
                    type="button"
                    aria-label={paused ? "تشغيل التبديل التلقائي" : "إيقاف التبديل التلقائي"}
                    onClick={() => setPaused((value) => !value)}
                  >
                    {paused ? <Play size={14} /> : <Pause size={14} />}
                  </button>
                </div>

                <div className="hero-sync-chip">
                  <span className="floating-sync-icon">
                    <BellRing size={15} />
                  </span>
                  <div className="hero-sync-copy">
                    <strong>متزامن مع الجوال</strong>
                    <small>ولي الأمر · المعلم · السائق</small>
                  </div>
                </div>
              </div>

              {!reducedMotion && (
                <div
                  className={`preview-progress ${paused ? "is-paused" : ""}`}
                  key={`progress-${active.id}`}
                >
                  <i />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── 2. TRUST & ARCHITECTURE METRICS BAND ────────────────── */}
        <section className="public-trust-band" data-reveal>
          <div className="public-container trust-band-inner">
            <div className="trust-band-intro">
              <span className="trust-band-icon">
                <ShieldCheck size={22} />
              </span>
              <div>
                <strong>بنية ERP موحدة بقاعدة بيانات واحدة</strong>
                <small>بدون تكرار إدخال بين القبول والحضور والمالية والموارد البشرية</small>
              </div>
            </div>
            <div className="trust-facts">
              {trustFacts.map(([value, label, sub]) => (
                <div className="trust-fact-card" key={label}>
                  <strong className="numeric-font">{value}</strong>
                  <span>{label}</span>
                  <small>{sub}</small>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 3. INTERACTIVE 8-WORKSPACE DOCK ─────────────────────── */}
        <section className="workspace-section" id="workspaces">
          <div className="public-container">
            <div className="section-heading-row" data-reveal>
              <div>
                <span className="public-eyebrow">
                  <Layers size={14} /> تجربة تفاعلية مباشرة
                </span>
                <h2>ثماني مساحات تشغيلية، في لوحة واحدة</h2>
                <p>
                  تنقل بين المساحات لتشاهد كيف تترابط بيانات الطلاب والحضور والرسوم والرواتب والمخازن فورًا.
                </p>
              </div>
              <Link className="public-text-link" href="/features">
                استعرض الكتالوج الكامل للوحدات
              </Link>
            </div>

            <div
              className="workspace-dock"
              role="tablist"
              aria-label="مساحات EduBridge"
              data-reveal
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              {workspaces.map((item) => {
                const Icon = item.icon;
                const selected = activeId === item.id;
                return (
                  <button
                    role="tab"
                    aria-selected={selected}
                    aria-controls="workspace-preview"
                    id={`workspace-tab-${item.id}`}
                    tabIndex={selected ? 0 : -1}
                    className={selected ? "is-active" : ""}
                    key={item.id}
                    onClick={() => {
                      setActiveId(item.id);
                      setPaused(true);
                    }}
                    onKeyDown={(event) => {
                      const current = workspaces.findIndex((w) => w.id === item.id);
                      const next =
                        event.key === "ArrowLeft"
                          ? (current + 1) % workspaces.length
                          : event.key === "ArrowRight"
                            ? (current - 1 + workspaces.length) % workspaces.length
                            : event.key === "Home"
                              ? 0
                              : event.key === "End"
                                ? workspaces.length - 1
                                : -1;
                      if (next < 0) return;
                      event.preventDefault();
                      setActiveId(workspaces[next].id);
                      document.getElementById(`workspace-tab-${workspaces[next].id}`)?.focus();
                    }}
                  >
                    <span>
                      <Icon size={20} />
                    </span>
                    <b>{item.name}</b>
                  </button>
                );
              })}
            </div>

            <div
              className="workspace-preview-card"
              id="workspace-preview"
              role="tabpanel"
              aria-labelledby={`workspace-tab-${active.id}`}
              key={`panel-${active.id}`}
            >
              <div className="workspace-preview-copy">
                <div className="workspace-preview-badge-row">
                  <span className="public-eyebrow">{active.name}</span>
                  <span className="workspace-kpi-chip numeric-font">
                    {activeNumber} · {activeUnit}
                  </span>
                </div>
                <h3>{active.note}</h3>
                <p>{active.summary}</p>
                <div className="workspace-preview-actions">
                  <Link href={active.href} className="public-button public-button-primary">
                    افتح مساحة {active.shortName} الآن
                  </Link>
                  <BookingTrigger className="public-button public-button-secondary">
                    اطلب جولة مخصصة
                  </BookingTrigger>
                </div>
              </div>

              <div className="workspace-preview-table">
                <div className="preview-table-head">
                  <div>
                    <strong>سجل حيّ — {active.name}</strong>
                    <small>عينة من البيانات التفاعلية داخل النظام</small>
                  </div>
                  <span className="preview-table-live">مباشر</span>
                </div>
                {active.rows.map(([col1, col2, status, tone]) => (
                  <div className="preview-table-row" key={col1}>
                    <div className="preview-table-main">
                      <strong>{col1}</strong>
                      <small>{col2}</small>
                    </div>
                    <b className={`tone-${tone}`}>{status}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. BEFORE VS. AFTER WORKFLOW ────────────────────────── */}
        <section className="workflow-section public-container">
          <div className="section-heading-centered" data-reveal>
            <span className="public-eyebrow">من الأنظمة المتفرقة إلى تشغيل موحد</span>
            <h2>
              وقت أقل في تجميع الجداول.
              <br />
              <span>وقرارات أسرع لإدارة المدرسة.</span>
            </h2>
            <p>
              استبدل ملفات إكسل وبرامج المحاسبة المنفصلة ومجموعات واتساب العشوائية بسير عمل آلي مترابط.
            </p>
          </div>

          <div className="workflow-comparison" data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties}>
            <article className="workflow-card workflow-before">
              <div className="workflow-card-title">
                <span className="workflow-icon muted">
                  <ClipboardList size={21} />
                </span>
                <div>
                  <small>الوضع التقليدي</small>
                  <h3>تشغيل متفرق وإدخال مكرر</h3>
                </div>
              </div>
              <ul>
                <li>
                  <span>01</span> ملفات إكسل منفصلة للطلاب والأقساط والرواتب
                </li>
                <li>
                  <span>02</span> إعادة إدخال الفواتير يدويًا في برنامج الحسابات
                </li>
                <li>
                  <span>03</span> انتظار أيام لإقفال الشهر أو معرفة المتأخرات
                </li>
                <li>
                  <span>04</span> تواصل مشتت مع أولياء الأمور بدون سجل موحد
                </li>
              </ul>
            </article>

            <article className="workflow-card workflow-after">
              <div className="workflow-card-title">
                <span className="workflow-icon">
                  <BookOpenCheck size={21} />
                </span>
                <div>
                  <small>مع EduBridge ERP</small>
                  <h3>دورة عمل متصلة ولحظية</h3>
                </div>
              </div>
              <ul>
                <li>
                  <Check size={17} /> تسجيل الطالب ينشئ ملفه وفاتورته وقيده المحاسبي فورًا
                </li>
                <li>
                  <Check size={17} /> تحصيل الرسوم والرواتب والمشتريات يرحّل تلقائيًا للأستاذ العام
                </li>
                <li>
                  <Check size={17} /> مؤشرات حضور وربحية وإنذار مبكر محدثة يوميًا لكل فرع
                </li>
                <li>
                  <Check size={17} /> بوابات عربية مترابطة لولي الأمر والمعلم والسائق بصلاحيات دقيقة
                </li>
              </ul>
            </article>
          </div>
        </section>

        {/* ── 5. DARK EXECUTIVE BENTO FEATURES BAND ───────────────── */}
        <section className="public-feature-band">
          <div className="feature-band-glow" aria-hidden="true" />
          <div className="public-container">
            <div className="section-heading-row section-heading-light" data-reveal>
              <div>
                <span className="public-eyebrow">مصممة ليوم المدرسة الحقيقي</span>
                <h2>كل التفاصيل التي يحتاجها فريقك</h2>
                <p>وحدات إنتاجية حقيقية تغطي التشغيل الأكاديمي، المالي، الإداري، واللوجستي بدون نواقص.</p>
              </div>
              <Link href="/features" className="public-button public-button-light">
                استعرض جميع الوحدات
              </Link>
            </div>

            <div className="public-feature-grid">
              {featureCards.map((card, idx) => {
                const FeatureIcon = card.icon;
                return (
                  <Link
                    href={card.href}
                    className="public-feature-card"
                    key={card.title}
                    data-reveal
                    style={{ "--reveal-delay": `${idx * 60}ms` } as React.CSSProperties}
                  >
                    <div className="feature-card-top">
                      <span className="feature-card-icon-box">
                        <FeatureIcon size={21} />
                      </span>
                      <span className="feature-card-tag num-ltr">{card.tag}</span>
                    </div>
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                    <span className="feature-card-cta">
                      افتح الوحدة
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 6. MOBILE & PORTALS SHOWCASE ────────────────────────── */}
        <section className="mobile-showcase-section public-container">
          <div className="mobile-showcase-copy" data-reveal>
            <span className="public-eyebrow">المدرسة في متناول فريقها وأولياء الأمور</span>
            <h2>
              تجربة عربية واحدة،
              <br />
              <span>على كل شاشة ولكل دور.</span>
            </h2>
            <p>
              سواء كان مدير الفرع يتابع التحصيل، أو المعلم يرصد الحضور خلال ثوانٍ، أو ولي الأمر يرسل
              نداء الانصراف الذكي ويسدد الأقساط — كل الشاشات متسقة وتعمل بسلاسة على الويب والجوال.
            </p>
            <div className="mobile-platform-list">
              <span>
                <Laptop size={17} /> لوحة الإدارة والمحاسبة
              </span>
              <span>
                <Smartphone size={17} /> بوابة ولي الأمر والمعلم
              </span>
              <span>
                <BadgeCheck size={17} /> سياق النقل (app:transport)
              </span>
              <span>
                <HeartPulse size={17} /> أعذار صحتي والتقرير اليومي
              </span>
            </div>
            <div className="mobile-showcase-actions">
              <Link href="/portal/family" className="public-button public-button-primary">
                جرّب بوابة الأسرة الآن
              </Link>
              <Link href="/mobile-apps" className="public-text-link">
                تعرّف على تطبيقات الجوال
              </Link>
            </div>
          </div>

          <div
            className="mobile-showcase-art"
            data-reveal
            style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
          >
            <div className="mobile-art-ring" aria-hidden="true" />

            <div className="mobile-art-card art-card-top">
              <span className="art-card-icon">
                <CalendarCheck2 size={18} />
              </span>
              <div>
                <b>رصد الحضور اليومي</b>
                <small>متزامن مع بوابة الأسرة</small>
              </div>
              <strong className="numeric-font">95.4%</strong>
            </div>

            <div className="mobile-art-device">
              <div className="device-camera" aria-hidden="true" />
              <div className="device-content">
                <div className="device-header">
                  <strong>EduBridge</strong>
                  <i>أ</i>
                </div>
                <div className="device-welcome">أهلاً، أ. عبد الله</div>
                <small>حساب الأسرة · فيصل ولمى القحطاني</small>

                <div className="device-kpi">
                  <span>حضور الأبناء اليوم</span>
                  <strong className="numeric-font">حاضران 100%</strong>
                  <i>↑ متزامن مع البوابة والحافلة</i>
                </div>

                <div className="device-pickup-pill">
                  <BellRing size={13} />
                  <span>أنا عند البوابة الآن — نداء انصراف</span>
                </div>

                <div className="device-schedule">
                  <b>التحديثات الفورية</b>
                  <span>
                    <i /> خطة تربوية + فيديو توجيهي <small>الآن</small>
                  </span>
                  <span>
                    <i /> فاتورة ZATCA · خالص السداد <small>مدى</small>
                  </span>
                </div>
              </div>
            </div>

            <div className="mobile-art-card art-card-bottom">
              <span className="art-card-icon teal">
                <Plug size={18} />
              </span>
              <div>
                <b>كل أطراف المدرسة متصلة</b>
                <small>إدارة · معلمون · أسر · حافلات</small>
              </div>
              <Check size={18} />
            </div>
          </div>
        </section>

        {/* ── 7. SAUDI ECOSYSTEM & INTEGRATIONS ───────────────────── */}
        <section className="integrations-section">
          <div className="public-container">
            <div className="section-heading-centered" data-reveal>
              <span className="public-eyebrow">بيئة المدرسة السعودية والخليجية</span>
              <h2>اربط خدمات المدرسة التي تستخدمها</h2>
              <p>
                أمثلة لخدمات قد تحتاج المدرسة إلى ربطها، مثل الفوترة والدفع والرسائل. يختلف توفر الربط وخطواته حسب الخدمة.
              </p>
            </div>

            <div className="integration-wall" data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties}>
              {integrationsList.map((item) => (
                <div className={`integration-wordmark ${item.cls}`} key={item.key}>
                  <strong>{item.title}</strong>
                  <small>{item.sub}</small>
                </div>
              ))}
            </div>

            <div className="integration-note" data-reveal>
              <Plug size={16} />
              <span>هذه أمثلة للتعريف فقط. توافر الربط المباشر ومتطلباته يحتاجان إلى مراجعة قبل التنفيذ.</span>
              <Link href="/integrations">
                اعرف المزيد عن الربط
              </Link>
            </div>
          </div>
        </section>

        {/* ── 8. FAQ SECTION ──────────────────────────────────────── */}
        <section className="faq-section public-container" id="faq">
          <div className="faq-intro" data-reveal>
            <span className="public-eyebrow">أسئلة شائعة</span>
            <h2>
              إجابات واضحة تساعدك
              <br />
              على اتخاذ القرار بثقة.
            </h2>
            <p>هل لديك متطلبات خاصة بمجموعتك التعليمية أو فروعك؟ فريقنا جاهز للإجابة وتخصيص العرض.</p>
            <BookingTrigger className="public-button public-button-secondary">
              تحدث مع فريقنا
            </BookingTrigger>
          </div>

          <div className="faq-list" data-reveal style={{ "--reveal-delay": "90ms" } as React.CSSProperties}>
            {faqs.map(([question, answer], index) => (
              <details key={question} open={index === 0}>
                <summary>
                  {question}
                  <span>+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ── 9. CLOSING EXECUTIVE CTA ────────────────────────────── */}
        <section className="public-closing-cta" data-reveal>
          <div className="public-container">
            <div className="closing-cta-box">
              <div className="closing-cta-copy">
                <span className="public-eyebrow">خطوتك التالية تبدأ هنا</span>
                <h2>شاهد كيف تعمل مدرستك على منظومة ERP واحدة بوضوح كامل.</h2>
                <p>
                  جرّب النظام الحي ببيانات واقعية الآن أو احجز عرضًا مخصصًا لمدير المدرسة والفريق المالي والأكاديمي.
                </p>
              </div>
              <div className="closing-cta-actions">
                <BookingTrigger className="public-button public-button-light">
                  احجز عرضًا لمدرستك
                </BookingTrigger>
                <Link href="/erp" className="public-button public-button-ghost">
                  استكشف النظام الحي
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
