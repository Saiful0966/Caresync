
import HeroBanner from "@/components/HeroBanner";
import TrustMetrics from "@/components/TrustMetrics";
import DepartmentSpecialty from "@/components/DepartmentSpecialty";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <HeroBanner />
      <TrustMetrics/>
      <DepartmentSpecialty />
    </main>
  );
}