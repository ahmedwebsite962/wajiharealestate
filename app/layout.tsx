import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import LayoutShell from "@/components/LayoutShell";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://wajiharealestate.com";
const BRAND_NAME = "واجهة للتسويق العقاري | WAJIHA Real Estate";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "واجهة للتسويق العقاري | WAJIHA Real Estate — مشاريع المدن الجديدة في مصر",
  description:
    "استثمارك العقاري الأمثل في واجهة واحدة. اكتشف أحدث المشاريع السكنية والتجارية والساحلية في العاصمة الإدارية الجديدة، القاهرة الجديدة، والعلمين الجديدة.",
  keywords: [
    "واجهة للتسويق العقاري",
    "WAJIHA Real Estate",
    "مشاريع المدن الجديدة في مصر",
    "كمبوندات العاصمة الإدارية الجديدة",
    "مشاريع القاهرة الجديدة",
    "مشاريع العلمين الجديدة",
    "كمبوندات الشيخ زايد",
  ],
  authors: [{ name: BRAND_NAME, url: SITE_URL }],
  creator: BRAND_NAME,
  publisher: BRAND_NAME,
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-[family-name:var(--font-cairo)] bg-[#0b0d10] text-white antialiased selection:bg-[#d4af37]/30 selection:text-[#f6e2a1]">
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}