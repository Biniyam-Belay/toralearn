import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { HeroSection } from "@/components/landing/HeroSection";
import { TrustedBy } from "@/components/landing/TrustedBy";
import { FeatureShowcase } from "@/components/landing/FeatureShowcase";
import { CurriculumRoadmap } from '@/components/landing/CurriculumRoadmap';

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#FF4D29] selection:text-white flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 w-full">
        <HeroSection />
        {/* <TrustedBy /> */}
        <CurriculumRoadmap />
        <FeatureShowcase />
      </main>


      <Footer />
    </div >
  );
}