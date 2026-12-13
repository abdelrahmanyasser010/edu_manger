"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, X } from "lucide-react";

export default function DemoBookingModal() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const show = () => {
      setSubmitted(false);
      setOpen(true);
    };
    window.addEventListener("edubridge:open-booking", show);
    return () => window.removeEventListener("edubridge:open-booking", show);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="demo-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
      <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
        <button className="demo-modal-close" type="button" aria-label="إغلاق نافذة حجز العرض" onClick={() => setOpen(false)}>
          <X size={20} />
        </button>
        {submitted ? (
          <div className="demo-modal-success" role="status">
            <span><Check size={24} /></span>
            <h2 id="demo-modal-title">شكرًا لاهتمامك بـ EduBridge</h2>
            <p>تم تجهيز طلب العرض. يمكنك إغلاق النافذة للعودة إلى الموقع.</p>
            <button className="public-button public-button-primary" type="button" onClick={() => setOpen(false)}>تم</button>
          </div>
        ) : (
          <>
            <span className="public-eyebrow">خطوتك الأولى نحو إدارة أوضح</span>
            <h2 id="demo-modal-title">احجز عرضًا لمدرستك</h2>
            <p className="demo-modal-intro">أخبرنا قليلًا عن مدرستك لنخصص العرض حسب احتياج فريقك.</p>
            <form className="demo-booking-form" onSubmit={handleSubmit}>
              <label>اسم المدرسة<input name="school" autoComplete="organization" required placeholder="اسم المدرسة أو المجموعة" /></label>
              <div className="demo-form-row">
                <label>اسم المسؤول<input name="name" autoComplete="name" required placeholder="الاسم الكامل" /></label>
                <label>رقم التواصل<input name="phone" type="tel" autoComplete="tel" required placeholder="05X XXX XXXX" /></label>
              </div>
              <label>البريد الإلكتروني<input name="email" type="email" autoComplete="email" required placeholder="name@school.edu" /></label>
              <label>عدد الفروع
                <select name="branches" defaultValue="1">
                  <option value="1">فرع واحد</option>
                  <option value="2-3">من فرعين إلى 3 فروع</option>
                  <option value="4+">4 فروع أو أكثر</option>
                </select>
              </label>
              <button className="public-button public-button-primary demo-submit" type="submit">تجهيز طلب العرض</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
