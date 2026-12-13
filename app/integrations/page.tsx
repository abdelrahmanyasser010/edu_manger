import type { Metadata } from "next";
import PublicInfoPage from "@/components/PublicInfoPage";

export const metadata: Metadata = { title: "الربط مع خدمات أخرى" };

export default function IntegrationsPage() {
  return <PublicInfoPage pageKey="integrations" />;
}
