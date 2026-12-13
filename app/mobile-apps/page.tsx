import type { Metadata } from "next";
import PublicInfoPage from "@/components/PublicInfoPage";

export const metadata: Metadata = { title: "تطبيقات الجوال" };

export default function MobileAppsPage() {
  return <PublicInfoPage pageKey="mobile" />;
}
