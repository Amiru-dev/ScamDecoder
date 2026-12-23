import { AgentPipeline } from "@/components/landing/AgentPipeline";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { SampleCases } from "@/components/landing/SampleCases";
import { TrustSection } from "@/components/landing/TrustSection";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <ProblemSection />
        <AgentPipeline />
        <SampleCases />
        <TrustSection />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
