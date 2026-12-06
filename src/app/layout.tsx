import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "كَش كِش | تنسيق مناسبتك",
  description: "منصة ثيمات وتنسيق المناسبات",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-background font-sans text-gray-dark-2 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
