"use client";

import { localToday, useToday } from "@/lib/useToday";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ARRANGEMENTS,
  INTERESTS,
  TRAVEL_STYLES,
  buildJourneyMessage,
  emptyJourneyRequest,
  formatDate,
  nightsBetween,
  travellersLabel,
  validateAll,
  validateStep,
  whatsappUrl,
  type JourneyRequest,
  type ValidationErrors,
} from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { WhatsAppGlyph } from "@/components/ui/BrandIcon";
import { EmailSend } from "@/components/forms/EmailSend";
import { ReflectionBars } from "@/components/ui/Brand";

export type PlannerConfig = {
  whatsappNumber: string; // "" when not configured
  email: string; // "" when not configured
  destinations: string[];
  /** Server-rendered step visuals (one per step, index-aligned). */
  visuals: React.ReactNode[];
};

const STEPS = [
  { key: "interests", label: "Interests", title: "What are you interested in?", hint: "Choose as many as you like." },
  { key: "destinations", label: "Destinations", title: "Where would you like to go?", hint: "Pick places, or tell us in your own words." },
  { key: "dates", label: "Dates", title: "When are you planning to travel?", hint: "Approximate dates are fine; tick flexible if they can move." },
  { key: "travellers", label: "Travellers", title: "How many people are travelling?", hint: "Gorilla trekking is for ages 15 and over; tell us about younger travellers and we'll plan around them." },
  { key: "style", label: "Style", title: "What type of experience do you prefer?", hint: "This helps us suggest the right stays and pace." },
  { key: "arrangements", label: "Arrangements", title: "Do you need additional arrangements?", hint: "Optional: select anything you'd like us to handle." },
  { key: "notes", label: "Details", title: "Anything else we should know?", hint: "Optional: celebrations, dietary needs, accessibility, pace, must-sees…" },
  { key: "contact", label: "Contact", title: "How can we reach you?", hint: "We reply on WhatsApp. Email is optional." },
  { key: "summary", label: "Review", title: "Review your travel request", hint: "Check everything, edit anything, then send it to us on WhatsApp." },
] as const;

const STORAGE_KEY = "orx-journey-draft-v1";
const NOT_SURE = "Not sure yet: please advise";


export function JourneyPlanner({ config, prefill }: { config: PlannerConfig; prefill?: Partial<JourneyRequest> }) {
  const uid = useId();
  const reduce = useReducedMotion();
  const [req, setReq] = useState<JourneyRequest>(() => ({ ...emptyJourneyRequest(), ...prefill }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const today = useToday();
  const [status, setStatus] = useState<"idle" | "sent" | "emailed" | "copied" | "copy-failed">("idle");
  const [direction, setDirection] = useState(1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hydrated = useRef(false);
  const [returnToSummary, setReturnToSummary] = useState(false);

  const waConfigured = config.whatsappNumber.length >= 8;
  const emailConfigured = config.email.length > 3;

  // Restore this tab's draft once, after hydration. sessionStorage doesn't
  // exist during prerender, so this has to sync after mount.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { req: JourneyRequest; step: number };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
        setReq((r) => ({ ...r, ...parsed.req, ...prefillMerge(parsed.req, prefill) }));
        setStep(Math.min(Math.max(parsed.step ?? 0, 0), STEPS.length - 1));
      }
    } catch {
      /* ignore corrupt drafts */
    }
    hydrated.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist draft for this browser session only.
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ req, step }));
    } catch {}
  }, [req, step]);

  const update = useCallback(<K extends keyof JourneyRequest>(key: K, value: JourneyRequest[K]) => {
    setReq((r) => ({ ...r, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setStatus("idle");
  }, []);

  const toggle = (key: "interests" | "destinations" | "arrangements", value: string) => {
    const list = req[key];
    update(key, list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
    setErrors({});
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      const top = headingRef.current?.closest("[data-planner]")?.getBoundingClientRect().top ?? 0;
      if (top < 0) window.scrollBy({ top: top - 100, behavior: reduce ? "auto" : "smooth" });
    });
  };

  const next = () => {
    const e = validateStep(step, req, today || localToday());
    if (Object.values(e).some(Boolean)) {
      setErrors(e);
      return;
    }
    if (returnToSummary) {
      setReturnToSummary(false);
      goTo(STEPS.length - 1);
      return;
    }
    goTo(Math.min(step + 1, STEPS.length - 1));
  };

  const back = () => goTo(Math.max(step - 1, 0));

  const edit = (target: number) => {
    setReturnToSummary(true);
    goTo(target);
  };

  const message = useMemo(() => buildJourneyMessage(req), [req]);
  const allErrors = useMemo(() => (today ? validateAll(req, today) : {}), [req, today]);
  const ready = step === STEPS.length - 1 && !Object.values(allErrors).some(Boolean);
  const waHref = waConfigured ? whatsappUrl(message, config.whatsappNumber) : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setStatus("copied");
    } catch {
      setStatus("copy-failed");
    }
  };

  const fieldId = (name: string) => `${uid}-${name}`;
  const errId = (name: string) => `${uid}-${name}-error`;
  const err = (name: keyof JourneyRequest) =>
    errors[name] ? (
      <p id={errId(name)} role="alert" className="field-error">
        {errors[name]}
      </p>
    ) : null;

  const destinationOptions = [...config.destinations, NOT_SURE];
  const nights = nightsBetween(req.arrival, req.departure);
  const s = STEPS[step];

  return (
    <div data-planner className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Visual column: changes per step, like turning the pages of a journal */}
      <aside className="hidden lg:col-span-5 lg:block" aria-hidden="true">
        <div className="sticky top-[calc(var(--header-h)+2rem)]">
          <div className="arch relative aspect-[4/5] bg-kivu">
            {config.visuals.map((v, i) => (
              <div
                key={i}
                className={cn(
                  "absolute inset-0 transition-[opacity,clip-path] duration-[1000ms] ease-[var(--ease-tide)]",
                  i === step ? "opacity-100 [clip-path:inset(0_0_0_0)]" : "opacity-0 [clip-path:inset(100%_0_0_0)]",
                )}
              >
                {v}
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-4">
            <ReflectionBars />
            <p className="text-body-small text-stone">A request for assistance, not a booking. We reply personally with options and a quotation.</p>
          </div>
        </div>
      </aside>

      <div className="lg:col-span-7">
        {/* Progress: a horizon line with stops */}
        <nav aria-label="Planner progress" className="mb-10">
          <p className="t-label text-teal">
            Step {step + 1} of {STEPS.length} · {s.label}
          </p>
          <ol className="mt-4 flex items-center gap-1.5">
            {STEPS.map((st, i) => (
              <li key={st.key} className="flex-1">
                <span
                  className={cn(
                    "block h-[3px] rounded-full transition-colors duration-500",
                    i < step ? "bg-kivu" : i === step ? "bg-tan" : "bg-line",
                  )}
                />
                <span className="sr-only">
                  {st.label}
                  {i < step ? " (completed)" : i === step ? " (current)" : ""}
                </span>
              </li>
            ))}
          </ol>
        </nav>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step < STEPS.length - 1) next();
          }}
        >
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.fieldset
              key={step}
              custom={direction}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -28 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0"
            >
              <legend className="contents">
                <h2 ref={headingRef} tabIndex={-1} className="t-title outline-none">
                  {s.title}
                </h2>
              </legend>
              <p className="field-hint mt-3 mb-8">{s.hint}</p>

              {step === 0 && (
                <div>
                  <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-describedby={errors.interests ? errId("interests") : undefined}>
                    {INTERESTS.map((i) => (
                      <label key={i} className="chip">
                        <input type="checkbox" checked={req.interests.includes(i)} onChange={() => toggle("interests", i)} />
                        <span className="chip-mark" aria-hidden="true" />
                        {i}
                      </label>
                    ))}
                  </div>
                  {err("interests")}
                </div>
              )}

              {step === 1 && (
                <div>
                  <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-describedby={errors.destinations ? errId("destinations") : undefined}>
                    {destinationOptions.map((d) => (
                      <label key={d} className="chip">
                        <input type="checkbox" checked={req.destinations.includes(d)} onChange={() => toggle("destinations", d)} />
                        <span className="chip-mark" aria-hidden="true" />
                        {d}
                      </label>
                    ))}
                  </div>
                  <div className="mt-6">
                    <label htmlFor={fieldId("other")} className="field-label">
                      Somewhere else? <span className="font-normal text-stone">(optional)</span>
                    </label>
                    <input
                      id={fieldId("other")}
                      className="input"
                      value={req.otherDestination}
                      onChange={(e) => update("otherDestination", e.target.value)}
                      placeholder="e.g. Congo Nile Trail, Huye, a specific lodge…"
                      maxLength={200}
                    />
                  </div>
                  {err("destinations")}
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor={fieldId("arrival")} className="field-label">Arrival date</label>
                    <input
                      id={fieldId("arrival")}
                      type="date"
                      className="input"
                      min={today || undefined}
                      value={req.arrival}
                      onChange={(e) => update("arrival", e.target.value)}
                      aria-invalid={!!errors.arrival}
                      aria-describedby={errors.arrival ? errId("arrival") : undefined}
                      required
                    />
                    {err("arrival")}
                  </div>
                  <div>
                    <label htmlFor={fieldId("departure")} className="field-label">Departure date</label>
                    <input
                      id={fieldId("departure")}
                      type="date"
                      className="input"
                      min={req.arrival || today || undefined}
                      value={req.departure}
                      onChange={(e) => update("departure", e.target.value)}
                      aria-invalid={!!errors.departure}
                      aria-describedby={errors.departure ? errId("departure") : undefined}
                      required
                    />
                    {err("departure")}
                  </div>
                  {nights && (
                    <p className="text-body text-kivu sm:col-span-2">
                      {nights} {nights === 1 ? "night" : "nights"} in Rwanda.
                    </p>
                  )}
                  <label className="chip sm:col-span-2">
                    <input type="checkbox" checked={req.datesFlexible} onChange={(e) => update("datesFlexible", e.target.checked)} />
                    <span className="chip-mark" aria-hidden="true" />
                    My dates are flexible
                  </label>
                </div>
              )}

              {step === 3 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <Stepper
                    id={fieldId("adults")}
                    label="Adults"
                    sub="Ages 18+"
                    value={req.adults}
                    min={1}
                    max={60}
                    onChange={(v) => update("adults", v)}
                    error={errors.adults}
                    errorId={errId("adults")}
                  />
                  <Stepper
                    id={fieldId("children")}
                    label="Children"
                    sub="Under 18"
                    value={req.children}
                    min={0}
                    max={30}
                    onChange={(v) => update("children", v)}
                    error={errors.children}
                    errorId={errId("children")}
                  />
                  <p className="text-body text-stone sm:col-span-2">
                    Travellers: <span className="font-semibold text-ink">{travellersLabel(req.adults, req.children)}</span>
                  </p>
                </div>
              )}

              {step === 4 && (
                <div>
                  <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Travel style" aria-describedby={errors.style ? errId("style") : undefined}>
                    {TRAVEL_STYLES.map((t) => (
                      <label key={t} className="chip">
                        <input type="radio" name={fieldId("style")} checked={req.style === t} onChange={() => update("style", t)} />
                        <span className="chip-mark" aria-hidden="true" />
                        {t}
                      </label>
                    ))}
                  </div>
                  {err("style")}
                </div>
              )}

              {step === 5 && (
                <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label="Additional arrangements">
                  {ARRANGEMENTS.map((a) => (
                    <label key={a} className="chip">
                      <input type="checkbox" checked={req.arrangements.includes(a)} onChange={() => toggle("arrangements", a)} />
                      <span className="chip-mark" aria-hidden="true" />
                      {a}
                    </label>
                  ))}
                </div>
              )}

              {step === 6 && (
                <div>
                  <label htmlFor={fieldId("notes")} className="field-label">
                    Preferences &amp; special requirements <span className="font-normal text-stone">(optional)</span>
                  </label>
                  <textarea
                    id={fieldId("notes")}
                    className="input"
                    rows={6}
                    maxLength={1500}
                    value={req.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    placeholder="e.g. It's our honeymoon; we'd love a lakeside stay. One of us is vegetarian. We prefer a relaxed pace."
                  />
                  <p className="field-hint mt-2 text-right">{req.notes.length}/1500</p>
                </div>
              )}

              {step === 7 && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <TextField id={fieldId("name")} label="Full name" autoComplete="name" value={req.name} onChange={(v) => update("name", v)} error={errors.name} errorId={errId("name")} required />
                  <TextField id={fieldId("country")} label="Country of residence" autoComplete="country-name" value={req.country} onChange={(v) => update("country", v)} error={errors.country} errorId={errId("country")} required />
                  <TextField id={fieldId("email")} label="Email address" optional type="email" autoComplete="email" value={req.email} onChange={(v) => update("email", v)} error={errors.email} errorId={errId("email")} />
                  <TextField
                    id={fieldId("whatsapp")}
                    label="WhatsApp number"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="+44 7700 900123"
                    value={req.whatsapp}
                    onChange={(v) => update("whatsapp", v)}
                    error={errors.whatsapp}
                    errorId={errId("whatsapp")}
                    required
                  />
                  <p className="text-caption leading-relaxed text-stone sm:col-span-2">
                    Your details are used only to respond to your request. Nothing is stored on our website: your message is sent from your own WhatsApp. See our <a href="/privacy" className="underline underline-offset-2">privacy policy</a>.
                  </p>
                </div>
              )}

              {step === 8 && (
                <Summary req={req} onEdit={edit} errors={allErrors} />
              )}
            </motion.fieldset>
          </AnimatePresence>

          {/* Navigation */}
          {step < STEPS.length - 1 ? (
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
              <button type="button" onClick={back} disabled={step === 0} className="btn-ghost-link text-stone disabled:invisible">
                <span aria-hidden="true">←</span> Back
              </button>
              <button type="submit" className="btn btn-primary">
                {returnToSummary ? "Save & review" : step === STEPS.length - 2 ? "Review request" : "Continue"}
              </button>
            </div>
          ) : (
            <div className="mt-10 border-t border-line pt-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {waHref ? (
                  <a
                    href={ready ? waHref : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!ready}
                    onClick={(e) => {
                      if (!ready) {
                        e.preventDefault();
                        return;
                      }
                      setStatus("sent");
                    }}
                    className={cn("btn btn-primary w-full !min-h-[3.75rem] !text-caption sm:w-auto", !ready && "pointer-events-none opacity-45")}
                  >
                    <WhatsAppGlyph size={20} /> Send my request on WhatsApp
                  </a>
                ) : (
                  <div className="border border-tan/50 bg-sand-soft p-5 text-body leading-relaxed">
                    <p className="font-semibold">Our WhatsApp line is being connected.</p>
                    <p className="mt-1 text-stone">
                      Your request is ready. Copy it below{emailConfigured ? " or send it by email" : ""}, and we&rsquo;ll reply as soon as possible.
                    </p>
                  </div>
                )}
                <EmailSend
                  email={config.email}
                  subject={`Travel request: ${req.name}`}
                  message={message}
                  valid={ready}
                  onSent={() => setStatus("emailed")}
                  label="Send my request by email"
                  className={cn(waHref ? "btn btn-outline" : "btn btn-primary", "w-full !min-h-[3.75rem] !text-caption sm:w-auto", !ready && "pointer-events-none opacity-45")}
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <button type="button" onClick={copy} disabled={!ready} className="btn-ghost-link text-kivu disabled:opacity-40">
                  Copy request text
                </button>
                <button type="button" onClick={back} className="btn-ghost-link text-stone">
                  <span aria-hidden="true">←</span> Back
                </button>
              </div>

              <div aria-live="polite" className="mt-6 min-h-6 text-body">
                {status === "sent" && (
                  <div className="border-l-2 border-teal pl-4">
                    <p className="font-semibold text-ink">WhatsApp should now be open with your request ready to send.</p>
                    <p className="mt-1 text-stone">
                      Press send in WhatsApp to deliver it. Didn&rsquo;t open?{" "}
                      <a href={waHref ?? undefined} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                        Try again
                      </a>{" "}
                      or copy the text above. Remember: this is a request for assistance; your journey is confirmed only after you approve our quotation.
                    </p>
                  </div>
                )}
                {status === "emailed" && (
                  <p className="border-l-2 border-teal pl-4 text-stone">
                    Your email app should now be open with your request written out. Press send there. Your journey is confirmed only after you approve our quotation.
                  </p>
                )}
                {status === "copied" && <p className="text-teal">Copied. Paste it into WhatsApp{emailConfigured ? " or an email" : ""} to send it to us.</p>}
                {status === "copy-failed" && <p className="field-error">Copying isn&rsquo;t available in this browser. Please select the text in the preview and copy it manually.</p>}
              </div>

              {!ready && Object.values(allErrors).some(Boolean) && (
                <p role="alert" className="field-error">Some details still need attention. Use the Edit links above.</p>
              )}

              <details className="group mt-8 border border-line bg-card">
                <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-body-small font-semibold">
                  Preview the WhatsApp message
                  <span aria-hidden="true" className="transition-transform group-open:rotate-45">+</span>
                </summary>
                <pre className="max-h-[28rem] overflow-auto border-t border-line px-5 py-4 font-sans text-body-small leading-relaxed whitespace-pre-wrap text-ink">
                  {message}
                </pre>
              </details>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

function prefillMerge(saved: JourneyRequest, prefill?: Partial<JourneyRequest>): Partial<JourneyRequest> {
  if (!prefill) return {};
  const out: Partial<JourneyRequest> = {};
  if (prefill.interests?.length) out.interests = Array.from(new Set([...(saved.interests ?? []), ...prefill.interests]));
  if (prefill.destinations?.length) out.destinations = Array.from(new Set([...(saved.destinations ?? []), ...prefill.destinations]));
  return out;
}

function Summary({ req, onEdit, errors }: { req: JourneyRequest; onEdit: (step: number) => void; errors: ValidationErrors }) {
  const destinations = [...req.destinations, ...(req.otherDestination.trim() ? [req.otherDestination.trim()] : [])];
  const nights = nightsBetween(req.arrival, req.departure);
  const rows: { label: string; value: React.ReactNode; step: number; error?: string }[] = [
    { label: "Customer", value: <>{req.name || "-"}<br /><span className="text-stone">{req.country || "-"} · {req.whatsapp || "-"}{req.email ? ` · ${req.email}` : ""}</span></>, step: 7, error: errors.name || errors.country || errors.whatsapp || errors.email },
    { label: "Travel dates", value: req.arrival && req.departure ? <>{formatDate(req.arrival)} → {formatDate(req.departure)}{nights ? <span className="text-stone"> · {nights} nights</span> : null}{req.datesFlexible ? <span className="text-stone"> · flexible</span> : null}</> : "-", step: 2, error: errors.arrival || errors.departure },
    { label: "Travellers", value: travellersLabel(req.adults, req.children), step: 3, error: errors.adults },
    { label: "Interests", value: req.interests.join(", ") || "-", step: 0, error: errors.interests },
    { label: "Destinations", value: destinations.join(", ") || "-", step: 1, error: errors.destinations },
    { label: "Services", value: req.arrangements.join(", ") || "None selected", step: 5 },
    { label: "Travel style", value: req.style || "-", step: 4, error: errors.style },
    { label: "Special requirements", value: req.notes.trim() || "None", step: 6 },
  ];
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-4 sm:grid-cols-[10rem_1fr_auto]">
          <dt className="t-label self-start pt-1 text-stone">{r.label}</dt>
          <dd className="col-span-2 row-start-2 text-body leading-relaxed break-words sm:col-span-1 sm:row-start-1 sm:col-start-2">
            {r.value}
            {r.error && <span className="field-error block">{r.error}</span>}
          </dd>
          <dd className="row-start-1 sm:col-start-3">
            <button type="button" onClick={() => onEdit(r.step)} className="text-caption font-semibold text-kivu underline underline-offset-4">
              Edit<span className="sr-only"> {r.label}</span>
            </button>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Stepper({ id, label, sub, value, min, max, onChange, error, errorId }: { id: string; label: string; sub: string; value: number; min: number; max: number; onChange: (v: number) => void; error?: string; errorId: string }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? Math.round(v) : min));
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} <span className="font-normal text-stone">· {sub}</span>
      </label>
      <div className="flex items-stretch">
        <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= min} className="grid w-14 place-items-center border border-r-0 border-line bg-card text-title text-kivu disabled:opacity-35" aria-label={`Fewer ${label.toLowerCase()}`}>
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="input !rounded-none text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        />
        <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= max} className="grid w-14 place-items-center border border-l-0 border-line bg-card text-title text-kivu disabled:opacity-35" aria-label={`More ${label.toLowerCase()}`}>
          +
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  errorId,
  optional,
  required,
  ...rest
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  errorId: string;
  optional?: boolean;
  required?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "id">) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {optional && <span className="font-normal text-stone">(optional)</span>}
      </label>
      <input
        id={id}
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        required={required}
        maxLength={160}
        {...rest}
      />
      {error && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
