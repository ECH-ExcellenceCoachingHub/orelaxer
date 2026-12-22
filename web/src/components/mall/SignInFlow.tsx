"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { Banner, Button, OtpInput, TextField } from "@/components/orx";
import { requestCode, saveName, verifyCode } from "@/lib/mall/actions";
import { fill, mallText } from "@/lib/mall/text";

type Step = { name: "phone" } | { name: "code"; phone: string } | { name: "profile" };

/** Phone → SMS code → name (first time only). Same flow as the customer app. */
export function SignInFlow({ next, ended, needsName = false }: { next: string; ended: boolean; needsName?: boolean }) {
  const t = mallText().signIn;
  const [step, setStep] = useState<Step>(needsName ? { name: "profile" } : { name: "phone" });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [resendAt, setResendAt] = useState(0);

  const send = (phone: string) =>
    startTransition(async () => {
      setError(null);
      const res = await requestCode(phone);
      if (!res.ok) return setError(res.message);
      setResendAt(Date.now() + res.resendInSeconds * 1000);
      setStep({ name: "code", phone: res.phone });
    });

  return (
    <div className="flex flex-col gap-5">
      {ended && step.name === "phone" && <Banner tone="warning">{t.sessionEnded}</Banner>}
      {error && <Banner tone="error">{error}</Banner>}

      {step.name === "phone" && (
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            send(String(new FormData(e.currentTarget).get("phone") ?? ""));
          }}
        >
          <TextField name="phone" label={t.phone} hint={t.phoneHint} type="tel" inputMode="tel" autoComplete="tel" required autoFocus />
          <Button type="submit" loading={pending} fullWidth>
            {pending ? t.sending : t.sendCode}
          </Button>
        </form>
      )}

      {step.name === "code" && (
        <CodeStep
          phone={step.phone}
          next={next}
          resendAt={resendAt}
          onResend={() => send(step.phone)}
          onChangeNumber={() => {
            setError(null);
            setStep({ name: "phone" });
          }}
          onNeedsName={() => setStep({ name: "profile" })}
          onError={setError}
          resending={pending}
        />
      )}

      {step.name === "profile" && <ProfileStep next={next} onError={setError} />}

      <p className="text-caption text-fg-muted">
        {t.terms.split(/(\{terms\}|\{privacy\})/).map((part, i) =>
          part === "{terms}" ? (
            <Link key={i} href="/terms" className="underline">
              {t.termsLink}
            </Link>
          ) : part === "{privacy}" ? (
            <Link key={i} href="/privacy" className="underline">
              {t.privacyLink}
            </Link>
          ) : (
            part
          ),
        )}
      </p>
    </div>
  );
}

function CodeStep({
  phone,
  next,
  resendAt,
  resending,
  onResend,
  onChangeNumber,
  onNeedsName,
  onError,
}: {
  phone: string;
  next: string;
  resendAt: number;
  resending: boolean;
  onResend: () => void;
  onChangeNumber: () => void;
  onNeedsName: () => void;
  onError: (message: string | null) => void;
}) {
  const t = mallText().signIn;
  const [code, setCode] = useState("");
  const [pending, startTransition] = useTransition();
  const wait = useCountdown(resendAt);

  const verify = (value: string) =>
    startTransition(async () => {
      onError(null);
      const res = await verifyCode(phone, value, next);
      // On success without a name to collect, the action redirects and we never get here.
      if (!res.ok) {
        setCode("");
        onError(res.message);
      } else onNeedsName();
    });

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (code.length === 6) verify(code);
      }}
    >
      <p className="text-body text-fg">{fill(t.codeSentTo, { phone })}</p>
      <OtpInput value={code} onChange={setCode} onComplete={verify} label={t.codeLabel} />
      <Button type="submit" loading={pending} disabled={code.length !== 6} fullWidth>
        {pending ? t.verifying : t.verify}
      </Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="tertiary" onClick={onChangeNumber}>
          {t.changeNumber}
        </Button>
        <Button variant="tertiary" onClick={onResend} disabled={wait > 0} loading={resending}>
          {wait > 0 ? fill(t.resendIn, { seconds: wait }) : t.resend}
        </Button>
      </div>
    </form>
  );
}

function ProfileStep({ next, onError }: { next: string; onError: (message: string | null) => void }) {
  const t = mallText().signIn;
  const [pending, startTransition] = useTransition();
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get("name") ?? "");
        startTransition(async () => {
          onError(null);
          const res = await saveName(name, next);
          if (!res.ok) onError(res.message);
        });
      }}
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-title font-semibold text-fg">{t.nameTitle}</h2>
        <p className="text-body text-fg-muted">{t.nameIntro}</p>
      </div>
      <TextField name="name" label={t.name} autoComplete="name" required minLength={2} maxLength={80} autoFocus />
      <Button type="submit" loading={pending} fullWidth>
        {pending ? t.saving : t.save}
      </Button>
    </form>
  );
}

/** Whole seconds left until `until` (a timestamp), ticking once a second. */
function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [until]);
  return Math.max(0, Math.ceil((until - now) / 1000));
}
