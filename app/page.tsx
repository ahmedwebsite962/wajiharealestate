import type { Metadata } from "next";
import Hero from "@/components/Hero";
import HotOffers, { type Offer, type OfferKind } from "@/components/HotOffers";
import CityProjectsTicker, { type TickerArea } from "@/components/CityProjectsTicker";
import Installment from "@/components/Installment";
import MapSection from "@/components/map-section";
import { sanityClient } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";
import { HOME_AREAS_PROJECTS_QUERY, HOT_OFFERS_QUERY } from "@/sanity/lib/queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "واجهة للتسويق العقاري | مشاريع المدن الجديدة في مصر" },
  alternates: { canonical: "/" },
};

type HomeArea = TickerArea & { projectsCount?: number };

type OfferRow = {
  _id: string;
  title: string;
  slug: string;
  mainImage?: { asset?: unknown; alt?: string } | null;
  hot: boolean;
  kind?: OfferKind | null;
  headline?: string | null;
  endsAt?: string | null;
  startingPrice?: number | null;
  downPayment?: string | null;
  installmentYears?: number | null;
  cashDiscount?: string | null;
  deliveryStatus?: string | null;
  area?: string | null;
  developer?: string | null;
};

async function safeFetch<T>(query: string, fallback: T, label: string): Promise<T> {
  try {
    return (await sanityClient.fetch<T>(query, {}, { next: { revalidate: 60 } })) ?? fallback;
  } catch (err) {
    console.error(`[home] failed to load ${label}`, err);
    return fallback;
  }
}

/* بيحوّل المشروع لكارت عرض بشروطه الحقيقية من Sanity (من غير بيانات وهمية) */
function toOffer(p: OfferRow): Offer | null {
  if (!p.mainImage?.asset) return null;
  const kind: OfferKind = p.kind || (p.cashDiscount ? "cash" : "installment");
  const years = p.installmentYears;

  const seal =
    kind === "cash" && p.cashDiscount
      ? { big: p.cashDiscount, small: "خصم كاش" }
      : kind === "installment" && years
        ? { big: `${years}`, small: "سنوات تقسيط" }
        : kind === "eoi"
          ? { big: "EOI", small: "مفتوح" }
          : { big: "جديد", small: "إطلاق" };

  const headline =
    p.headline ||
    (kind === "cash" && p.cashDiscount
      ? `خصم ${p.cashDiscount} عند السداد كاش`
      : p.downPayment && years
        ? `مقدم ${p.downPayment} وتقسيط حتى ${years} سنوات`
        : "أسعار المطور الرسمية وأنظمة سداد مرنة");

  const terms = [
    p.downPayment && `مقدم ${p.downPayment}`,
    years && `تقسيط حتى ${years} سنوات`,
    kind !== "cash" && p.cashDiscount && `خصم كاش ${p.cashDiscount}`,
    p.deliveryStatus && `الاستلام: ${p.deliveryStatus}`,
  ].filter(Boolean) as string[];

  return {
    id: p._id,
    kind,
    hot: p.hot,
    project: p.title,
    developer: p.developer || "",
    location: p.area || "",
    image: urlFor(p.mainImage).width(720).height(450).fit("crop").auto("format").quality(70).url(),
    headline,
    seal,
    terms,
    startingPrice:
      typeof p.startingPrice === "number" ? `تبدأ من ${p.startingPrice.toLocaleString("en-US")} ج.م` : undefined,
    endsAt: p.endsAt || undefined,
    href: `/projects/${p.slug}`,
  };
}

export default async function HomePage() {
  const [rawAreas, offerRows] = await Promise.all([
    safeFetch<HomeArea[]>(HOME_AREAS_PROJECTS_QUERY, [], "areas"),
    safeFetch<OfferRow[]>(HOT_OFFERS_QUERY, [], "offers"),
  ]);

  const areas = rawAreas.map((a) => ({ ...a, projects: a.projects || [] }));
  const counts = Object.fromEntries(areas.map((a) => [a.slug, a.projectsCount ?? a.projects.length]));
  const offers = offerRows.map(toOffer).filter((o): o is Offer => o !== null);

  return (
    <main className="wj-page-main">
      <Hero />
      {offers.length > 0 && <HotOffers offers={offers} />}
      <CityProjectsTicker areas={areas} />
      <Installment />
      <MapSection counts={counts} />
    </main>
  );
}
