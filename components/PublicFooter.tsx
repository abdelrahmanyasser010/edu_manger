import Image from "next/image";
import Link from "next/link";

const footerColumns = [
  { title: "المنتج", links: [["جولة الوحدات", "/features"], ["الأسعار", "/pricing"], ["تطبيقات الجوال", "/mobile-apps"], ["الربط مع خدمات أخرى", "/integrations"]] },
  { title: "الحلول", links: [["المدارس", "/features"], ["المجموعات التعليمية", "/multi-branch"], ["إدارة الفروع", "/multi-branch"], ["التحليلات والتقارير", "/erp/reports"]] },
  { title: "البوابات المباشرة", links: [["النظام الإداري", "/erp"], ["بوابة المعلم", "/portal/teacher"], ["بوابة الأسرة", "/portal/family"], ["منصة المجموعة", "/platform"]] },
  { title: "خدمات المدرسة في السعودية", links: [["الفوترة الإلكترونية", "/erp/e-invoicing"], ["الرواتب والتأمينات", "/erp/hr"], ["الرسوم والمحاسبة", "/erp/finance"], ["الأمان والصلاحيات", "/erp/security"]] },
] as const;

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-main">
        <div className="public-footer-brand">
          <Link href="/" className="public-brand"><Image src="/edubridge-mark.png" width={128} height={94} alt="" /><span><strong>EduBridge</strong><small>إدارة تعليمية مترابطة</small></span></Link>
          <p>منظومة واحدة تربط الإدارة المدرسية بالتعلم والتواصل اليومي.</p>
        </div>
        {footerColumns.map((column) => <nav key={column.title} aria-label={column.title}><h3>{column.title}</h3>{column.links.map(([label, href]) => <Link href={href} key={`${label}-${href}`}>{label}</Link>)}</nav>)}
      </div>
      <div className="public-footer-bottom"><span>© {new Date().getFullYear()} EduBridge</span><span>مصممة لتناسب احتياجات المدارس والمجموعات التعليمية.</span></div>
    </footer>
  );
}
