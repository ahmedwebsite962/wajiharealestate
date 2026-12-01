import type { Metadata } from "next";
import PrivacyPolicy from "@/components/privacy-policy";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com";

export const metadata: Metadata = {
  title: "سياسة الخصوصية | واجهة للتسويق العقاري",
  description:
    "تعرّف على كيفية جمع واجهة للتسويق العقاري لبياناتك الشخصية واستخدامها وحمايتها، وحقوقك وفق قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020.",
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    title: "سياسة الخصوصية | واجهة للتسويق العقاري",
    description: "كيف نجمع بياناتك ونستخدمها ونحميها، وما هي حقوقك وكيف تمارسها.",
    url: `${SITE_URL}/privacy-policy`,
    siteName: "واجهة للتسويق العقاري",
    locale: "ar_EG",
    type: "website",
  },
};

export default function Page() {
  return (
    <main>
      <PrivacyPolicy />
    </main>
  );
}