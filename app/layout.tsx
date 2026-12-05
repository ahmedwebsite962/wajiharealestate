import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import LayoutShell from "@/components/LayoutShell";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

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
      <body>
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}