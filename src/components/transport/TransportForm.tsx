"use client";

import { useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useToday } from "@/lib/useToday";
import { ChipGroup, SelectInput, Stepper, TextArea, TextInput } from "@/components/forms/Fields";
import { SendPanel } from "@/components/forms/SendPanel";
import { buildTransportMessage, type TransportRequest } from "@/lib/whatsapp";

type Key = "service" | "pickup" | "destination" | "date" | "time" | "name";

export function TransportForm({
  services,
  luggage,
  whatsappNumber,
  email,
  initialService = "",
}: {
  initialService?: string;
  services: string[];
  luggage: readonly string[];
  whatsappNumber: string;
  email: string;
}) {
  const uid = useId();
  const today = useToday();
  const [t, setT] = useState<TransportRequest>({
    service: services.includes(initialService) ? initialService : "",
    pickup: "",
    destination: "",
    date: "",
    time: "",
    passengers: 2,
    luggage: luggage[1] ?? "",
    returnTrip: false,
    flightNumber: "",
    name: "",
    notes: "",
  });
  const [showErrors, setShowErrors] = useState(false);
  const set = <K extends keyof TransportRequest>(k: K, v: TransportRequest[K]) => setT((p) => ({ ...p, [k]: v }));

  const errors: Partial<Record<Key, string>> = {};
  if (!t.service) errors.service = "Choose the kind of transport you need.";
  if (!t.pickup.trim()) errors.pickup = "Where should we pick you up? A hotel, the airport or an address is fine.";
  if (!t.destination.trim()) errors.destination = "Where are you going?";
  if (!t.date) errors.date = "Choose a date.";
  else if (today && t.date < today) errors.date = "The date can't be in the past.";
  if (!t.time) errors.time = "Choose an approximate time.";
  if (!t.name.trim()) errors.name = "Please tell us your name.";
  const valid = Object.keys(errors).length === 0;
  const shown = showErrors ? errors : {};
  const isAirport = /airport/i.test(t.service);

  const onInvalid = () => {
    setShowErrors(true);
    const order: Key[] = ["service", "pickup", "destination", "date", "time", "name"];
    const first = order.find((k) => errors[k]);
    if (first) document.getElementById(`${uid}-${first}`)?.focus();
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) onInvalid();
      }}
      className="grid gap-6 sm:grid-cols-2"
    >
      <SelectInput id={`${uid}-service`} label="Service" value={t.service} onChange={(v) => set("service", v)} placeholder="Choose a service" options={services} error={shown.service} className="sm:col-span-2" />
      <TextInput id={`${uid}-pickup`} label="Pickup location" value={t.pickup} onChange={(v) => set("pickup", v)} placeholder={isAirport ? "Kigali International Airport" : "Hotel, address or landmark"} error={shown.pickup} autoComplete="off" />
      <TextInput id={`${uid}-destination`} label="Destination" value={t.destination} onChange={(v) => set("destination", v)} placeholder="Hotel, town or park" error={shown.destination} autoComplete="off" />
      <TextInput id={`${uid}-date`} label="Date" type="date" min={today || undefined} value={t.date} onChange={(v) => set("date", v)} error={shown.date} />
      <TextInput id={`${uid}-time`} label="Time" type="time" value={t.time} onChange={(v) => set("time", v)} error={shown.time} hint="Local time in Rwanda (CAT, UTC+2)" />
      {isAirport && (
        <TextInput id={`${uid}-flight`} label="Flight number" optional value={t.flightNumber} onChange={(v) => set("flightNumber", v)} placeholder="e.g. WB 101" hint="Helps the driver adjust to delays" className="sm:col-span-2" />
      )}
      <Stepper id={`${uid}-pax`} label="Passengers" value={t.passengers} min={1} max={60} onChange={(v) => set("passengers", v)} />
      <fieldset>
        <legend className="field-label">Return trip?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {["No", "Yes"].map((o) => (
            <label key={o} className="chip">
              <input type="radio" name={`${uid}-return`} checked={t.returnTrip === (o === "Yes")} onChange={() => set("returnTrip", o === "Yes")} />
              <span className="chip-mark" aria-hidden="true" />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
      <ChipGroup legend="Luggage" name={`${uid}-luggage`} options={luggage} value={t.luggage} onChange={(v) => set("luggage", v)} className="sm:col-span-2" />
      <TextInput id={`${uid}-name`} label="Your name" autoComplete="name" value={t.name} onChange={(v) => set("name", v)} error={shown.name} className="sm:col-span-2" />
      <TextArea id={`${uid}-notes`} label="Notes" optional rows={3} value={t.notes} onChange={(v) => set("notes", v)} placeholder="Child seats, accessibility needs, extra stops…" className="sm:col-span-2" />
      <div className="sm:col-span-2">
        <SendPanel
          message={buildTransportMessage(t)}
          valid={valid}
          onInvalid={onInvalid}
          whatsappNumber={whatsappNumber}
          email={email}
          subject="Transport request"
          label="Send transport request"
        />
      </div>
    </form>
  );
}

/** Reads ?service= from the URL (service cards link here). Render inside <Suspense>. */
export function TransportFormFromParams(props: Omit<Parameters<typeof TransportForm>[0], "initialService">) {
  const service = useSearchParams().get("service") ?? "";
  return <TransportForm key={service} {...props} initialService={service} />;
}
