import { Banner, Button, EmptyState } from "@/components/orx";
import { sessionEnded } from "@/lib/mall/account";
import { mallText } from "@/lib/mall/text";

/** Shown in place of account content when signed out; SY-011 when the session just ended. */
export async function SignInPrompt({ next, title, hint }: { next: string; title: string; hint: string }) {
  const t = mallText();
  const ended = await sessionEnded();
  return (
    <div className="flex flex-col gap-4">
      {ended && <Banner tone="warning">{t.signIn.sessionEnded}</Banner>}
      <EmptyState icon="info" title={title} action={<Button href={`/sign-in?next=${encodeURIComponent(next)}`}>{t.nav.signIn}</Button>}>
        {hint}
      </EmptyState>
    </div>
  );
}
