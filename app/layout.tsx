import type { Metadata } from "next";
import "./globals.css";
import "./public-marketing.css";
import { ErpProvider } from "@/context/ErpContext";
import ToastHost from "@/components/ToastHost";

export const metadata: Metadata = {
  title: {
    template: "%s | EduBridge",
    default: "EduBridge | نظام إدارة المدارس والمجموعات التعليمية",
  },
  description:
    "نظام ERP تعليمي يربط شؤون الطلاب والمالية والموارد البشرية والنقل والبوابات المدرسية.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-font="tajawal"
      data-theme="edubridge-minimal"
      data-sidebar="dark"
      data-font-size="md"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Alexandria:wght@400;500;600;700&family=Cairo:wght@400;500;600;700;800&family=Noto+Kufi+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Readex+Pro:wght@400;500;600;700&family=Tajawal:wght@400;500;700;800&display=swap"
        />
      </head>
      <body>
        <ErpProvider>
          {children}
          <ToastHost />
        </ErpProvider>
      </body>
    </html>
  );
}
