import Hero from "@/components/Hero";
import HotOffers from "@/components/HotOffers";
import NewCities from "@/components/newcities";
import Installment from "@/components/Installment";
import MapSection from "@/components/map-section";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0b0d10]">
      <Hero />
      <HotOffers />
      <NewCities />
      <Installment />
      <MapSection />
    </main>
  );
}