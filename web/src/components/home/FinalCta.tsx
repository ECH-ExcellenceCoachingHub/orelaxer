import Link from "next/link";
import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { ReflectionBars } from "@/components/ui/Brand";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { EmailLink } from "@/components/ui/EmailLink";
import type { ImageKey } from "@/content/images";

export function FinalCta({
  image = "burera-islands",
  title = "Your Rwanda journey starts here.",
  text = "Tell us what you dream of seeing. We'll shape it into a journey, and take care of every detail along the way.",
}: {
  image?: ImageKey;
  title?: string;
  text?: string;
}) {
  return (
    <section aria-labelledby="cta-title" className="on-dark relative isolate overflow-hidden bg-ink text-mist">
      <div className="absolute inset-0 -z-10">
        <Photo image={image} fill sizes="100vw" />
        <div className="absolute inset-0 bg-ink/55" />
      </div>
      <div className="container-x flex min-h-[34rem] flex-col items-center justify-center py-24 text-center lg:min-h-[40rem]">
        <ReflectionBars tone="sand" animated />
        <h2 id="cta-title" className="t-display mt-8 max-w-[14ch]">{title}</h2>
        <p className="t-lead mt-6 max-w-xl text-mist/85">{text}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/plan" className="btn btn-light">Plan Your Journey</Link>
          <WhatsAppLink variant="outline">Chat on WhatsApp</WhatsAppLink>
          <EmailLink variant="outline">Email us</EmailLink>
        </div>
        <PhotoCredit image={image} className="absolute right-[var(--gutter)] bottom-4 text-mist/55" />
      </div>
    </section>
  );
}
