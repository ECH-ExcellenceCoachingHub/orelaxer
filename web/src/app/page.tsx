import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { DiscoverSection } from "@/components/home/DiscoverSection";
import { ExperiencesSection } from "@/components/home/ExperiencesSection";
import { StaySection } from "@/components/home/StaySection";
import { TransportSection } from "@/components/home/TransportSection";
import { MallSection } from "@/components/home/MallSection";
import { PartnerSection } from "@/components/home/PartnerSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { StorySection } from "@/components/home/StorySection";
import { Testimonials } from "@/components/home/Testimonials";
import { FinalCta } from "@/components/home/FinalCta";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Rwanda tour operator: gorilla trekking, safaris & stays",
    description:
      "Plan your Rwanda journey with ORELAXER, a Rwanda-based travel company arranging gorilla trekking, Akagera safaris, Lake Kivu escapes, cultural experiences, accommodation and airport transfers, plus groceries delivered across Kigali through ORELAXER Mall.",
    path: "/",
  }),
  title: { absolute: "ORELAXER | Rwanda tour operator: gorilla trekking, safaris & stays" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <DiscoverSection />
      <ExperiencesSection />
      <StaySection />
      <TransportSection />
      <MallSection />
      <PartnerSection />
      <HowItWorks />
      <StorySection />
      <Testimonials />
      <FinalCta />
    </>
  );
}
