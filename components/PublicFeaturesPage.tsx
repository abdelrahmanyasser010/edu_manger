"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3, BookOpenCheck, Building2, Bus, CalendarCheck2,
  ClipboardList, FileText, GraduationCap, HeartPulse, LibraryBig, LockKeyhole,
  MessageSquareText, PackageCheck, Search, ShieldCheck, Sparkles, UserRoundCog,
  Users, WalletCards, X, type LucideIcon,
} from "lucide-react";
import PublicShell from "@/components/PublicShell";

const groups = ["الكل", "التعلم والطلاب", "المالية والإدارة", "التشغيل والتواصل", "الأمان والتحليلات"] as const;
type Group = (typeof groups)[number];
type Feature = { title: string; group: Exclude<Group, "الكل">; description: string; icon: LucideIcon; href: string; bullets: [string, string, string] };

const features: Feature[] = [
  { title: "ملفات الطلاب 360", group: "التعلم والطلاب", description: "سجل موحد يربط بيانات الطالب والأسرة بالرحلة الدراسية.", icon: GraduationCap, href: "/erp/students", bullets: ["ملف الطالب والاتصال بالأسرة", "سجل الانتقال والتسجيل", "عرض المعلومات بحسب الصلاحية"] },
  { title: "القبول والتسجيل", group: "التعلم والطلاب", description: "تابع الطلب من الاستفسار الأول حتى تثبيت المقعد.", icon: ClipboardList, href: "/erp/admissions", bullets: ["قوائم الطلبات وحالاتها", "مراجعة بيانات المتقدم", "ربط القبول بسجل الطالب"] },
  { title: "الحضور والبوابة", group: "التعلم والطلاب", description: "سجل الحضور اليومي وإجراءات البوابة في مساحة واحدة.", icon: CalendarCheck2, href: "/erp/attendance", bullets: ["تسجيل ومراجعة الحضور", "متابعة الحالات المتكررة", "إظهار التنبيهات للجهة المناسبة"] },
  { title: "الجداول والبدلاء", group: "التعلم والطلاب", description: "نظم الجداول المدرسية وتغييرات الحصص اليومية.", icon: BookOpenCheck, href: "/erp/timetable", bullets: ["جداول الفصول والمعلمين", "تغطية الحصص البديلة", "عرض التغييرات اليومية"] },
  { title: "الدرجات والكنترول", group: "التعلم والطلاب", description: "أدخل التقييمات وراجع اعتماد النتائج قبل نشرها.", icon: FileText, href: "/erp/grades", bullets: ["إدخال ومراجعة الدرجات", "حالة اعتماد النتائج", "سجل التقارير والشهادات"] },
  { title: "التكليفات وLMS", group: "التعلم والطلاب", description: "نظم التكليفات التعليمية وتابع حالة الإنجاز.", icon: BookOpenCheck, href: "/erp/lms", bullets: ["نشر التكليفات والموارد", "متابعة التسليم", "تنظيم المهام حسب الفصل"] },
  { title: "الاستدعاءات", group: "التعلم والطلاب", description: "وثّق مواعيد التواصل والاجتماعات مع أولياء الأمور.", icon: MessageSquareText, href: "/erp/summons", bullets: ["سبب وتفاصيل الموعد", "تحديث حالة المتابعة", "سجل التواصل المرتبط بالطالب"] },
  { title: "السلوك والخطط", group: "التعلم والطلاب", description: "سجل الملاحظات وخطط الدعم الطلابي ومراجعتها.", icon: ShieldCheck, href: "/erp/behavior", bullets: ["تدوين الملاحظات", "ربط التوصيات بخطة متابعة", "حصر الحالات بحسب الحالة"] },
  { title: "العيادة الصحية", group: "التعلم والطلاب", description: "احتفظ بسجل الزيارات والتنبيهات الصحية للطلاب.", icon: HeartPulse, href: "/erp/health", bullets: ["بيانات الزيارة الصحية", "متابعة الأعذار الطبية", "عرض المعلومات بصلاحيات مناسبة"] },
  { title: "الرسوم والأقساط", group: "المالية والإدارة", description: "تابع رسوم الطلاب والأقساط والمدفوعات المستحقة.", icon: WalletCards, href: "/erp/fees", bullets: ["جدولة الرسوم والأقساط", "كشف المبالغ المستحقة", "تحديث حالة السداد"] },
  { title: "الفوترة الإلكترونية", group: "المالية والإدارة", description: "جهز الفواتير وسجل حالتها ضمن مسار المدرسة المالي.", icon: FileText, href: "/erp/e-invoicing", bullets: ["قوالب الفواتير", "متابعة الإشعارات الدائنة", "سجل العمليات المالية"] },
  { title: "المحاسبة والأستاذ العام", group: "المالية والإدارة", description: "اربط المصروفات والإيرادات بقيود واضحة وتقارير قابلة للمراجعة.", icon: WalletCards, href: "/erp/accounting", bullets: ["قيود يومية مزدوجة", "حسابات ومراكز تكلفة", "تقارير الإيرادات والمصروفات"] },
  { title: "حافظة الشيكات", group: "المالية والإدارة", description: "سجل الشيكات ومواعيد التحصيل وإجراءات المرتجع.", icon: FileText, href: "/erp/cheques", bullets: ["حالة الشيك وتاريخه", "متابعة التحصيل", "توثيق الشيكات المرتجعة"] },
  { title: "الموارد البشرية والرواتب", group: "المالية والإدارة", description: "أدر ملفات الفريق ومسيرات الرواتب والإجازات.", icon: UserRoundCog, href: "/erp/hr", bullets: ["ملفات الموظفين والعقود", "مسير الرواتب والحصص", "التأمينات وتحويل الرواتب ومكافأة نهاية الخدمة"] },
  { title: "المخازن والمشتريات", group: "المالية والإدارة", description: "راقب المخزون وطلبات الشراء المرتبطة باحتياج المدرسة.", icon: PackageCheck, href: "/erp/store", bullets: ["حركة الأصناف والكميات", "طلبات وأوامر الشراء", "ربط المصروفات بمركز التكلفة"] },
  { title: "المكتبة والإعارة", group: "التشغيل والتواصل", description: "نظم الكتب والنسخ المتاحة وحركة الاستعارة.", icon: LibraryBig, href: "/erp/library", bullets: ["فهرس الكتب والنسخ", "تسجيل الإعارة والإرجاع", "متابعة مواعيد الاستحقاق"] },
  { title: "الأصول والصيانة", group: "التشغيل والتواصل", description: "سجل الأصول وطلبات الصيانة وتكاليفها التشغيلية.", icon: PackageCheck, href: "/erp/maintenance", bullets: ["أوامر الصيانة ومراحلها", "قطع الغيار والتكلفة", "ربط التكلفة بالمبنى أو المركز"] },
  { title: "النقل والحافلات", group: "التشغيل والتواصل", description: "تابع خطوط السير والحافلات والاشتراكات وملاحظات التشغيل.", icon: Bus, href: "/erp/transport", bullets: ["الخطوط والمقاعد", "بيانات الحافلة والسائق", "متابعة التنبيهات التشغيلية"] },
  { title: "التواصل والإشعارات", group: "التشغيل والتواصل", description: "جهز رسائل وإشعارات موجهة للأسر والموظفين.", icon: MessageSquareText, href: "/erp/comms", bullets: ["إشعارات المدرسة", "اختيار الفئات المستهدفة", "سجل الرسائل والتنبيهات"] },
  { title: "بوابة الأسرة", group: "التشغيل والتواصل", description: "امنح الأسرة نافذة لمتابعة الطالب والخدمات المنشورة.", icon: Users, href: "/portal/family", bullets: ["الحضور والإشعارات", "الرسوم والفواتير", "المعلومات التي تنشرها المدرسة"] },
  { title: "بوابة المعلم", group: "التشغيل والتواصل", description: "مساحة يومية للمعلم للجدول والفصول والدرجات والتواصل.", icon: Users, href: "/portal/teacher", bullets: ["فصول وجدول المعلم", "الحضور والتقييمات", "إشعارات الفريق"] },
  { title: "إدارة الفروع", group: "التشغيل والتواصل", description: "اجمع متابعة الفروع مع إبقاء تفاصيل العمل لكل مدرسة.", icon: Building2, href: "/platform", bullets: ["مؤشرات مقارنة للفروع", "صلاحيات وفق الهيكل", "إعدادات وهوية لكل جهة"] },
  { title: "التقارير التشغيلية", group: "الأمان والتحليلات", description: "اقرأ مؤشرات المدرسة والفروع من لوحات وتقارير موحدة.", icon: BarChart3, href: "/erp/reports", bullets: ["تقارير تشغيلية ومالية", "مؤشرات بحسب الفرع", "عرض البيانات للفريق المعني"] },
  { title: "الهوية والإعدادات", group: "الأمان والتحليلات", description: "خصص إعدادات المدرسة والعملة والخط والسمات البصرية.", icon: Sparkles, href: "/erp/settings", bullets: ["ألوان وشعار المؤسسة", "خمسة خطوط وثلاثة أحجام", "إعدادات الفروع والعملة"] },
  { title: "مخطط المدرسة ومرافقها", group: "الأمان والتحليلات", description: "رتب الفصول والحافلات ومرافق المدرسة في مخطط واضح.", icon: Building2, href: "/erp/canvas", bullets: ["إضافة الفصول والمرافق", "ربط الفصول بالحافلات", "حفظ مخطط المدرسة"] },
  { title: "الأمان والصلاحيات", group: "الأمان والتحليلات", description: "وزع صلاحيات الوصول وتابع جلسات الأجهزة.", icon: LockKeyhole, href: "/erp/security", bullets: ["أدوار ومستويات وصول", "مراجعة جلسات الأجهزة", "تسجيل تغييرات الصلاحيات"] },
  { title: "مساعد النظام", group: "الأمان والتحليلات", description: "اسأل عن بيانات المدرسة وراجع المقترحات قبل تطبيقها.", icon: Sparkles, href: "/erp/ai-agent", bullets: ["تلخيص مؤشرات العمل", "اقتراح خطوات تالية", "مراجعتك قبل أي إجراء"] },
];

export default function PublicFeaturesPage() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group>("الكل");
  const [selected, setSelected] = useState<Feature | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const visibleFeatures = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ar");
    return features.filter((feature) => (group === "الكل" || feature.group === group) && (!normalized || `${feature.title} ${feature.description} ${feature.group}`.toLocaleLowerCase("ar").includes(normalized)));
  }, [group, query]);

  return (
    <PublicShell>
      <div className="marketing-v2 feature-catalog-page">
        <section className="feature-catalog-hero"><div className="public-container"><span className="public-eyebrow">جولة في المنظومة</span><h1>كل وحدة لها دور.<br /><span>وكل الأدوار مترابطة.</span></h1><p>استكشف وحدات EduBridge واختر ما تريد أن تراه داخل مساحة العمل.</p><label className="feature-search"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن وحدة أو إجراء..." aria-label="ابحث في وحدات النظام" />{query && <button type="button" onClick={() => setQuery("")} aria-label="مسح البحث"><X size={16} /></button>}</label><div className="feature-category-filters" role="group" aria-label="تصفية الوحدات">{groups.map((item) => <button type="button" key={item} className={group === item ? "is-active" : ""} aria-pressed={group === item} onClick={() => setGroup(item)}>{item}</button>)}</div><p className="feature-result-count" aria-live="polite">{visibleFeatures.length} وحدة</p></div></section>
        <section className="public-container feature-catalog-grid" aria-label="قائمة وحدات EduBridge">{visibleFeatures.map((feature) => { const Icon = feature.icon; return <button className="feature-catalog-card" type="button" key={feature.title} onClick={() => setSelected(feature)}><span className="feature-card-icon"><Icon size={20} /></span><span className="feature-card-group">{feature.group}</span><strong>{feature.title}</strong><p>{feature.description}</p><span className="feature-card-link">عرض التفاصيل</span></button>; })}{visibleFeatures.length === 0 && <div className="feature-empty"><Search size={23} /><strong>لم نعثر على وحدة بهذا الاسم</strong><span>جرّب كلمة بحث أخرى أو اختر تصنيفًا مختلفًا.</span></div>}</section>
      </div>
      {selected && <FeatureDetail feature={selected} onClose={() => setSelected(null)} />}
    </PublicShell>
  );
}

function FeatureDetail({ feature, onClose }: { feature: Feature; onClose: () => void }) {
  const Icon = feature.icon;
  return <div className="feature-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="feature-detail-modal" role="dialog" aria-modal="true" aria-labelledby="feature-modal-title"><button className="feature-modal-close" type="button" aria-label="إغلاق التفاصيل" onClick={onClose}><X size={19} /></button><span className="feature-card-icon"><Icon size={22} /></span><span className="feature-card-group">{feature.group}</span><h2 id="feature-modal-title">{feature.title}</h2><p>{feature.description}</p><h3>ما الذي يمكنك إنجازه؟</h3><ul>{feature.bullets.map((bullet) => <li key={bullet}><span>✓</span>{bullet}</li>)}</ul><Link href={feature.href} className="public-button public-button-primary" onClick={onClose}>افتح هذه المساحة في النظام</Link></section></div>;
}
