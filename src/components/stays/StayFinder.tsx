"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useToday } from "@/lib/useToday";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChipGroup, SelectInput, Stepper, TextArea, TextInput } from "@/components/forms/Fields";
import { SendPanel } from "@/components/forms/SendPanel";
import { buildStayMessage, type StayRequest } from "@/lib/whatsapp";

export type StayCard = {
  slug: string;
  name: string;
  summary: string;
  suits: string;
  destinations: { slug: string; name: string }[];
  budgets: string[];
  maxGuests: number;
  image: React.ReactNode;
};

const ANY = "Any";

export function StayFinder({
  stays,
  destinations,
  budgets,
  whatsappNumber,
  email,
}: {
  stays: StayCard[];
  destinations: { slug: string; name: string }[];
  budgets: readonly string[];
  whatsappNumber: string;
  email: string;
}) {
  const uid = useId();
  const reduce = useReducedMotion();
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState(ANY);
  const [guests, setGuests] = useState(2);
  const [type, setType] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [rooms, setRooms] = useState("");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const today = useToday();

  const results = useMemo(
    () =>
      stays.filter(
        (s) =>
          (!destination || s.destinations.some((d) => d.slug === destination)) &&
          (budget === ANY || s.budgets.includes(budget)) &&
          guests <= s.maxGuests,
      ),
    [stays, destination, budget, guests],
  );

  const destName = destinations.find((d) => d.slug === destination)?.name ?? "";

  const errors: Partial<Record<"name" | "checkIn" | "checkOut", string>> = {};
  if (!name.trim()) errors.name = "Please tell us your name so we know who we're helping.";
  if (checkIn && today && checkIn < today) errors.checkIn = "Check-in can't be in the past.";
  if (checkIn && checkOut && checkOut <= checkIn) errors.checkOut = "Check-out must be after check-in.";
  if (checkOut && !checkIn) errors.checkIn = "Add a check-in date, or clear the check-out date.";
  const valid = Object.keys(errors).length === 0;
  const shown = showErrors ? errors : {};

  const request: StayRequest = {
    destination: destName,
    type,
    budget: budget === ANY ? "" : budget,
    guests,
    rooms,
    checkIn,
    checkOut,
    name,
    notes,
  };

  const choose = (stayName: string) => {
    setType(stayName);
    formRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), reduce ? 0 : 600);
  };

  const onInvalid = () => {
    setShowErrors(true);
    const first = errors.name ? `${uid}-name` : errors.checkIn ? `${uid}-in` : `${uid}-out`;
    document.getElementById(first)?.focus();
  };

  return (
    <div>
      {/* Filters */}
      <div className="border border-line bg-[#fffdf9] p-6 sm:p-8" role="search" aria-label="Filter accommodation types">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1.6fr_0.9fr]">
          <SelectInput
            id={`${uid}-dest`}
            label="Destination"
            value={destination}
            onChange={setDestination}
            placeholder="All of Rwanda"
            options={destinations.map((d) => ({ value: d.slug, label: d.name }))}
          />
          <ChipGroup legend="Budget range" name={`${uid}-budget`} options={[ANY, ...budgets]} value={budget} onChange={setBudget} columns="grid-cols-2 sm:grid-cols-4" />
          <Stepper id={`${uid}-guests`} label="Guests" value={guests} min={1} max={40} onChange={setGuests} />
        </div>
        <p className="mt-6 text-[0.875rem] text-stone" aria-live="polite">
          {results.length === 0
            ? "No stay types match those filters. Try widening them, or just ask us: we often find options beyond these categories."
            : `${results.length} type${results.length === 1 ? "" : "s"} of stay we can arrange${destName ? ` in ${destName}` : ""}${budget !== ANY ? ` · ${budget}` : ""}.`}
        </p>
      </div>

      {/* Results */}
      <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {results.map((s) => (
            <motion.li
              key={s.slug}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <article className="flex h-full flex-col">
                <div className="arch-soft relative aspect-[4/5] overflow-hidden bg-sand">{s.image}</div>
                <h3 className="t-title mt-6">{s.name}</h3>
                <p className="t-body mt-3 text-stone">{s.summary}</p>
                <p className="mt-3 text-[0.875rem] leading-relaxed"><span className="font-semibold">Suits:</span> {s.suits}</p>
                <p className="mt-3 text-[0.8125rem] leading-relaxed text-stone">
                  {s.budgets.join(" · ")} &nbsp;|&nbsp; {s.destinations.map((d) => d.name).join(", ")}
                </p>
                <div className="mt-auto pt-6">
                  <button type="button" onClick={() => choose(s.name)} className="btn btn-outline min-h-11 px-5" aria-describedby={`${uid}-form-title`}>
                    Request this stay
                  </button>
                </div>
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {/* Request */}
      <div ref={formRef} id="stay-request" className="mt-24 scroll-mt-[calc(var(--header-h)+1.5rem)] grid gap-12 border-t border-line pt-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="t-label text-teal">Accommodation request</p>
          <h2 id={`${uid}-form-title`} className="t-heading mt-5">Tell us where you&rsquo;d like to rest.</h2>
          <p className="t-body mt-5 text-stone">
            We&rsquo;ll come back with properties that fit, with current rates and availability. Nothing is reserved until you approve a quotation.
          </p>
        </div>
        <form
          className="grid gap-6 sm:grid-cols-2 lg:col-span-7 lg:col-start-6"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) onInvalid();
          }}
        >
          <SelectInput
            id={`${uid}-type`}
            label="Type of stay"
            value={type}
            onChange={setType}
            placeholder="Open to suggestions"
            options={stays.map((s) => s.name)}
            className="sm:col-span-2"
          />
          <TextInput id={`${uid}-in`} label="Check-in" type="date" min={today || undefined} value={checkIn} onChange={setCheckIn} optional error={shown.checkIn} />
          <TextInput id={`${uid}-out`} label="Check-out" type="date" min={checkIn || today || undefined} value={checkOut} onChange={setCheckOut} optional error={shown.checkOut} />
          <TextInput id={`${uid}-rooms`} label="Rooms" value={rooms} onChange={setRooms} optional placeholder="e.g. 2 doubles, 1 twin" />
          <TextInput id={`${uid}-name`} ref={nameRef} label="Your name" autoComplete="name" value={name} onChange={setName} error={shown.name} required />
          <TextArea id={`${uid}-notes`} label="Anything else?" optional rows={4} value={notes} onChange={setNotes} placeholder="Views, accessibility, dietary needs, a celebration…" className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <p className="mb-5 text-[0.875rem] text-stone">
              Summary: {guests} guest{guests === 1 ? "" : "s"}
              {destName ? ` · ${destName}` : ""}
              {budget !== ANY ? ` · ${budget}` : ""}. Change these with the filters above.
            </p>
            <SendPanel
              message={buildStayMessage(request)}
              valid={valid}
              onInvalid={onInvalid}
              whatsappNumber={whatsappNumber}
              email={email}
              subject="Accommodation request"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
