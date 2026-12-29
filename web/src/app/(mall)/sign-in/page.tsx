import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/orx";
import { SignInFlow } from "@/components/mall/SignInFlow";
import { getMe, getSignInMethod, sessionEnded } from "@/lib/mall/account";
import { safeNext } from "@/lib/mall/cookies";
import { mallText } from "@/lib/mall/text";

const t = mallText();

export const metadata: Metadata = { title: t.signIn.title, robots: { index: false } };

/** WEB-018 sign-in with an SMS code. Already signed in: straight on to `next`. */
export default function SignInPage(props: PageProps<"/sign-in">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-md border border-hairline bg-card p-6 md:p-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-headline font-semibold text-fg">{t.signIn.title}</h1>
        <p className="text-body text-fg-muted">{t.signIn.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <SignInBody {...props} />
      </Suspense>
    </div>
  );
}

async function SignInBody({ searchParams }: PageProps<"/sign-in">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  const me = await getMe();
  // Signed in but no name yet: stay here so the flow can ask for it.
  if (me?.name) redirect(next);
  return <SignInFlow next={next} ended={!me && (await sessionEnded())} needsName={!!me} method={await getSignInMethod()} />;
}
