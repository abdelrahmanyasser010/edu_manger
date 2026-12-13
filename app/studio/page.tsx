"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ErpSidebar from "@/components/ErpSidebar";
import ErpHeader from "@/components/ErpHeader";
import SchoolBrandingCustomizer from "@/components/SchoolBrandingCustomizer";

export default function AppearanceSettingsStudioPage() {
  return (
    <div className="dashboard-shell">
      <ErpSidebar />
      <div className="main-content">
        <ErpHeader title="الهوية والمظهر والعملة" />
        <main className="page-body">
          <div className="erp-page-head">
            <div>
              <h1 className="erp-page-title">تخصيص مظهر المدرسة والعملة والخطوط</h1>
              <p className="erp-page-sub">
                تُطبق اختياراتك فورًا على كافة شاشات EduBridge (متاحة أيضًا من قسم الإعدادات)
              </p>
            </div>
            <Link href="/erp" className="btn btn-dark btn-sm">
              <span>العودة للوحة القيادة</span>
              <ArrowLeft size={14} />
            </Link>
          </div>
          <SchoolBrandingCustomizer />
        </main>
      </div>
    </div>
  );
}
