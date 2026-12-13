import Link from "next/link";
import { BadgeCheck, Building2, Check, Cloud, Globe2, Smartphone, Users } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import BookingTrigger from "@/components/BookingTrigger";

export type InfoPageKey = "mobile" | "branches" | "integrations";

const pageContent = {
  mobile: {
    eyebrow: "مساحة المدرسة في متناول الفريق",
    title: <>تجربة مدرسية<br /><span>تتحرك مع يومك.</span></>,
    description: "تابع المهام والمعلومات الأساسية عبر واجهات متوافقة مع الجوال، مع تجربة تناسب الإدارة والمعلمين والأسر.",
    icon: Smartphone,
    benefits: ["لوحات واضحة على الشاشات الصغيرة", "متابعة الإشعارات والمعلومات المنشورة", "تجربة متسقة مع مساحات النظام"],
    steps: [["للإدارة", "راجع مؤشرات العمل والمهام اليومية."], ["للمعلم", "تابع الجدول والفصول والتقييمات."], ["للأسرة", "اطلع على التحديثات التي تعتمدها المدرسة."]],
    cta: "اعرض تجربة الجوال",
  },
  branches: {
    eyebrow: "إدارة المدارس والمجموعات",
    title: <>رؤية موحدة للفروع،<br /><span>ومساحة واضحة لكل مدرسة.</span></>,
    description: "تابع مؤشرات الفروع من منصة المجموعة، مع إعدادات وأدوار تساعد على حفظ استقلال العمل اليومي لكل جهة.",
    icon: Building2,
    benefits: ["ملخصات تشغيلية على مستوى المجموعة", "صلاحيات موزعة حسب الهيكل", "هوية وإعدادات لكل فرع"],
    steps: [["مجموعة المدارس", "تابع الصورة العامة ومؤشرات الفروع."], ["إدارة الفرع", "اعمل ضمن بيانات المدرسة وصلاحياتها."], ["الفريق", "استخدم المساحات اليومية بحسب الدور."]],
    cta: "اعرض إدارة الفروع",
  },
  integrations: {
    eyebrow: "الربط مع خدمات وأنظمة أخرى",
    title: <>هل تحتاج المدرسة إلى<br /><span>ربط خدمات أخرى؟</span></>,
    description: "تعرف على أمثلة للخدمات التي قد تحتاج المدرسة إلى ربطها بـ EduBridge، مثل الدفع والفوترة والرسائل. هذه الصفحة للتعريف فقط ولا تفعّل اتصالًا مباشرًا؛ نراجع توفر الربط ومتطلباته مع فريقك.",
    icon: Globe2,
    benefits: ["خدمات الفوترة والدفع", "نقل بيانات تعليمية عند توفر الربط", "إرسال الرسائل والتنبيهات"],
    steps: [["حدد الخدمة", "ما الخدمة التي يستخدمها فريق المدرسة؟"], ["تأكد من توفر الربط", "نراجع إمكان الربط والبيانات المطلوبة."], ["اتفق على الخطوات", "نعرض المتطلبات والمدة قبل البدء."]],
    cta: "اسأل عن إمكانية الربط",
  },
} satisfies Record<InfoPageKey, {
  eyebrow: string; title: React.ReactNode; description: string; icon: typeof Smartphone;
  benefits: string[]; steps: [string, string][]; cta: string;
}>;

export default function PublicInfoPage({ pageKey }: { pageKey: InfoPageKey }) {
  const page = pageContent[pageKey];
  const Icon = page.icon;
  return (
    <PublicShell>
      <div className={`marketing-v2 info-page info-page-${pageKey}`}>
        <section className="info-hero"><div className="public-container info-hero-grid"><div><span className="public-eyebrow">{page.eyebrow}</span><h1>{page.title}</h1><p>{page.description}</p><div className="public-hero-actions"><BookingTrigger className="public-button public-button-primary">{page.cta}</BookingTrigger><Link href="/features" className="public-button public-button-secondary">جولة الوحدات</Link></div></div><div className="info-hero-art"><div className="info-art-glow" /><div className="info-main-card"><span><Icon size={26} /></span><strong>{pageKey === "branches" ? "لوحة المجموعة" : pageKey === "mobile" ? "تجربة المدرسة" : "خيارات الربط"}</strong><small>EduBridge · مساحة تشغيلية</small><div className="info-card-line long" /><div className="info-card-line" /><div className="info-card-row"><i /><i /><i /></div><div className="info-card-footer"><BadgeCheck size={16} /><span>مرتبطة بسياق المدرسة</span></div></div><div className="info-floating-badge"><Check size={17} /> متابعة مترابطة</div></div></div></section>
        <section className="public-container info-benefits"><div className="section-heading-centered"><span className="public-eyebrow">مصممة لتناسب فريق المدرسة</span><h2>كل دور يرى ما يحتاجه</h2></div><div className="info-benefit-grid">{page.benefits.map((benefit, index) => <article key={benefit}><span className="info-benefit-index">0{index + 1}</span><Check size={17} /><strong>{benefit}</strong></article>)}</div></section>
        <section className="info-steps-band"><div className="public-container"><div className="section-heading-row section-heading-light"><div><span className="public-eyebrow">كيف تبدأ</span><h2>خطوات واضحة من أول يوم</h2></div><Cloud size={34} /></div><div className="info-step-grid">{page.steps.map(([title, text], index) => <article key={title}><span>{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>
        <section className="info-bottom-cta public-container"><div><span className="public-eyebrow">اعرف ما يناسب مدرستك</span><h2>دعنا نرتب عرضًا يناسب احتياج فريقك.</h2><p>ابدأ بمحادثة قصيرة حول مساحة المدرسة والفروع والخدمات التي تستخدمها.</p></div><BookingTrigger className="public-button public-button-primary">احجز عرضًا</BookingTrigger></section>
      </div>
    </PublicShell>
  );
}
