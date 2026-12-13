"use client";

import Link from "next/link";
import { Check, Users } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import BookingTrigger from "@/components/BookingTrigger";
import { formatMoney, getCurrencyConfig } from "@/data/edubridgeData";
import { useErp } from "@/context/ErpContext";

const plans = [
  { title: "الانطلاقة", branches: "لفرع واحد", web: 590, apps: 990, description: "للمدارس التي تبدأ تنظيم عملياتها الأكاديمية والمالية.", featured: false, features: ["القبول وسجل الطالب والحضور", "الرسوم والفواتير الإلكترونية", "بوابتا المعلم والأسرة", "هوية المدرسة وإعداداتها"] },
  { title: "المتكاملة", branches: "حتى 3 فروع", web: 1190, apps: 1890, description: "مساحات متصلة للمدارس الخاصة والدولية متعددة الفروع.", featured: true, features: ["كل ما في باقة الانطلاقة", "الموارد البشرية والرواتب", "المخازن والمكتبة والصيانة", "النقل والتقارير التشغيلية"] },
  { title: "المجموعات", branches: "حسب هيكل المجموعة", web: null, apps: null, description: "إدارة ومتابعة مركزية للمجموعات التعليمية.", featured: false, features: ["كل مزايا الباقة المتكاملة", "لوحة أداء موحدة للفروع", "صلاحيات وإعدادات متعددة الجهات", "تخطيط تكامل مخصص"] },
];

export default function PricingPage() {
  const { currency } = useErp();
  const currencyConfig = getCurrencyConfig(currency);
  return (
    <PublicShell>
      <div className="marketing-v2 pricing-page">
        <section className="pricing-hero">
          <div className="public-container">
            <span className="public-eyebrow">خطط مرنة حسب احتياج المدرسة</span>
            <h1>ابدأ بالمساحة التي تحتاجها.<br /><span>وتوسّع عندما تكون جاهزًا.</span></h1>
            <p>اختر تجربة النظام السحابي أو أضف تطبيقات الجوال. الأسعار المعروضة إرشادية قبل تحديد تفاصيل المدرسة.</p>
            <div className="pricing-includes">
              <span><Users size={16} /> الطلاب والمستخدمون غير محدودين</span>
              <span>البلد والعملة الحالية: {currencyConfig.country} · {currency}</span>
            </div>
          </div>
        </section>
        <section className="public-container pricing-plans-grid">
          {plans.map((plan) => (
            <article className={`pricing-public-card ${plan.featured ? "is-featured" : ""}`} key={plan.title}>
              <div className="pricing-public-top"><span>{plan.branches}</span>{plan.featured && <b>الأكثر اختيارًا</b>}</div>
              <h2>{plan.title}</h2>
              <p>{plan.description}</p>
              <div className="pricing-public-price">
                {plan.web === null ? <strong>تواصل معنا</strong> : <><strong>{formatMoney(plan.web, currency)}</strong><span>شهريًا · النظام السحابي</span><small>مع تطبيقات الجوال: {formatMoney(plan.apps ?? 0, currency)} شهريًا</small></>}
              </div>
              <ul>{plan.features.map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}</ul>
              {plan.web === null
                ? <BookingTrigger className="public-button public-button-primary">تواصل لتحديد الخطة</BookingTrigger>
                : <Link href="/erp" className={`public-button ${plan.featured ? "public-button-primary" : "public-button-secondary"}`}>استكشف النظام</Link>}
            </article>
          ))}
        </section>
        <div className="pricing-bottom-note public-container">
          <span>هل تحتاج مقارنة تفصيلية؟</span>
          <Link href="/features">راجع الوحدات المتاحة</Link>
        </div>
      </div>
    </PublicShell>
  );
}
