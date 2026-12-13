import type { Metadata } from "next";
import PricingPage from "@/components/PricingPage";

export const metadata: Metadata = { title: "الأسعار والباقات" };

export default function PricingRoute() {
  return <PricingPage />;
}
