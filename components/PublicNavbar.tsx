"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe2, Menu, X } from "lucide-react";
import { CURRENCY_OPTIONS, CurrencyCode } from "@/data/edubridgeData";
import { useErp } from "@/context/ErpContext";
import BookingTrigger from "@/components/BookingTrigger";

const navigationMenus = [
  {
    key: "product",
    label: "المنتج",
    links: [
      ["وحدات النظام", "/features"],
      ["تطبيقات الجوال", "/mobile-apps"],
      ["إدارة الفروع", "/multi-branch"],
      ["الربط مع خدمات أخرى", "/integrations"],
    ],
  },
  {
    key: "partners",
    label: "الشركاء",
    links: [
      ["المدارس متعددة الفروع", "/multi-branch"],
      ["المجموعات التعليمية", "/platform"],
    ],
  },
  {
    key: "resources",
    label: "الموارد",
    links: [
      ["الأسئلة الشائعة", "/#faq"],
      ["جولة وحدات النظام", "/features"],
      ["تطبيقات الجوال", "/mobile-apps"],
    ],
  },
  {
    key: "about",
    label: "عن EduBridge",
    links: [
      ["عن المنصة", "/platform"],
      ["ما الذي يشمله النظام؟", "/features"],
    ],
  },
] as const;

export default function PublicNavbar() {
  const { currency, setCurrency } = useErp();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const closeMenus = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header ref={headerRef} className={`public-navbar ${scrolled ? "is-scrolled" : ""}`}>
      <div className="public-nav-inner">
        <Link
          href="/"
          className="public-brand"
          aria-label="EduBridge، الصفحة الرئيسية"
          onClick={closeMenus}
        >
          <Image src="/edubridge-mark.png" width={128} height={94} alt="" priority />
          <span>
            <strong>EduBridge</strong>
            <small>نظام متكامل لإدارة المدارس</small>
          </span>
        </Link>

        <button
          className="public-mobile-menu"
          type="button"
          aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((value) => !value)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`public-nav-content ${mobileOpen ? "is-open" : ""}`} aria-label="التنقل الرئيسي">
          <div className="public-nav-links">
            {navigationMenus.slice(0, 2).map((menu) => (
              <div
                className="public-nav-dropdown"
                key={menu.key}
                onPointerEnter={(event) => event.pointerType === "mouse" && setOpenMenu(menu.key)}
                onPointerLeave={(event) => event.pointerType === "mouse" && setOpenMenu((current) => current === menu.key ? null : current)}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={openMenu === menu.key}
                  onClick={() => {
                    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
                    setOpenMenu((current) => supportsHover ? menu.key : current === menu.key ? null : menu.key);
                  }}
                >
                  {menu.label} <ChevronDown size={15} />
                </button>
                {openMenu === menu.key && (
                  <div className="public-dropdown-menu">
                    {menu.links.map(([label, href]) => (
                      <Link key={`${menu.key}-${href}-${label}`} href={href} onClick={closeMenus}>
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link href="/pricing" onClick={closeMenus}>
              الأسعار
            </Link>
            {navigationMenus.slice(2).map((menu) => (
              <div
                className="public-nav-dropdown"
                key={menu.key}
                onPointerEnter={(event) => event.pointerType === "mouse" && setOpenMenu(menu.key)}
                onPointerLeave={(event) => event.pointerType === "mouse" && setOpenMenu((current) => current === menu.key ? null : current)}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={openMenu === menu.key}
                  onClick={() => {
                    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
                    setOpenMenu((current) => supportsHover ? menu.key : current === menu.key ? null : menu.key);
                  }}
                >
                  {menu.label} <ChevronDown size={15} />
                </button>
                {openMenu === menu.key && (
                  <div className="public-dropdown-menu">
                    {menu.links.map(([label, href]) => (
                      <Link key={`${menu.key}-${href}-${label}`} href={href} onClick={closeMenus}>
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="public-nav-actions">
            <label className="currency-picker">
              <span className="sr-only">العملة</span>
              <Globe2 size={15} aria-hidden="true" />
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value as CurrencyCode)}
                aria-label="اختر الدولة والعملة"
              >
                {CURRENCY_OPTIONS.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.country} · {item.code}
                  </option>
                ))}
              </select>
            </label>
            <Link className="public-nav-live" href="/erp" onClick={closeMenus}>
              جرّب النظام الحي
            </Link>
            <BookingTrigger className="public-button public-button-primary">
              احجز عرضًا للمدرسة
            </BookingTrigger>
          </div>
        </nav>
      </div>
    </header>
  );
}
