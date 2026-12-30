
import HeroBanner from "@/components/HeroBanner";
import TrustMetrics from "@/components/TrustMetrics";
import DepartmentSpecialty from "@/components/DepartmentSpecialty";
import HowCareSyncWorks from "@/components/HowCareSyncWorks";
import FeaturedSpecialistsSection from "@/components/FeaturedSpecialistsSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroBanner />
      <TrustMetrics/>
      <DepartmentSpecialty />
      <FeaturedSpecialistsSection />
      <HowCareSyncWorks />
    </main>
  );
}