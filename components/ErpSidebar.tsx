"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Banknote,
  BookOpen,
  Bot,
  Bus,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Gauge,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  Library,
  Megaphone,
  Package,
  PanelRightClose,
  PanelRightOpen,
  Receipt,
  Settings,
  ShieldCheck,
  UserRoundCog,
  Users,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { ROLE_DEFINITIONS } from "@/data/edubridgeData";

type NavEntry = {
  key: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  permission?: string;
  permissions?: string[];
  roles?: string[];
  badge?: "expenses" | "ai";
  hint?: string;
};

type NavGroup = {
  key: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  entries: NavEntry[];
};

const ERP_NAV_GROUPS: NavGroup[] = [
  {
    key: "overview",
    label: "نظرة عامة",
    icon: LayoutDashboard,
    entries: [
      { key: "dashboard", label: "لوحة القيادة", href: "/erp", icon: Gauge, permission: "dashboard.summary" },
    ],
  },
  {
    key: "academic",
    label: "الشؤون التعليمية",
    icon: GraduationCap,
    entries: [
      { key: "students", label: "دليل الطلاب وملف 360", href: "/erp/students", icon: Users, permission: "students.directory" },
      { key: "admissions", label: "طلبات القبول", href: "/erp/admissions", icon: FileCheck2, permission: "admissions.pipeline" },
      { key: "summons", label: "استدعاءات أولياء الأمور", href: "/erp/summons", icon: Megaphone, permission: "operations.summons" },
      { key: "behavior", label: "السلوك والخطط العلاجية", href: "/erp/behavior", icon: Activity, permission: "behavior.notes" },
      { key: "clinic", label: "العيادة الصحية", href: "/erp/health", icon: HeartPulse, permission: "health.clinic" },
      { key: "attendance", label: "الحضور والبوابة", href: "/erp/attendance", icon: ClipboardCheck, permission: "attendance.students" },
      { key: "timetable", label: "الجداول والبدلاء", href: "/erp/timetable", icon: CalendarDays, permission: "schedule.timetable" },
      { key: "grades", label: "الدرجات والكنترول", href: "/erp/grades", icon: FileText, permission: "grades.entry" },
      { key: "lms", label: "الواجبات والتعلّم", href: "/erp/lms", icon: BookOpen, permission: "lms.assignments" },
    ],
  },
  {
    key: "finance",
    label: "الشؤون المالية",
    icon: Wallet,
    entries: [
      { key: "fees", label: "الرسوم والفواتير", href: "/erp/fees", permission: "finance.invoices", icon: Banknote },
      { key: "zatca", label: "الفوترة الإلكترونية", href: "/erp/e-invoicing", permission: "finance.zatca_einvoice", icon: Receipt },
      { key: "cheques", label: "حافظة الشيكات", href: "/erp/cheques", permission: "finance.cheques", icon: FileCheck2 },
      { key: "ledger", label: "المحاسبة والمصروفات", href: "/erp/accounting", permissions: ["accounting.gl_journals", "accounting.expenses"], icon: Banknote },
      { key: "financial-reports", label: "ربحية الفروع والتقارير", href: "/erp/reports", permissions: ["dashboard.branch_pnl", "reports.financial"], icon: Activity },
    ],
  },
  {
    key: "hr",
    label: "الموارد البشرية",
    icon: UserRoundCog,
    entries: [
      { key: "payroll", label: "الرواتب والتأمينات", href: "/erp/hr?tab=payroll", permission: "hr.payroll_payrun", icon: Wallet },
      { key: "hr-compliance", label: "الإقامات والإجازات ونهاية الخدمة", href: "/erp/hr?tab=compliance", permissions: ["hr.iqama_alerts", "hr.leaves", "hr.eosb_calc"], icon: ShieldCheck },
      { key: "performance", label: "تقييم الأداء", href: "/erp/hr?tab=performance", permission: "hr.performance", icon: Activity },
    ],
  },
  {
    key: "operations",
    label: "تشغيل المدرسة",
    icon: Package,
    entries: [
      { key: "inventory", label: "المخزون وأوامر الشراء", href: "/erp/store", permissions: ["store.inventory", "procurement.requests", "procurement.po_receive"], icon: Package },
      { key: "maintenance", label: "الصيانة والأصول", href: "/erp/maintenance", permission: "maintenance.assets", icon: Wrench },
      { key: "library", label: "المكتبة والاستعارة", href: "/erp/library", permission: "library.catalog_loans", icon: Library },
      { key: "transport", label: "النقل والحافلات", href: "/erp/transport", permission: "transport.routes", icon: Bus },
      { key: "driver-context", label: "تطبيق السائق ومشرفة الحافلة", href: "/erp/transport?context=app%3Atransport", permission: "transport.driver_app", icon: Bus },
      { key: "communications", label: "التواصل والتعاميم", href: "/erp/comms", permission: "comms.broadcasts", icon: Megaphone },
    ],
  },
  {
    key: "governance",
    label: "إدارة المدرسة",
    icon: Settings,
    entries: [
      { key: "canvas", label: "مخطط المدرسة ومرافقها", href: "/erp/canvas", permission: "settings.configurator_canvas", icon: Activity },
      { key: "setup", label: "إعداد المدرسة", href: "/erp/setup", roles: ["school_director", "super_admin"], icon: Settings },
      { key: "rbac", label: "الصلاحيات والجلسات", href: "/erp/security", permission: "settings.rbac_matrix", icon: ShieldCheck },
      { key: "branding", label: "الهوية وإعدادات المدرسة", href: "/erp/settings", permission: "settings.branding", icon: Settings },
      { key: "family", label: "إعدادات بوابة الأسرة", href: "/erp/settings?tab=family", permission: "settings.family_toggles", icon: Users },
      { key: "ai-governance", label: "مراجعة الاقتراحات", href: "/erp/ai-agent", permissions: ["ai.approvals_governance", "ai.assistant_chat"], icon: Bot, badge: "ai" },
    ],
  },
];

function canAccessEntry(
  entry: NavEntry,
  roleId: string,
  permissions: Record<string, string>
) {
  if (entry.roles) return entry.roles.includes(roleId);
  const required = entry.permissions ?? (entry.permission ? [entry.permission] : []);
  return required.some((key) => permissions[key] && permissions[key] !== "none");
}

function hrefParts(href: string) {
  const [path, query] = href.split("?");
  return { path, query: query ? `?${query}` : "" };
}

export default function ErpSidebar() {
  const pathname = usePathname();
  const {
    state,
    activeRole,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    setAiDrawerOpen,
  } = useErp();
  const [currentSearch, setCurrentSearch] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const syncSearch = () => setCurrentSearch(window.location.search);
    syncSearch();
    window.addEventListener("popstate", syncSearch);
    return () => window.removeEventListener("popstate", syncSearch);
  }, [pathname]);

  const rolePermissions = state.rolePermissionsMatrix[activeRole] ?? {};
  const visibleGroups = useMemo(
    () => ERP_NAV_GROUPS.map((group) => ({
      ...group,
      entries: group.entries.filter((entry) => canAccessEntry(entry, activeRole, rolePermissions)),
    })).filter((group) => group.entries.length > 0),
    [activeRole, rolePermissions]
  );
  const isEntryActive = (href: string) => {
    const { path, query } = hrefParts(href);
    if (pathname !== path) return false;
    return query ? currentSearch === query : !currentSearch;
  };
  const activeGroup = visibleGroups.find((group) => group.entries.some((entry) => isEntryActive(entry.href)))?.key;

  useEffect(() => {
    if (activeGroup) setExpandedGroups((current) => ({ ...current, [activeGroup]: true }));
  }, [activeGroup]);

  const pendingAi = state.aiApprovals.filter((approval) => approval.status === "بانتظار الموافقة").length;
  const pendingExpenses = state.expenses.filter((expense) => expense.status === "بانتظار الاعتماد").length;
  const currentRole = ROLE_DEFINITIONS.find((role) => role.id === activeRole) ?? ROLE_DEFINITIONS[0];

  return (
    <>
      {mobileMenuOpen && (
        <button
          type="button"
          className="erp-sidebar-scrim"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="إغلاق قائمة التنقل"
        />
      )}

      <aside className={`erp-sidebar ${sidebarCollapsed ? "is-collapsed" : ""} ${mobileMenuOpen ? "open" : ""}`} aria-label="التنقل الرئيسي">
        <div className="erp-sidebar-top">
          <Link href="/erp" className="erp-brand-lockup" title="EduBridge ERP">
            <span className="erp-brand-logo"><img src="/edubridge-logo.png" alt="" /></span>
            <span className="erp-brand-copy">
              <strong>EduBridge</strong>
              <small>School ERP</small>
            </span>
          </Link>
          <button
            type="button"
            className="erp-sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "توسيع القائمة" : "طي القائمة"}
            title={sidebarCollapsed ? "توسيع القائمة" : "طي القائمة"}
          >
            {sidebarCollapsed ? <PanelRightOpen size={17} /> : <PanelRightClose size={17} />}
          </button>
          <button type="button" className="mobile-menu-btn erp-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="إغلاق القائمة">
            <X size={17} />
          </button>
        </div>

        <div className="erp-sidebar-school">
          <span className="erp-school-mark"><GraduationCap size={16} /></span>
          <span className="erp-school-copy">
            <strong>{state.schoolDisplayName}</strong>
            <small>{state.schoolTagline}</small>
          </span>
        </div>

        <nav className="erp-sidebar-nav" aria-label="وحدات EduBridge">
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            const expanded = !!expandedGroups[group.key];
            return (
              <section className={`erp-nav-group ${expanded ? "expanded" : ""}`} key={group.key}>
                <button
                  type="button"
                  className="erp-nav-group-toggle"
                  onClick={() => setExpandedGroups((current) => ({ ...current, [group.key]: !current[group.key] }))}
                  aria-expanded={expanded}
                  title={group.label}
                >
                  <GroupIcon size={15} />
                  <span>{group.label}</span>
                  <ChevronDown size={14} className="erp-nav-chevron" />
                </button>
                <div className="erp-nav-group-items">
                  {group.entries.map((entry) => {
                    const Icon = entry.icon;
                    const active = isEntryActive(entry.href);
                    const badge = entry.badge === "expenses" ? pendingExpenses : entry.badge === "ai" ? pendingAi : 0;
                    const { query } = hrefParts(entry.href);
                    return (
                      <Link
                        key={entry.key}
                        href={entry.href}
                        onClick={() => {
                          setCurrentSearch(query);
                          const queryTab = new URLSearchParams(query).get("tab");
                          if (queryTab) window.dispatchEvent(new CustomEvent("erp:tab-change", { detail: queryTab }));
                          setMobileMenuOpen(false);
                        }}
                        className={`erp-nav-link ${active ? "active" : ""}`}
                        aria-current={active ? "page" : undefined}
                        title={entry.hint ? `${entry.label} · ${entry.hint}` : entry.label}
                      >
                        <Icon size={16} />
                        <span className="erp-nav-link-copy">{entry.label}</span>
                        {entry.hint && <span className="erp-nav-hint">{entry.hint}</span>}
                        {badge > 0 && <span className="erp-nav-badge">{badge}</span>}
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </nav>

        <div className="erp-sidebar-bottom">
          <button type="button" className="erp-sidebar-ai" onClick={() => setAiDrawerOpen(true)} title="مساعدة EduBridge">
            <Bot size={16} />
            <span>مساعد النظام</span>
            {pendingAi > 0 && <b>{pendingAi}</b>}
          </button>
          {activeRole === "transport_supervisor" && (
            <div className="erp-context-pill"><Bus size={13} /><span>مساحة تطبيق النقل المدرسي</span></div>
          )}
          <div className="erp-role-summary" title={`${currentRole.label} — ${currentRole.scope}`}>
            <span className="erp-role-avatar"><UserRoundCog size={16} /></span>
            <span className="erp-role-copy"><strong>{currentRole.shortLabel}</strong><small>{currentRole.scope}</small></span>
          </div>
        </div>
      </aside>
    </>
  );
}
