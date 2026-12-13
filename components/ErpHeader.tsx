"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Command,
  Menu,
  PanelRightClose,
  PanelRightOpen,
  Search,
  Shield,
  UserRound,
  X,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { ROLE_DEFINITIONS, RoleId } from "@/data/edubridgeData";
import FloatingAiAssistant from "@/components/FloatingAiAssistant";

interface ErpHeaderProps {
  title: string;
  subtitle?: string;
}

const SCREEN_DESTINATIONS = [
  { label: "لوحة القيادة", detail: "ملخص أداء المدرسة", href: "/erp", keywords: "dashboard نظرة عامة" },
  { label: "دليل الطلاب", detail: "ملفات الطلاب والربط العائلي", href: "/erp/students", keywords: "students طالب ملف" },
  { label: "طلبات القبول", detail: "مسار قبول وتسجيل الطلاب", href: "/erp/admissions", keywords: "admission قبول" },
  { label: "الحضور والبوابة", detail: "حضور الطلاب وأذونات الخروج", href: "/erp/attendance", keywords: "attendance gate" },
  { label: "الجدول والبدلاء", detail: "الجداول وكاشف التعارض", href: "/erp/timetable", keywords: "schedule timetable" },
  { label: "الدرجات والكنترول", detail: "التقييمات وقوالب نور", href: "/erp/grades", keywords: "grades results" },
  { label: "الرسوم والفواتير", detail: "التحصيل والذمم", href: "/erp/fees", keywords: "finance invoice fees" },
  { label: "الأستاذ العام", detail: "القيود والمصروفات", href: "/erp/accounting", keywords: "ledger accounting expenses" },
  { label: "الموارد البشرية", detail: "الرواتب والإجازات والأداء", href: "/erp/hr", keywords: "hr payroll staff" },
  { label: "النقل والحافلات", detail: "المسارات وتطبيق النقل", href: "/erp/transport", keywords: "transport bus driver" },
  { label: "إعدادات المدرسة", detail: "الهوية والفروع والبوابة", href: "/erp/settings", keywords: "settings branding" },
];

export default function ErpHeader({ title }: ErpHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    state,
    activeRole,
    setActiveRole,
    selectedBranchId,
    setSelectedBranchId,
    sidebarCollapsed,
    setSidebarCollapsed,
    setMobileMenuOpen,
    setAiDrawerOpen,
  } = useErp();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const pendingCount =
    state.aiApprovals.filter((approval) => approval.status === "بانتظار الموافقة").length +
    state.expenses.filter((expense) => expense.status === "بانتظار الاعتماد").length;
  const currentRole = ROLE_DEFINITIONS.find((role) => role.id === activeRole) ?? ROLE_DEFINITIONS[0];

  const searchableItems = useMemo(() => [
    ...SCREEN_DESTINATIONS,
    ...state.students.map((student) => ({
      label: student.nameAr,
      detail: `طالب · ${student.studentCode} · ${student.branchName}`,
      href: "/erp/students",
      keywords: `${student.studentCode} ${student.noorStudentId} ${student.guardians[0]?.name ?? ""}`,
    })),
    ...state.invoices.map((invoice) => ({
      label: invoice.invoiceNo,
      detail: `فاتورة · ${invoice.studentName} · ${invoice.status}`,
      href: "/erp/fees",
      keywords: `${invoice.studentName} ${invoice.studentId}`,
    })),
  ], [state.invoices, state.students]);

  const searchResults = searchTerm.trim()
    ? searchableItems.filter((item) => `${item.label} ${item.detail} ${item.keywords}`.toLowerCase().includes(searchTerm.trim().toLowerCase())).slice(0, 7)
    : SCREEN_DESTINATIONS.slice(0, 5);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        requestAnimationFrame(() => searchInputRef.current?.focus());
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleRoleSwitch = (role: RoleId) => {
    setActiveRole(role);
    const definition = ROLE_DEFINITIONS.find((item) => item.id === role);
    if (definition && pathname !== definition.defaultRoute) router.push(definition.defaultRoute);
  };

  const openSearch = () => {
    setSearchOpen(true);
    requestAnimationFrame(() => searchInputRef.current?.focus());
  };

  const navigateToResult = (href: string) => {
    router.push(href);
    setSearchOpen(false);
    setSearchTerm("");
  };

  return (
    <>
      <header className="erp-header">
        <div className="erp-header-right">
          <button type="button" className="mobile-menu-btn" onClick={() => setMobileMenuOpen(true)} aria-label="فتح القائمة">
            <Menu size={18} />
          </button>
          <button
            type="button"
            className="erp-header-collapse"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? "توسيع القائمة" : "طي القائمة"}
            aria-label={sidebarCollapsed ? "توسيع القائمة" : "طي القائمة"}
          >
            {sidebarCollapsed ? <PanelRightOpen size={17} /> : <PanelRightClose size={17} />}
          </button>
          <div className="erp-breadcrumb" aria-label="مسار الصفحة">
            <span>EduBridge</span>
            <span className="erp-breadcrumb-separator">/</span>
            <strong>{title}</strong>
          </div>
        </div>

        <div className="erp-header-left">
          <div className={`erp-search-shell ${searchOpen ? "is-open" : ""}`}>
            <button type="button" className="erp-search-trigger" onClick={openSearch} aria-label="بحث سريع" aria-expanded={searchOpen}>
              <Search size={16} />
              <span>ابحث في النظام...</span>
              <kbd><Command size={10} /> K</kbd>
            </button>
            {searchOpen && (
              <div className="erp-search-popover" role="dialog" aria-label="البحث السريع">
                <div className="erp-search-popover-input">
                  <Search size={16} />
                  <input
                    ref={searchInputRef}
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="ابحث عن طالب أو فاتورة أو شاشة..."
                    aria-label="ابحث عن طالب أو فاتورة أو شاشة"
                  />
                  <button type="button" onClick={() => { setSearchOpen(false); setSearchTerm(""); }} aria-label="إغلاق البحث"><X size={15} /></button>
                </div>
                <div className="erp-search-results">
                  <div className="erp-search-caption">{searchTerm ? "نتائج البحث" : "انتقال سريع"}</div>
                  {searchResults.length ? searchResults.map((item, index) => (
                    <button type="button" className="erp-search-result" key={`${item.href}-${item.label}-${index}`} onClick={() => navigateToResult(item.href)}>
                      <span className="erp-search-result-icon"><Search size={14} /></span>
                      <span><strong>{item.label}</strong><small>{item.detail}</small></span>
                      <span className="erp-search-result-enter">↵</span>
                    </button>
                  )) : <p className="erp-search-empty">لا توجد نتائج مطابقة.</p>}
                </div>
                <div className="erp-search-footer"><span>طلاب: {state.students.length}</span><span>فواتير: {state.invoices.length}</span><span>Ctrl K</span></div>
              </div>
            )}
          </div>

          <select
            aria-label="تصفية حسب الفرع"
            className="select-control erp-branch-select header-hide-mobile"
            value={selectedBranchId}
            onChange={(event) => setSelectedBranchId(event.target.value)}
          >
            <option value="all">كل الفروع ({state.branches.length})</option>
            {state.branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
          </select>

          <label className="erp-role-switch">
            <span className="erp-role-switch-icon"><Shield size={14} /></span>
            <span className="erp-role-switch-copy"><small>الدور النشط</small>
              <select aria-label="تبديل الدور" value={activeRole} onChange={(event) => handleRoleSwitch(event.target.value as RoleId)}>
                {ROLE_DEFINITIONS.map((role) => <option key={role.id} value={role.id}>{role.shortLabel}</option>)}
              </select>
            </span>
          </label>

          <button type="button" className="erp-header-icon-button" onClick={() => setAiDrawerOpen(true)} title="الإشعارات والاعتمادات" aria-label={`الإشعارات والاعتمادات، ${pendingCount} معلقة`}>
            <Bell size={17} />
            {pendingCount > 0 && <span className="erp-notification-count">{pendingCount}</span>}
          </button>

          <div className="erp-current-user header-hide-mobile" title={`${currentRole.label} — ${currentRole.scope}`}>
            <span className="erp-user-avatar"><UserRound size={16} /></span>
            <span><strong>{currentRole.shortLabel}</strong><small>{currentRole.scope}</small></span>
          </div>
        </div>
      </header>
      <FloatingAiAssistant />
    </>
  );
}
