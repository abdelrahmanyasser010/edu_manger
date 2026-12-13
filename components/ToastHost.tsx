"use client";

import React from "react";
import { CheckCircle2, Info, AlertTriangle, X, XCircle } from "lucide-react";
import { useErp } from "@/context/ErpContext";

export default function ToastHost() {
  const { toasts, removeToast } = useErp();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "success"
            ? CheckCircle2
            : toast.tone === "warning"
              ? AlertTriangle
              : toast.tone === "error"
                ? XCircle
                : Info;

        return (
          <div key={toast.id} className={`toast-card ${toast.tone}`}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <Icon
                size={18}
                style={{
                  marginTop: 2,
                  flexShrink: 0,
                  color:
                    toast.tone === "success"
                      ? "var(--accent)"
                      : toast.tone === "warning"
                        ? "var(--warning)"
                        : toast.tone === "error"
                          ? "var(--danger)"
                          : "var(--primary)",
                }}
              />
              <div>
                <div style={{ fontSize: "calc(12.8px * var(--ui-font-scale, 1))", fontWeight: 700, color: "var(--text-dark)" }}>
                  {toast.title}
                </div>
                <div style={{ fontSize: "calc(11.8px * var(--ui-font-scale, 1))", color: "var(--text-mid)", marginTop: 2 }}>
                  {toast.message}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="إغلاق التنبيه"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
                alignSelf: "flex-start",
              }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
