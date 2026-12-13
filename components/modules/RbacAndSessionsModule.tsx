"use client";

import React, { useMemo, useState } from "react";
import {
  KeyRound,
  Laptop,
  Lock,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import {
  PERMISSION_CATALOG,
  PermissionAccessLevel,
  ROLE_DEFINITIONS,
  RoleId,
} from "@/data/edubridgeData";

const ACCESS_OPTIONS: Array<{
  level: PermissionAccessLevel;
  label: string;
  activeClass: string;
}> = [
  { level: "none", label: "لا وصول", activeClass: "btn-danger-soft" },
  { level: "view", label: "عرض فقط", activeClass: "btn-primary" },
  { level: "manage", label: "إدارة كاملة", activeClass: "btn-accent" },
];

const ACCESS_SCOPE_LABELS: Record<string, string> = {
  "app:dashboard": "لوحة إدارة المدرسة",
  "app:teacher": "بوابة المعلم",
  "app:parent": "بوابة الأسرة",
  "app:transport": "تطبيق النقل المدرسي",
  "api:integration": "ربط الأنظمة",
  platform: "إدارة المنصة",
};

const getAccessScopeLabel = (scope: string) => ACCESS_SCOPE_LABELS[scope] ?? "تطبيق مدرسي";

export function RbacAndSessionsModuleView() {
  const { state, updateRolePermission, revokeDeviceSession } = useErp();

  const [selectedRole, setSelectedRole] = useState<RoleId>("canteen_operator");
  const [groupFilter, setGroupFilter] = useState<string>("الكل");
  const [search, setSearch] = useState<string>("");

  const groups = useMemo(
    () => ["الكل", ...Array.from(new Set(PERMISSION_CATALOG.map((p) => p.group)))],
    []
  );

  const selectedRoleDef = ROLE_DEFINITIONS.find((r) => r.id === selectedRole);
  const rolePerms = state.rolePermissionsMatrix[selectedRole] ?? {};
  const isLockedRole =
    selectedRole === "school_director" || selectedRole === "super_admin";

  const filteredPermissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PERMISSION_CATALOG.filter((perm) => {
      if (groupFilter !== "الكل" && perm.group !== groupFilter) return false;
      if (!q) return true;
      return (
        perm.label.toLowerCase().includes(q) ||
        perm.key.toLowerCase().includes(q) ||
        perm.group.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, search]);

  const counts = useMemo(() => {
    let manage = 0;
    let view = 0;
    let none = 0;
    PERMISSION_CATALOG.forEach((p) => {
      const lvl = rolePerms[p.key] ?? "none";
      if (lvl === "manage") manage++;
      else if (lvl === "view") view++;
      else none++;
    });
    return { manage, view, none };
  }, [rolePerms]);

  const activeSessionsCount = state.deviceSessions.filter(
    (s) => s.status === "نشطة"
  ).length;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* ── Section 1: 69-Key Granular RBAC Matrix Editor ───────── */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <KeyRound size={18} color="var(--primary)" />
              <span>صلاحيات الأدوار ({PERMISSION_CATALOG.length} صلاحية)</span>
            </div>
            <div className="card-subtitle">
              حدد ما يمكن لكل دور مشاهدته أو إدارته داخل النظام
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span className="badge badge-green">إدارة: {counts.manage}</span>
            <span className="badge badge-blue">عرض: {counts.view}</span>
            <span className="badge badge-gray">محجوب: {counts.none}</span>
          </div>
        </div>

        <div className="card-body" style={{ display: "grid", gap: 14 }}>
          {/* Role Picker Pills */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {ROLE_DEFINITIONS.map((r) => {
              const active = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRole(r.id)}
                  className={`btn btn-sm ${active ? "btn-dark" : "btn-outline"}`}
                >
                  <span>{r.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Role Info Strip */}
          {selectedRoleDef && (
            <div
              style={{
                padding: "11px 14px",
                borderRadius: 12,
                background: isLockedRole ? "var(--primary-50)" : "var(--bg-subtle)",
                border: "1px solid var(--border-light)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div style={{ fontSize: "calc(12.6px * var(--ui-font-scale, 1))" }}>
                <strong>{selectedRoleDef.label}</strong> · المسؤوليات: {selectedRoleDef.scope} · نوع الوصول: {getAccessScopeLabel(selectedRoleDef.tokenAbility)}
              </div>
              {isLockedRole ? (
                <span className="badge badge-blue">
                  <Lock size={12} /> دور محمي — صلاحيات كاملة دائمة
                </span>
              ) : (
                <span className="badge badge-green">
                  <ShieldCheck size={12} /> قابل للتخصيص الفوري
                </span>
              )}
            </div>
          )}

          {/* Search & Domain Group Filter */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative", flex: "1 1 240px" }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  right: 11,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-light)",
                }}
              />
              <input
                className="input-control"
                style={{ width: "100%", paddingRight: 34 }}
                placeholder="ابحث باسم الصلاحية أو بكلمة من وصفها..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {groups.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setGroupFilter(grp)}
                  className={`btn btn-sm ${groupFilter === grp ? "btn-primary" : "btn-outline"}`}
                >
                  {grp}
                </button>
              ))}
            </div>
          </div>

          {/* Permissions Matrix Table */}
          <div className="table-wrap" style={{ maxHeight: 440, overflowY: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>الموديول</th>
                  <th>الصلاحية والمفتاح البرمجي</th>
                  <th>مستوى الوصول (3 مستويات)</th>
                </tr>
              </thead>
              <tbody>
                {filteredPermissions.map((perm, idx) => {
                  const currentLevel: PermissionAccessLevel =
                    rolePerms[perm.key] ?? "none";
                  return (
                    <tr key={perm.key}>
                      <td className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        {idx + 1}
                      </td>
                      <td>
                        <span className="badge badge-gray">{perm.group}</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: "calc(12.8px * var(--ui-font-scale, 1))" }}>{perm.label}</strong>
                        <div className="num-ltr" style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          {perm.key}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                          {ACCESS_OPTIONS.map((opt) => {
                            const isSelected = currentLevel === opt.level;
                            return (
                              <button
                                key={opt.level}
                                type="button"
                                disabled={isLockedRole && !isSelected}
                                onClick={() =>
                                  updateRolePermission(selectedRole, perm.key, opt.level)
                                }
                                className={`btn btn-sm ${
                                  isSelected ? opt.activeClass : "btn-outline"
                                }`}
                                style={{
                                  opacity: isLockedRole && !isSelected ? 0.45 : 1,
                                }}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Section 2: Active Device Sessions (Sanctum Tokens) ──── */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Shield size={18} color="var(--primary)" />
              <span>الأجهزة المسجلة على حسابات المستخدمين</span>
            </div>
            <div className="card-subtitle">
              اعرف الأجهزة التي دخل منها المستخدمون، والتطبيق المستخدم، وسجّل خروج أي جهاز عند الحاجة
            </div>
          </div>
          <span className="badge badge-green">{activeSessionsCount} جلسات نشطة</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>المستخدم والدور</th>
                <th>التطبيق</th>
                <th>الجهاز والمتصفح</th>
                <th>عنوان الاتصال</th>
                <th>آخر نشاط</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {state.deviceSessions.map((ses) => {
                const isMobile =
                  ses.deviceName.includes("iPhone") || ses.deviceName.includes("Tab");
                return (
                  <tr key={ses.id}>
                    <td>
                      <strong>{ses.userName}</strong>
                      <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        {ses.roleLabel}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-blue">{getAccessScopeLabel(ses.appScope)}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "calc(12.4px * var(--ui-font-scale, 1))" }}>
                        {isMobile ? (
                          <Smartphone size={14} color="var(--primary)" />
                        ) : (
                          <Laptop size={14} color="var(--primary)" />
                        )}
                        <span>{ses.deviceName}</span>
                        {ses.isCurrent && (
                          <span className="badge badge-green">الجلسة الحالية</span>
                        )}
                      </div>
                    </td>
                    <td className="num-ltr" style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
                      {ses.ipAddress}
                    </td>
                    <td style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>{ses.lastUsedAt}</td>
                    <td>
                      <span
                        className={`badge ${
                          ses.status === "نشطة" ? "badge-green" : "badge-red"
                        }`}
                      >
                        {ses.status}
                      </span>
                    </td>
                    <td>
                      {ses.isCurrent ? (
                        <span style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          جلستك الحالية
                        </span>
                      ) : ses.status === "نشطة" ? (
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => revokeDeviceSession(ses.id)}
                        >
                          <ShieldAlert size={14} /> تسجيل الخروج من الجهاز
                        </button>
                      ) : (
                        <span className="badge badge-gray">تم تسجيل الخروج</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
