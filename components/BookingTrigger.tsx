"use client";

import type { ReactNode } from "react";

export default function BookingTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("edubridge:open-booking"))}
    >
      {children}
    </button>
  );
}
