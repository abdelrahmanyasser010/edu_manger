"use client";

import React from "react";
import { Lock, QrCode, Receipt, ShieldCheck, X } from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { InvoiceRecord, formatMoney } from "@/data/edubridgeData";
import { buildDeterministicQrMatrix } from "@/lib/exportHelpers";

interface ZatcaInvoiceModalProps {
  invoice: InvoiceRecord | null;
  onClose: () => void;
}

export default function ZatcaInvoiceModal({ invoice, onClose }: ZatcaInvoiceModalProps) {
  const { state, currency, issueCreditNote } = useErp();

  if (!invoice) return null;

  const matrix = buildDeterministicQrMatrix(invoice.zatcaQrPayload || invoice.zatcaUuid, 21);
  const cellSize = 6;
  const quiet = 12;
  const svgSize = matrix.length * cellSize + quiet * 2;
  const remainingSar = Math.max(0, Number((invoice.totalSar - invoice.paidSar).toFixed(2)));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`معاينة فاتورة ${invoice.invoiceNo}`}
      className="erp-modal-backdrop"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(11, 18, 32, 0.52)",
        backdropFilter: "blur(3px)",
        zIndex: 250,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card erp-modal-panel zatca-modal-panel"
        style={{
          width: "min(640px, 100%)",
          maxHeight: "92vh",
          overflowY: "auto",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div className="card-header zatca-modal-header" style={{ background: "var(--ink)", color: "#ffffff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <QrCode size={19} color="#34D399" />
            <div>
              <div style={{ fontWeight: 800, fontSize: "calc(14.5px * var(--ui-font-scale, 1))" }}>
                معاينة الفاتورة الضريبية الإلكترونية (ZATCA)
              </div>
              <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "#94a3b8" }}>
                {invoice.taxInvoiceNo} · {invoice.invoiceNo}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المعاينة"
            style={{ background: "none", border: "none", color: "#cbd5e1", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="card-body zatca-modal-body" style={{ display: "grid", gap: 16 }}>
          {/* Seller & QR Row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 16,
              alignItems: "center",
              padding: 14,
              borderRadius: 12,
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-light)",
            }}
          >
            <div style={{ display: "grid", gap: 5 }}>
              <strong style={{ fontSize: "calc(15px * var(--ui-font-scale, 1))", color: "var(--text-dark)" }}>
                {state.schoolDisplayName}
              </strong>
              <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{state.schoolTagline}</div>
              <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
                الرقم الضريبي (VAT):{" "}
                <strong className="num-ltr">310298475000003</strong>
              </div>
              <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
                الطالب: <strong>{invoice.studentName}</strong>
              </div>
              <div style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
                وسيلة السداد: <span className="badge badge-blue">{invoice.paymentMethod}</span>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                <span
                  className={`badge ${
                    invoice.eInvoiceStatus === "معتمدة (ZATCA)"
                      ? "badge-green"
                      : invoice.eInvoiceStatus === "إشعار دائن"
                        ? "badge-red"
                        : "badge-orange"
                  }`}
                >
                  <ShieldCheck size={12} /> {invoice.eInvoiceStatus}
                </span>
                {invoice.isLocked && (
                  <span className="badge badge-gray">
                    <Lock size={12} /> مقفلة ضريبيًا (غير قابلة للتعديل)
                  </span>
                )}
              </div>
            </div>

            {/* Deterministic SVG QR Code */}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: 6,
                textAlign: "center",
              }}
            >
              <svg
                width={svgSize}
                height={svgSize}
                viewBox={`0 0 ${svgSize} ${svgSize}`}
                role="img"
                aria-label="ZATCA TLV QR Code"
                style={{ display: "block" }}
              >
                <rect x={0} y={0} width={svgSize} height={svgSize} fill="#ffffff" />
                {matrix.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={quiet + cIdx * cellSize}
                        y={quiet + rIdx * cellSize}
                        width={cellSize}
                        height={cellSize}
                        fill="#0b1220"
                      />
                    ) : null
                  )
                )}
              </svg>
              <div style={{ fontSize: "calc(10.5px * var(--ui-font-scale, 1))", fontWeight: 700, color: "var(--text-light)", marginTop: 3 }}>
                ZATCA TLV QR
              </div>
            </div>
          </div>

          {/* UUID & Credit Note Banner */}
          <div style={{ display: "grid", gap: 6, fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
                flexWrap: "wrap",
                padding: "8px 12px",
                borderRadius: 9,
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-light)",
              }}
            >
              <span style={{ color: "var(--text-light)" }}>معرّف ZATCA (UUID):</span>
              <code className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", fontWeight: 700 }}>
                {invoice.zatcaUuid}
              </code>
            </div>

            {invoice.creditNoteRef && (
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "var(--danger-50)",
                  border: "1px solid rgba(220,38,38,0.28)",
                  color: "var(--danger)",
                }}
              >
                <strong>إشعار دائن صادر ({invoice.creditNoteRef}):</strong>{" "}
                {invoice.creditNoteReason ?? "تم إلغاء وعكس الفاتورة بقيد عكسي متوازن في الأستاذ العام."}
              </div>
            )}
          </div>

          {/* Financial Breakdown */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>البيان</th>
                  <th>المبلغ قبل الضريبة</th>
                  <th>ضريبة القيمة المضافة</th>
                  <th>الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>{invoice.title}</strong>
                    <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                      الاستحقاق: {invoice.dueDate}
                    </div>
                  </td>
                  <td className="num-ltr">{formatMoney(invoice.subtotalSar, currency)}</td>
                  <td className="num-ltr">
                    {formatMoney(invoice.vatAmountSar, currency)} ({invoice.vatRatePct}%)
                  </td>
                  <td className="num-ltr" style={{ fontWeight: 800 }}>
                    {formatMoney(invoice.totalSar, currency)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              paddingTop: 10,
              borderTop: "1px solid var(--border-light)",
            }}
          >
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: "calc(12.5px * var(--ui-font-scale, 1))" }}>
              <span>
                المدفوع: <strong className="num-ltr">{formatMoney(invoice.paidSar, currency)}</strong>
              </span>
              <span>
                المتبقي: <strong className="num-ltr">{formatMoney(remainingSar, currency)}</strong>
              </span>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              {invoice.eInvoiceStatus !== "إشعار دائن" && (
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => {
                    issueCreditNote(invoice.id, "تسوية مالية عبر إشعار دائن ZATCA");
                    onClose();
                  }}
                >
                  <Receipt size={14} /> إصدار إشعار دائن
                </button>
              )}
              <button type="button" className="btn btn-dark btn-sm" onClick={onClose}>
                إغلاق
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
