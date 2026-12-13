import type { ReactNode } from "react";
import DemoBookingModal from "@/components/DemoBookingModal";
import PublicFooter from "@/components/PublicFooter";
import PublicNavbar from "@/components/PublicNavbar";
import StickyDemoBar from "@/components/StickyDemoBar";

export default function PublicShell({ children }: { children: ReactNode }) {
  return <><PublicNavbar /><main className="public-main">{children}</main><PublicFooter /><StickyDemoBar /><DemoBookingModal /></>;
}
