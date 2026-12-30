import Link from "next/link";
import { Eyebrow } from "@/components/ui/Brand";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";

export const steps = [
  { title: "Tell us about your trip", text: "Share your dates, interests and travel style through our journey planner or on WhatsApp. It takes a few minutes." },
  { title: "We understand your needs", text: "A member of our team replies personally to clarify details, suggest ideas and answer questions." },
  { title: "We arrange your journey", text: "You receive a clear itinerary and quotation. Once you approve it, we handle permits, stays and transport." },
  { title: "You explore Rwanda with confidence", text: "Travel knowing someone local is looking after the details, and is one message away throughout." },
];

export function HowItWorks({ compact = false }: { compact?: boolean }) {
  return (
    <section aria-labelledby="how-title" className="section-y">
      <div className="container-x">
        <div className="max-w-2xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 id="how-title" className="t-heading mt-6">Four simple steps to Rwanda.</h2>
        </div>
        <ol className="relative mt-14 grid gap-12 md:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
          <span className="absolute top-[1.9rem] right-0 left-0 hidden h-px bg-line lg:block" aria-hidden="true" />
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 140} className="relative">
              <span className="relative z-10 grid h-[3.8rem] w-[3.8rem] place-items-center rounded-full border border-line bg-mist font-[family-name:var(--font-display)] text-headline text-kivu">
                {i + 1}
              </span>
              <h3 className="mt-7 text-subtitle font-semibold">{s.title}</h3>
              <p className="t-body mt-3 text-stone">{s.text}</p>
            </Reveal>
          ))}
        </ol>
        {!compact && (
          <div className="mt-14 flex flex-col gap-3 sm:flex-row">
            <Link href="/plan" className="btn btn-primary">Start planning</Link>
            <WhatsAppLink>Message us</WhatsAppLink>
            <EmailLink>Email us</EmailLink>
          </div>
        )}
      </div>
    </section>
  );
}
