import Hero from "@/components/Hero";
import HotOffers from "@/components/HotOffers";
import CityProjectsTicker, { type TickerArea } from "@/components/CityProjectsTicker";
import Installment from "@/components/Installment";
import MapSection from "@/components/map-section";
import { sanityClient } from "@/sanity/lib/client";
import { HOME_AREAS_PROJECTS_QUERY } from "@/sanity/lib/queries";

export const revalidate = 60;

async function getAreas(): Promise<TickerArea[]> {
  try {
    const areas = await sanityClient.fetch<TickerArea[]>(
      HOME_AREAS_PROJECTS_QUERY,
      {},
      { next: { revalidate: 60 } }
    );
    return (areas || []).map((a) => ({ ...a, projects: a.projects || [] }));
  } catch (err) {
    console.error("[home] failed to load areas", err);
    return [];
  }
}

export default async function HomePage() {
  const areas = await getAreas();

  return (
    <main className="min-h-screen bg-[#0b0d10]">
      <Hero />
      <HotOffers />
      <CityProjectsTicker areas={areas} />
      <Installment />
      <MapSection />
    </main>
  );
}
