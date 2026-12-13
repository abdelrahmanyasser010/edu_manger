import type { Metadata } from "next";
import PublicFeaturesPage from "@/components/PublicFeaturesPage";

export const metadata: Metadata = {
  title: "الوحدات",
  description: "استكشف وحدات نظام EduBridge لإدارة المدارس والمجموعات التعليمية.",
};

export default function FeaturesPage() {
  return <PublicFeaturesPage />;
}
