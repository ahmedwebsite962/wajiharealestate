import type { Metadata } from "next";
import AboutPage from "@/components/about-page";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://wajiharealestate.com";

export const metadata: Metadata = {
  title: "من نحن | واجهة للتسويق العقاري - وسيط عقاري موثوق للمدن الجديدة",
  description:
    "تعرّف على واجهة للتسويق العقاري: قصتنا ورؤيتنا وفريقنا واعتماداتنا الرسمية، وكيف نرافقك من الاستشارة المجانية حتى استلام وحدتك في العاصمة الإدارية والقاهرة الجديدة والعلمين الجديدة.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "من نحن | واجهة للتسويق العقاري",
    description:
      "وسيط عقاري بأرقام واضحة وإجراءات موثّقة ورأي محايد بين المطورين. تعرّف على قصتنا وفريقنا واعتماداتنا.",
    url: `${SITE_URL}/about`,
    siteName: "واجهة للتسويق العقاري",
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/logo.jpeg", alt: "شعار واجهة للتسويق العقاري" }],
  },
};

export default function Page() {
  return (
    <main>
      <AboutPage />
    </main>
  );
}