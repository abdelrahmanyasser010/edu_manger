"use client";

import React, { useEffect, useState } from "react";
import { Check, Coins, Palette, Save, Sidebar, Type } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  THEME_OPTIONS,
} from "@/data/edubridgeData";

export default function SchoolBrandingCustomizer() {
  const {
    state,
    currency,
    setCurrency,
    themeChoice,
    setThemeChoice,
    sidebarTone,
    setSidebarTone,
    fontChoice,
    setFontChoice,
    fontSize,
    setFontSize,
    updateSchoolBranding,
  } = useErp();

  const [nameInput, setNameInput] = useState(state.schoolDisplayName);
  const [taglineInput, setTaglineInput] = useState(state.schoolTagline);

  useEffect(() => {
    setNameInput(state.schoolDisplayName);
    setTaglineInput(state.schoolTagline);
  }, [state.schoolDisplayName, state.schoolTagline]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolBranding(nameInput, taglineInput);
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* 1. School Identity, Currency & Sidebar Style */}
      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-title">هوية المدرسة والقائمة الجانبية</div>
              <div className="card-subtitle">اسم المدرسة والوصف يُحفظان عند الضغط على «حفظ الهوية». الألوان والخط والقائمة والعملة تُحفظ تلقائيًا. الحفظ في هذا المتصفح على هذا الجهاز فقط.</div>
            </div>
            <Sidebar size={18} color="var(--primary)" />
          </div>
          <div className="card-body">
            <form onSubmit={handleSave} style={{ display: "grid", gap: 12 }}>
              <div>
                <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                  اسم المدرسة أو المجموعة
                </label>
                <input
                  className="input-control"
                  style={{ width: "100%" }}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>
                  الفروع / الوصف الفرعي
                </label>
                <input
                  className="input-control"
                  style={{ width: "100%" }}
                  value={taglineInput}
                  onChange={(e) => setTaglineInput(e.target.value)}
                />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingTop: 4 }}>
                <button type="submit" className="btn btn-dark btn-sm">
                  <Save size={14} /> حفظ الهوية
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarTone("dark")}
                  className={`btn btn-sm ${sidebarTone === "dark" ? "btn-primary" : "btn-outline"}`}
                >
                  قائمة داكنة (افتراضي)
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarTone("light")}
                  className={`btn btn-sm ${sidebarTone === "light" ? "btn-primary" : "btn-outline"}`}
                >
                  قائمة فاتحة
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Currency & Font Size Controls */}
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-title">العملة وحجم الخط</div>
              <div className="card-subtitle">اختر العملة وحجم الخط المناسب لفريق المدرسة.</div>
            </div>
            <Coins size={18} color="var(--primary)" />
          </div>
          <div className="card-body" style={{ display: "grid", gap: 16 }}>
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 6 }}>
                العملة والدولة (تنعكس على كافة الفواتير والرواتب والتقارير)
              </label>
              <select
                className="select-control"
                style={{ width: "100%" }}
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              >
                {CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.country} — {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 8 }}>
                مقاس الخط العام للواجهة
              </label>
              <div className="card-subtitle" style={{ marginBottom: 10 }}>
                يتغير حجم النص في القوائم والنماذج والصفحات مباشرةً عند اختيار المقاس.
              </div>
              <div className="grid-3" style={{ gap: 8 }}>
                {FONT_SIZE_OPTIONS.map((sz) => {
                  const active = fontSize === sz.key;
                  return (
                    <button
                      key={sz.key}
                      type="button"
                      onClick={() => setFontSize(sz.key)}
                      style={{
                        textAlign: "right",
                        padding: 11,
                        borderRadius: 11,
                        border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                        background: active ? "var(--primary-50)" : "#ffffff",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong style={{ fontSize: "calc(13px * var(--ui-font-scale, 1))" }}>{sz.label}</strong>
                        <span className="num-ltr" style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                          {sz.px}
                        </span>
                      </div>
                      <div style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 4 }}>{sz.desc}</div>
                      <div style={{ fontSize: sz.px, color: "var(--text-dark)", marginTop: 7, lineHeight: 1.4 }}>
                        معاينة النص
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

        {/* 2. Interface Colors */}
      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">ألوان الواجهة</div>
            <div className="card-subtitle">اختر ألوان النظام. تظهر التغييرات فورًا وتُحفظ تلقائيًا في هذا المتصفح.</div>
          </div>
          <Palette size={18} color="var(--primary)" />
        </div>
        <div className="card-body grid-3" style={{ gap: 12 }}>
          {THEME_OPTIONS.map((t) => {
            const active = themeChoice === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setThemeChoice(t.key)}
                style={{
                  textAlign: "right",
                  padding: 15,
                  borderRadius: 13,
                  border: active ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: active ? "var(--primary-50)" : "#ffffff",
                  cursor: "pointer",
                  display: "grid",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: "calc(13.5px * var(--ui-font-scale, 1))", color: "var(--text-dark)" }}>{t.name}</strong>
                  <div style={{ display: "flex", gap: 5 }}>
                    <span style={{ width: 15, height: 15, borderRadius: 5, background: t.ink }} />
                    <span style={{ width: 15, height: 15, borderRadius: 5, background: t.primary }} />
                    <span style={{ width: 15, height: 15, borderRadius: 5, background: t.accent }} />
                  </div>
                </div>
                <span style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-light)", lineHeight: 1.55 }}>
                  {t.description}
                </span>
                {active && (
                  <span className="badge badge-blue" style={{ width: "fit-content" }}>
                    <Check size={12} /> الباقة النشطة حاليًا
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Arabic Font Family Selector */}
      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">خط الواجهة</div>
            <div className="card-subtitle">اختر الخط الأنسب لقراءة القوائم والجداول.</div>
          </div>
          <Type size={18} color="var(--primary)" />
        </div>
        <div className="card-body" style={{ display: "grid", gap: 10 }}>
          {FONT_OPTIONS.map((f) => {
            const active = fontChoice === f.key;
            return (
              <div
                key={f.key}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 12,
                  border: active ? "1.5px solid var(--primary)" : "1px solid var(--border-light)",
                  background: active ? "var(--primary-50)" : "var(--bg-subtle)",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <strong style={{ fontSize: "calc(13.8px * var(--ui-font-scale, 1))" }}>{f.name}</strong>
                    <span className="badge badge-gray">{f.badge}</span>
                  </div>
                  <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)", marginTop: 2 }}>{f.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setFontChoice(f.key)}
                  className={`btn btn-sm ${active ? "btn-primary" : "btn-outline"}`}
                >
                  {active ? (
                    <>
                      <Check size={13} /> الخط النشط
                    </>
                  ) : (
                    "تفعيل الخط"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
