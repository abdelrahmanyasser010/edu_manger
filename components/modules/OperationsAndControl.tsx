"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Package,
  Plus,
  RotateCcw,
  ShoppingCart,
  Upload,
  Wrench,
} from "lucide-react";
import { useErp } from "@/context/ErpContext";
import { formatMoney, getCurrencyConfig } from "@/data/edubridgeData";
import { downloadCsvUtf8Bom } from "@/lib/exportHelpers";

export function GradesModuleView() {
  const { state, advanceAssessment, pushToast } = useErp();
  const [noorImportReady, setNoorImportReady] = useState(false);

  const handleExportNoorGrades = () => {
    downloadCsvUtf8Bom(
      "noor-grades-template-2026.csv",
      [
        "عنوان التقييم",
        "المادة الدراسية",
        "الصف والشعبة",
        "اسم المعلم",
        "تطابق الأوزان",
        "درجات ناقصة",
        "حالة الكنترول",
        "حالة مزامنة نور",
      ],
      state.assessments.map((a) => [
        a.title,
        a.subject,
        a.section,
        a.teacherName,
        a.weightsOk ? "100%" : "غير متزن",
        a.missingGradesCount,
        a.status,
        a.noorSynced ? "متزامن مع نور" : "جاهز للرفع",
      ])
    );
    pushToast("تصدير قالب نظام نور", "تم تحميل ملف كشوف الدرجات بصيغة نظام نور (UTF-8 BOM CSV).", "success");
  };

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">الكنترول، أوزان التقييم، وقوالب نظام نور</div>
            <div className="card-subtitle">
              مسودة ← بانتظار الاعتماد ← معتمد ← منشور للأسرة ← مقفول نهائيًا
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={handleExportNoorGrades} className="btn btn-dark btn-sm">
              <Download size={14} /> تصدير بصيغة نظام نور (Excel/CSV)
            </button>
            <button
              type="button"
              onClick={() => setNoorImportReady((v) => !v)}
              className="btn btn-outline btn-sm"
            >
              <Upload size={14} /> استيراد قالب نور
            </button>
          </div>
        </div>

        {noorImportReady && (
          <div
            style={{
              margin: "12px 18px 0",
              padding: 13,
              borderRadius: 11,
              background: "var(--primary-50)",
              border: "1px solid var(--primary-100)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              fontSize: "calc(12.4px * var(--ui-font-scale, 1))",
            }}
          >
            <div>
              <strong>معاينة جاهزية استيراد قالب درجات نور (Noor Excel):</strong> الأعمدة المطابقة
              (رقم الطالب بنور، كود المادة، درجة أعمال السنة، درجة النهائي) — جاهز للمطابقة بدون أخطاء.
            </div>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                setNoorImportReady(false);
                pushToast("تأكيد استيراد نور", "تم التحقق من مطابقة القالب واعتماد جاهزية استيراد الدرجات.", "success");
              }}
            >
              <CheckCircle2 size={14} /> تأكيد الجاهزية
            </button>
          </div>
        )}

        <div className="table-wrap" style={{ marginTop: noorImportReady ? 12 : 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>التقييم والمادة</th>
                <th>الشعبة والمعلم</th>
                <th>تطابق الأوزان</th>
                <th>درجات ناقصة</th>
                <th>مزامنة نور</th>
                <th>الحالة الحالية</th>
                <th>إجراء الاعتماد</th>
              </tr>
            </thead>
            <tbody>
              {state.assessments.map((asm) => (
                <tr key={asm.id}>
                  <td>
                    <strong>{asm.title}</strong>
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{asm.subject}</div>
                  </td>
                  <td>{asm.section} · {asm.teacherName}</td>
                  <td>
                    <span className="badge badge-green">{asm.weightsOk ? "100% مطابق" : "تحتاج مراجعة"}</span>
                  </td>
                  <td>
                    <span className={`badge ${asm.missingGradesCount === 0 ? "badge-green" : "badge-red"}`}>
                      {asm.missingGradesCount === 0 ? "مكتمل" : `${asm.missingGradesCount} ناقصة`}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${asm.noorSynced ? "badge-green" : "badge-gray"}`}>
                      {asm.noorSynced ? "متزامن" : "بانتظار الرفع"}
                    </span>
                  </td>
                  <td><span className="badge badge-blue">{asm.status}</span></td>
                  <td>
                    {asm.status !== "مقفول" ? (
                      <button type="button" onClick={() => advanceAssessment(asm.id)} className="btn btn-dark btn-sm">
                        اعتماد المرحلة التالية
                      </button>
                    ) : (
                      <span className="badge badge-gray">مقفول نهائيًا</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function StoreModuleView() {
  const {
    state,
    currency,
    issueStoreItemToStudent,
    createPurchaseOrder,
    receivePurchaseOrder,
  } = useErp();

  const sellableItems = state.storeItems.filter((i) => i.unitPriceSar > 0);
  const [selectedItemId, setSelectedItemId] = useState(sellableItems[0]?.id ?? "");
  const [selectedStudentId, setSelectedStudentId] = useState(state.students[0]?.id ?? "");
  const [qty, setQty] = useState("1");

  // Mini Procurement PO form state
  const [poVendor, setPoVendor] = useState("");
  const [poItemId, setPoItemId] = useState(state.storeItems[0]?.id ?? "");
  const [poQty, setPoQty] = useState("15");
  const [poUnitCost, setPoUnitCost] = useState("290");

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    issueStoreItemToStudent(selectedItemId, selectedStudentId, Number(qty) || 1);
  };

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!poVendor.trim()) return;
    const unitCostInSelectedCurrency = Number(poUnitCost) || 100;
    const unitCostInSar = unitCostInSelectedCurrency / getCurrencyConfig(currency).rateFromSar;
    createPurchaseOrder(poVendor, poItemId, Number(poQty) || 1, unitCostInSar);
    setPoVendor("");
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* 1. Student Issuance */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">صرف كتب أو زي مدرسي لطالب</div>
            <div className="card-subtitle">يخصم الكمية من المخزن ويصدر فاتورة إلكترونية ويسجل العملية في الحسابات</div>
          </div>
          <Package size={18} color="var(--primary)" />
        </div>
        <div className="card-body">
          <form
            onSubmit={handleIssue}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 12,
              alignItems: "end",
            }}
          >
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 6 }}>الصنف</label>
              <select
                className="select-control"
                style={{ width: "100%" }}
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
              >
                {sellableItems.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} (متاح {i.stockQty} · {formatMoney(i.unitPriceSar, currency)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 6 }}>الطالب المستلم</label>
              <select
                className="select-control"
                style={{ width: "100%" }}
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>{s.nameAr} ({s.section})</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="number"
                min={1}
                className="input-control"
                style={{ width: 84 }}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
              <button type="submit" className="btn btn-dark" style={{ flex: 1 }}>
                <Plus size={15} /> صرف وإصدار فاتورة
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 2. Store Inventory Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">جرد المستودع المدرسي (الكتب، الزي، وقطع الغيار)</div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الرمز</th>
                <th>الصنف</th>
                <th>التصنيف</th>
                <th>الرصيد المتاح</th>
                <th>التكلفة</th>
                <th>سعر البيع</th>
              </tr>
            </thead>
            <tbody>
              {state.storeItems.map((i) => (
                <tr key={i.id}>
                  <td className="num-ltr">{i.sku}</td>
                  <td><strong>{i.name}</strong></td>
                  <td><span className="badge badge-blue">{i.category}</span></td>
                  <td className="num-ltr" style={{ fontWeight: 800 }}>
                    <span className={`badge ${i.stockQty < 10 ? "badge-orange" : "badge-green"}`}>
                      {i.stockQty} وحدة
                    </span>
                  </td>
                  <td className="num-ltr">{formatMoney(i.costSar, currency)}</td>
                  <td className="num-ltr" style={{ fontWeight: 700 }}>
                    {i.unitPriceSar > 0 ? formatMoney(i.unitPriceSar, currency) : "استخدام داخلي"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Mini Procurement (PO -> Receive -> Inventory + GL) */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">طلبات الشراء واستلام التوريدات</div>
            <div className="card-subtitle">
              أنشئ طلب الشراء، ثم اعتمده وسجّل استلام المواد لتحديث المخزون وحساب المورد
            </div>
          </div>
          <ShoppingCart size={18} color="var(--primary)" />
        </div>
        <div className="card-body" style={{ borderBottom: "1px solid var(--border-light)" }}>
          <form onSubmit={handleCreatePo} className="grid-2" style={{ gap: 10 }}>
            <input
              className="input-control"
              placeholder="اسم المورد (مثلاً: مكتبة جرير للتوريدات المدرسية)"
              value={poVendor}
              onChange={(e) => setPoVendor(e.target.value)}
            />
            <select
              className="select-control"
              value={poItemId}
              onChange={(e) => setPoItemId(e.target.value)}
            >
              {state.storeItems.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="number"
                min={1}
                className="input-control"
                style={{ flex: 1 }}
                placeholder="الكمية"
                value={poQty}
                onChange={(e) => setPoQty(e.target.value)}
              />
              <input
                type="number"
                min={1}
                className="input-control"
                style={{ flex: 1 }}
                placeholder={`تكلفة الوحدة (${currency})`}
                value={poUnitCost}
                onChange={(e) => setPoUnitCost(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-dark">
              <Plus size={15} /> إصدار أمر شراء
            </button>
          </form>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم PO والمورد</th>
                <th>الصنف والكمية</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th>الاستلام والترحيل</th>
              </tr>
            </thead>
            <tbody>
              {state.purchaseOrders.map((po) => (
                <tr key={po.id}>
                  <td>
                    <strong className="num-ltr">{po.poNo}</strong>
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{po.vendorName}</div>
                  </td>
                  <td>
                    <strong>{po.itemName}</strong>
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                      الكمية: <span className="num-ltr">{po.qty}</span> · تكلفة الوحدة:{" "}
                      <span className="num-ltr">{formatMoney(po.unitCostSar, currency)}</span>
                    </div>
                  </td>
                  <td className="num-ltr" style={{ fontWeight: 800 }}>
                    {formatMoney(po.totalSar, currency)}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        po.status === "تم الاستلام" ? "badge-green" : "badge-orange"
                      }`}
                    >
                      {po.status}
                    </span>
                  </td>
                  <td>
                    {po.status !== "تم الاستلام" ? (
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => receivePurchaseOrder(po.id)}
                      >
                        استلام مخزني وترحيل فاتورة المورد
                      </button>
                    ) : (
                      <span className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--accent)", fontWeight: 700 }}>
                        فاتورة: {po.vendorInvoiceNo}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function LibraryModuleView() {
  const { state, borrowLibraryBook, returnLibraryBook } = useErp();
  const availableBooks = state.libraryBooks.filter((b) => b.availableCopies > 0);
  const [selectedBookId, setSelectedBookId] = useState(availableBooks[0]?.id ?? state.libraryBooks[0]?.id ?? "");
  const [selectedStudentId, setSelectedStudentId] = useState(state.students[0]?.id ?? "");
  const [dueDate, setDueDate] = useState("2026-12-27");

  const totalCopies = state.libraryBooks.reduce((s, b) => s + b.totalCopies, 0);
  const availCopies = state.libraryBooks.reduce((s, b) => s + b.availableCopies, 0);
  const activeLoans = state.libraryLoans.filter((l) => l.status !== "تم الإرجاع").length;
  const overdueLoans = state.libraryLoans.filter((l) => l.status === "متأخر").length;

  const handleBorrow = (e: React.FormEvent) => {
    e.preventDefault();
    borrowLibraryBook(selectedBookId, selectedStudentId, dueDate);
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* 3 Quick Library KPI Cards */}
      <div className="grid-3">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">العناوين والنسخ المتاحة</span>
            <span className="kpi-icon" style={{ background: "var(--primary-50)", color: "var(--primary)" }}>
              <BookOpen size={18} />
            </span>
          </div>
          <div className="kpi-value num-ltr">
            {state.libraryBooks.length} عناوين ({availCopies}/{totalCopies})
          </div>
          <span className="kpi-sub">منفصلة كليًا عن مخزن بيع الكتب والزي</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">الإعارات النشطة حاليًا</span>
            <span className="kpi-icon" style={{ background: "var(--accent-50)", color: "var(--accent)" }}>
              <Award size={18} />
            </span>
          </div>
          <div className="kpi-value num-ltr" style={{ color: "var(--accent)" }}>{activeLoans}</div>
          <span className="kpi-sub">مسجلة برمز الطالب وباركود الكتاب</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">كتب متأخرة عن الإرجاع</span>
            <span className="kpi-icon" style={{ background: "var(--danger-50)", color: "var(--danger)" }}>
              <AlertTriangle size={18} />
            </span>
          </div>
          <div className="kpi-value num-ltr" style={{ color: "var(--danger)" }}>{overdueLoans}</div>
          <span className="kpi-sub">تظهر تنبيهات فورية لمتابعة الإرجاع</span>
        </div>
      </div>

      {/* Quick Borrow Form */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">تسجيل استعارة كتاب لطالب</div>
            <div className="card-subtitle">يخصم نسخة من المتاح في المكتبة ويضبط تاريخ الإرجاع تلقائيًا</div>
          </div>
          <BookOpen size={18} color="var(--primary)" />
        </div>
        <div className="card-body">
          <form
            onSubmit={handleBorrow}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12,
              alignItems: "end",
            }}
          >
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>الكتاب (الباركود)</label>
              <select
                className="select-control"
                style={{ width: "100%" }}
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
              >
                {state.libraryBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.barcode} · متاح {b.availableCopies})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>الطالب المستعير</label>
              <select
                className="select-control"
                style={{ width: "100%" }}
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>{s.nameAr} ({s.studentCode})</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))", fontWeight: 700, display: "block", marginBottom: 5 }}>تاريخ الإرجاع المتوقع</label>
              <input
                type="date"
                className="input-control"
                style={{ width: "100%" }}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-dark">
              <Plus size={15} /> تسجيل استعارة
            </button>
          </form>
        </div>
      </div>

      {/* Active & Overdue Loans Table */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">الإعارات النشطة والمتأخرة</div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الكتاب والباركود</th>
                <th>الطالب</th>
                <th>تاريخ الاستعارة / الاستحقاق</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {state.libraryLoans.map((loan) => (
                <tr key={loan.id}>
                  <td>
                    <strong>{loan.bookTitle}</strong>
                    <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{loan.bookBarcode}</div>
                  </td>
                  <td>
                    <strong>{loan.studentName}</strong>
                    <div className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{loan.studentCode}</div>
                  </td>
                  <td className="num-ltr" style={{ fontSize: "calc(12px * var(--ui-font-scale, 1))" }}>
                    {loan.borrowedAt} ← <strong>{loan.dueDate}</strong>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        loan.status === "تم الإرجاع"
                          ? "badge-green"
                          : loan.status === "متأخر"
                            ? "badge-red"
                            : "badge-blue"
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>
                  <td>
                    {loan.status !== "تم الإرجاع" ? (
                      <button
                        type="button"
                        onClick={() => returnLibraryBook(loan.id)}
                        className="btn btn-accent btn-sm"
                      >
                        <RotateCcw size={13} /> تسجيل إرجاع
                      </button>
                    ) : (
                      <span className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>
                        أُعيد في {loan.returnedAt}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Library Books Catalog */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">فهرس كتب المكتبة المدرسية</div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الباركود / ISBN</th>
                <th>عنوان الكتاب والمؤلف</th>
                <th>التصنيف والرف</th>
                <th>النسخ المتاحة</th>
              </tr>
            </thead>
            <tbody>
              {state.libraryBooks.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong className="num-ltr">{b.barcode}</strong>
                    <div className="num-ltr" style={{ fontSize: "calc(11px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{b.isbn}</div>
                  </td>
                  <td>
                    <strong>{b.title}</strong>
                    <div style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>{b.author}</div>
                  </td>
                  <td>
                    <span className="badge badge-gray">{b.category}</span>{" "}
                    <span className="num-ltr" style={{ fontSize: "calc(11.5px * var(--ui-font-scale, 1))", color: "var(--text-light)" }}>رف {b.shelfCode}</span>
                  </td>
                  <td className="num-ltr" style={{ fontWeight: 700 }}>
                    <span className={`badge ${b.availableCopies > 0 ? "badge-green" : "badge-red"}`}>
                      {b.availableCopies} / {b.totalCopies}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function MaintenanceModuleView() {
  const { state, currency, createMaintenanceOrder, approveExpenseAndPostGl } = useErp();
  const [title, setTitle] = useState("");
  const [costCenter, setCostCenter] = useState("أسطول النقل — حافلة 4");
  const [parts, setParts] = useState("650");
  const [labor, setLabor] = useState("250");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMaintenanceOrder(title, costCenter, Number(parts) || 0, Number(labor) || 0);
    setTitle("");
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">تسجيل أمر صيانة جديد (مباني، معامل، حافلات)</div>
            <div className="card-subtitle">ربط مباشر بمركز التكلفة والترحيل التلقائي إلى الأستاذ العام</div>
          </div>
          <Wrench size={18} color="var(--primary)" />
        </div>
        <div className="card-body">
          <form onSubmit={handleCreate} className="grid-2" style={{ gap: 12 }}>
            <input
              className="input-control"
              placeholder="وصف العطل أو الصيانة (مثلاً: صيانة تكييف قاعة 204)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              className="input-control"
              placeholder="مركز التكلفة (مبنى، معمل، حافلة)"
              value={costCenter}
              onChange={(e) => setCostCenter(e.target.value)}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="number"
                className="input-control"
                style={{ flex: 1 }}
                placeholder="قطع غيار"
                value={parts}
                onChange={(e) => setParts(e.target.value)}
              />
              <input
                type="number"
                className="input-control"
                style={{ flex: 1 }}
                placeholder="أجور فنيين"
                value={labor}
                onChange={(e) => setLabor(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-dark">
              <Plus size={15} /> إضافة أمر صيانة
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">سجل المصروفات التشغيلية وتكاليف الصيانة</div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>البيان</th>
                <th>مركز التكلفة</th>
                <th>قطع غيار</th>
                <th>أجور / فاتورة</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th>الاعتماد</th>
              </tr>
            </thead>
            <tbody>
              {state.expenses.map((exp) => (
                <tr key={exp.id}>
                  <td><strong>{exp.title}</strong></td>
                  <td>{exp.costCenter}</td>
                  <td className="num-ltr">{formatMoney(exp.sparePartsSar, currency)}</td>
                  <td className="num-ltr">{formatMoney(exp.laborOrBillSar, currency)}</td>
                  <td className="num-ltr" style={{ fontWeight: 800 }}>{formatMoney(exp.totalSar, currency)}</td>
                  <td>
                    <span className={`badge ${exp.status === "مرحّل للأستاذ العام" ? "badge-green" : "badge-orange"}`}>
                      {exp.status}
                    </span>
                  </td>
                  <td>
                    {exp.status === "بانتظار الاعتماد" ? (
                      <button type="button" onClick={() => approveExpenseAndPostGl(exp.id)} className="btn btn-dark btn-sm">
                        اعتماد وترحيل
                      </button>
                    ) : (
                      <span className="badge badge-green">مرحّل</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
