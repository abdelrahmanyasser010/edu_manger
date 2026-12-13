import type { Metadata } from "next";
import PublicLandingPage from "@/components/PublicLandingPage";

export const metadata: Metadata = {
  title: "نظام إدارة المدارس والمجموعات التعليمية",
  description: "نظام ERP تعليمي يربط شؤون الطلاب والمالية والموارد البشرية والبوابات المدرسية في مساحة واحدة.",
};

export default function HomePage() {
  return <PublicLandingPage />;
}
