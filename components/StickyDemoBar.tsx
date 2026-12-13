"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import BookingTrigger from "@/components/BookingTrigger";

export default function StickyDemoBar() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 560);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible || dismissed) return null;
  return (
    <aside className="sticky-demo-bar" aria-label="احجز عرض EduBridge">
      <div><strong>شاهد كيف تعمل EduBridge مع مدرستك</strong><span>عرض قصير على الوحدات المناسبة لفريقك</span></div>
      <BookingTrigger className="public-button public-button-primary">احجز عرضًا</BookingTrigger>
      <button className="sticky-demo-dismiss" type="button" aria-label="إخفاء شريط حجز العرض" onClick={() => setDismissed(true)}><X size={17} /></button>
    </aside>
  );
}
