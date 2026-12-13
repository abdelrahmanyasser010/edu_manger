"use client";

import React from "react";
import Link from "next/link";
import { Building2, Cpu, Database, MessageSquare, Palette, ShieldCheck } from "lucide-react";
import ErpSidebar from "@/components/ErpSidebar";
import ErpHeader from "@/components/ErpHeader";
import { useErp } from "@/context/ErpContext";
import { THEME_OPTIONS, ThemeChoice } from "@/data/edubridgeData";

export default function SuperAdminPlatformPage() {
  const {
    state,
    themeChoice,
    setThemeChoice,
    sidebarTone,
    setSidebarTone,
    setPlatformTenantTheme,
    pushToast,
  } = useErp();

  const totalStudents = state.tenants.reduce((s, t) => s + t.students, 0);
  const totalBranches = state.tenants.reduce((s, t) => s + t.branches, 0);
  const totalWhatsapp = state.tenants.reduce((s, t) => s + t.whatsappSent, 0);

  return (
    <div className="dashboard-shell">
      <ErpSidebar />
      <div className="main-content">
        <ErpHeader title="إدارة المنصة (Super Admin)" />

        <main className="page-body" style={{ display: "grid", gap: 18 }}>
          <div className="erp-page-head" style={{ marginBottom: 0 }}>
            <div>
              <h1 className="erp-page-title">مركز إدارة المنصة والمدارس المشتركة</h1>
              <p className="erp-page-sub">
                إدارة المدارس والباقات والهوية، وتحديد حدود استخدام المساعد والواتساب لكل مدرسة
              </p>
            </div>
            <Link href="/erp" className="btn btn-dark btn-sm">
              دخول لوحة المدرسة النشطة
            </Link>
          </div>

          <section className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">المؤسسات المشتركة</span>
                <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
                  <Building2 size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{state.tenants.length} مجموعات</div>
              <span className="kpi-sub">{totalBranches} فروع · {totalStudents.toLocaleString("en-US")} طالب</span>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">عزل قواعد البيانات</span>
                <span className="kpi-icon" style={{ background: "var(--accent-50)", color: "var(--accent)" }}>
                  <Database size={18} />
                </span>
              </div>
              <div className="kpi-value">100% معزول</div>
              <span className="kpi-sub">نسخ احتياطي لحظي لكل مؤسسة</span>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">استهلاك رسائل واتساب</span>
                <span className="kpi-icon" style={{ background: "var(--warning-50)", color: "var(--warning)" }}>
                  <MessageSquare size={18} />
                </span>
              </div>
              <div className="kpi-value num-ltr">{totalWhatsapp.toLocaleString("en-US")}</div>
              <span className="kpi-sub">مراقبة السقف الشهري مفعّلة</span>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">أمان المنصة والتدقيق</span>
                <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
                  <ShieldCheck size={18} />
                </span>
              </div>
              <div className="kpi-value">نشط ومحمي</div>
              <span className="kpi-sub">دخول الدعم الفني بموافقة المدرسة فقط</span>
            </div>
          </section>

          {/* Super Admin Platform-Wide Default Theme Control */}
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">ألوان الواجهة الافتراضية للمنصة</div>
                <div className="card-subtitle">اختيار الشكل الافتراضي للمدارس الجديدة، مع إمكانية تغييره لكل مدرسة.</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setSidebarTone("dark")}
                  className={`btn btn-sm ${sidebarTone === "dark" ? "btn-dark" : "btn-outline"}`}
                >
                  النمط الداكن الافتراضي
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarTone("light")}
                  className={`btn btn-sm ${sidebarTone === "light" ? "btn-dark" : "btn-outline"}`}
                >
                  النمط الفاتح
                </button>
              </div>
            </div>
            <div className="card-body" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {THEME_OPTIONS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setThemeChoice(t.key);
                    pushToast("تحديث الهوية الافتراضية", `تم ضبط (${t.name}) كتيار بصري للمنصة.`, "success");
                  }}
                  className={`btn btn-sm ${themeChoice === t.key ? "btn-primary" : "btn-outline"}`}
                >
                  <Palette size={13} /> {t.name}
                </button>
              ))}
            </div>
          </section>

          {/* Tenants Table */}
          <section className="card">
            <div className="card-header">
              <div>
                <div className="card-title">دليل المدارس والمجموعات المشتركة</div>
                <div className="card-subtitle">إدارة الباقات والعملة والهوية وحد استخدام المساعد لكل مدرسة</div>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>المؤسسة والنطاق</th>
                    <th>الدولة والعملة</th>
                    <th>الباقة والحجم</th>
                    <th>استخدام المساعد</th>
                    <th>ألوان المدرسة</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {state.tenants.map((ten) => (
                    <tr key={ten.id}>
                      <td>
                        <strong>{ten.name}</strong>
                        <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          {ten.subdomain}
                        </div>
                      </td>
                      <td>
                        {ten.country} · <span className="num-ltr" style={{ fontWeight: 700 }}>{ten.currency}</span>
                      </td>
                      <td>
                        <span className="badge badge-blue">{ten.plan}</span>
                        <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 3 }}>
                          {ten.branches} فروع · {ten.students.toLocaleString("en-US")} طالب
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
                          <Cpu size={14} color="var(--primary)" />
                          <strong className="num-ltr">{ten.aiUsagePct}%</strong>
                        </div>
                      </td>
                      <td>
                        <select
                          className="select-control"
                          style={{ height: 32, fontSize: "calc(11.8px * var(--ui-font-scale, 1))", width: 170 }}
                          value={ten.defaultTheme}
                          onChange={(e) => setPlatformTenantTheme(ten.id, e.target.value as ThemeChoice)}
                        >
                          {THEME_OPTIONS.map((t) => (
                            <option key={t.key} value={t.key}>{t.name}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${ten.status === "نشط" ? "badge-green" : "badge-orange"}`}>
                          {ten.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
