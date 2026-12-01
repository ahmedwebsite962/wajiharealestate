import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Header from "@/components/header";
import Footer from "@/components/Footer";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "واجهة للتسويق العقاري | WAJIHA Real Estate — مشاريع المدن الجديدة في مصر",
  description:
    "استثمارك العقاري الأمثل في واجهة واحدة. اكتشف أحدث المشاريع السكنية والتجارية والساحلية في العاصمة الإدارية الجديدة، القاهرة الجديدة، والعلمين الجديدة.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-[family-name:var(--font-cairo)] bg-[#0b0d10] text-white antialiased selection:bg-[#d4af37]/30 selection:text-[#f6e2a1]">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}