"use client";

import { useState } from "react";
import {
  BasketLine,
  Button,
  CategoryTile,
  DateStrip,
  OtpInput,
  ProductCard,
  QuantityStepper,
  Tabs,
  TextField,
  type StripDay,
} from "@/components/orx";

/** Demo only: in the app these days come from the admin's delivery settings for the customer's zone. */
const DEMO_DAYS: StripDay[] = [
  { date: "2027-01-05", available: true },
  { date: "2027-01-06", available: false, note: "No delivery in this area" },
  { date: "2027-01-07", available: true },
  { date: "2027-01-08", available: false, note: "Past the cut-off" },
  { date: "2027-01-09", available: true },
  { date: "2027-01-12", available: true },
];

export function InteractiveDemos() {
  const [qty, setQty] = useState(2);
  const [tab, setTab] = useState("all");
  const [day, setDay] = useState<string | null>("2027-01-05");
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");

  return (
    <>
      <section className="flex flex-col gap-4 border-t border-hairline pt-6">
        <h2 className="text-title font-semibold text-fg">Mall</h2>
        <div className="grid grid-cols-3 gap-2 tablet:grid-cols-6">
          {["Fresh produce", "Dairy", "Bakery", "Pantry", "Household", "Baby"].map((c) => (
            <CategoryTile key={c} href="/dev/components" name={c} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 tablet:grid-cols-4">
          <ProductCard
            product={{ href: "/dev/components", name: "Demo avocados", size: "1 kg", price: 2500, estimate: true, available: true, weekly: true }}
            action={<QuantityStepper value={qty} onChange={setQty} itemName="Demo avocados" />}
          />
          <ProductCard
            product={{ href: "/dev/components", name: "Demo whole milk", size: "1 L", price: 1200, was: 1400, available: true }}
            action={
              <Button className="px-3" icon="plus">
                Add
              </Button>
            }
          />
          <ProductCard product={{ href: "/dev/components", name: "Demo sorghum flour", size: "2 kg", price: 3800, available: false }} />
        </div>
        <div className="max-w-xl">
          <BasketLine
            name="Demo avocados"
            size="1 kg"
            unitPrice={2500}
            quantity={qty}
            estimate
            weekly
            onRemove={() => setQty(0)}
            stepper={<QuantityStepper value={qty} onChange={setQty} itemName="Demo avocados" />}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4 border-t border-hairline pt-6">
        <h2 className="text-title font-semibold text-fg">Tabs and delivery day</h2>
        <Tabs
          idPrefix="orders"
          label="Order filters"
          value={tab}
          onChange={setTab}
          items={[
            { id: "all", label: "All", count: 24 },
            { id: "unpaid", label: "Awaiting payment", count: 3 },
            { id: "delivery", label: "Out for delivery", count: 5 },
            { id: "done", label: "Completed" },
          ]}
        />
        <div id={`orders-panel-${tab}`} role="tabpanel" aria-labelledby={`orders-tab-${tab}`} className="text-body-small text-fg-muted">
          Showing: {tab}
        </div>
        <DateStrip label="Delivery day" days={DEMO_DAYS} value={day} onChange={setDay} />
      </section>

      <section className="flex flex-col gap-4 border-t border-hairline pt-6">
        <h2 className="text-title font-semibold text-fg">Sign-in fields</h2>
        <div className="grid max-w-xl gap-6">
          <TextField
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="07X XXX XXXX"
            hint="We send a 6-digit code by SMS."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <TextField label="Email (optional)" type="email" error="Enter an email address like name@example.com" defaultValue="name@" />
          <OtpInput label="Enter the code we sent" value={code} onChange={setCode} />
        </div>
      </section>
    </>
  );
}
