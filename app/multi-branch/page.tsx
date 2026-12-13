import type { Metadata } from "next";
import PublicInfoPage from "@/components/PublicInfoPage";

export const metadata: Metadata = { title: "إدارة الفروع والمجموعات" };

export default function MultiBranchPage() {
  return <PublicInfoPage pageKey="branches" />;
}
