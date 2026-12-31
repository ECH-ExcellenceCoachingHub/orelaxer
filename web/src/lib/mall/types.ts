/**
 * Shapes returned by the ORELAXER API (backend/openapi.json). Kept by hand:
 * the Mall uses a small part of the API, and these types sit next to the
 * code that reads them. Money is whole RWF; dates are ISO strings.
 */
import type { DeliveryStatus, OrderStatus, PaymentStatus, RecurringDeliveryStatus, RecurringStatus, TripStatus } from "@/design-tokens/statuses";
import type { Rwf } from "@/lib/money";

export type Category = { id: string; slug: string; name: string; sortOrder: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  unit: string;
  priceRwf: Rwf;
  imageUrl: string | null;
  inStock: boolean;
  categorySlug: string;
  /** Every size on sale, this one included, cheapest first. Under two: no choice. Older APIs leave it out. */
  sizes?: ProductSize[];
};

/** One size a product comes in; each size is bought as its own product id. */
export type ProductSize = { id: string; slug: string; unit: string; priceRwf: Rwf; inStock: boolean };

export type ProductPage = { items: Product[]; total: number; page: number; pageSize: number };

/** deliveryDays are ISO weekdays: 1 = Monday ... 7 = Sunday. */
export type DeliveryZone = { id: string; name: string; feeRwf: Rwf; deliveryDays: number[] };

export type BasketLine = {
  productId: string;
  slug: string;
  name: string;
  unit: string;
  imageUrl: string | null;
  unitPriceRwf: Rwf;
  quantity: number;
  lineTotalRwf: Rwf;
  available: boolean;
};

export type Basket = { lines: BasketLine[]; subtotalRwf: Rwf; itemCount: number; readyForCheckout: boolean };

export type PaymentMethod = "mtn_momo" | "airtel_money";

export type Payment = {
  id: string;
  method: PaymentMethod;
  amountRwf: Rwf;
  status: PaymentStatus;
  /** Masked by the API, e.g. +250 78* *** 111. */
  payerPhone: string;
  failureReason: string | null;
  createdAt: string;
  paidAt: string | null;
};

export type OrderLine = {
  productId: string;
  productName: string;
  unit: string;
  unitPriceRwf: Rwf;
  quantity: number;
  lineTotalRwf: Rwf;
};

export type Order = {
  id: string;
  number: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  subtotalRwf: Rwf;
  deliveryFeeRwf: Rwf;
  totalRwf: Rwf;
  zoneName: string;
  address: string;
  contactPhone: string;
  note: string | null;
  /** Planned delivery day ("2026-12-25"), set for weekly-basket orders. */
  deliveryDate: string | null;
  createdAt: string;
  lines: OrderLine[];
  payments: Payment[];
};

export type User = {
  id: string;
  phone: string;
  name: string | null;
  email: string | null;
  role: "customer" | "admin" | "supplier" | "driver";
  preferredLanguage: "en" | "fr" | "rw";
  createdAt: string;
};

export type Tokens = {
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};

export type Session = Tokens & { user: User; needsOnboarding: boolean };

/** Payment states in which the customer may start a new payment. */
export const OPEN_PAYMENT_STATES: readonly PaymentStatus[] = ["unpaid", "failed", "expired"];

/* ── Settings and weekly baskets (phase 3) ─────────────────────────────── */

export type PublicSettings = {
  weeklyBasketsEnabled: boolean;
  /** Hours before a delivery day starts (Kigali) when its items lock. */
  recurringCutoffHours: number;
  supportPhone: string | null;
  supportWhatsapp: string | null;
  supportEmail: string | null;
};

export type AdminSettings = PublicSettings & { reminderHours: number; updatedAt: string };

export type AdminZone = DeliveryZone & { sortOrder: number; active: boolean };

export type Frequency = "weekly" | "fortnightly" | "four_weekly";

export type RecurringLine = {
  productId: string;
  slug: string;
  name: string;
  unit: string;
  priceRwf: Rwf;
  imageUrl: string | null;
  available: boolean;
  quantity: number;
  lineTotalRwf: Rwf;
};

export type RecurringDelivery = {
  id: string;
  /** "2026-12-25", a Kigali calendar day. */
  deliveryDate: string;
  /** Edit deadline. */
  cutoffAt: string;
  editable: boolean;
  status: RecurringDeliveryStatus;
  customised: boolean;
  reason: string | null;
  leftOut: string[];
  items: RecurringLine[];
  estimate: { subtotalRwf: Rwf; deliveryFeeRwf: Rwf; totalRwf: Rwf };
  order: {
    id: string;
    number: string;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    deliveryStatus: DeliveryStatus;
    totalRwf: Rwf;
  } | null;
};

export type RecurringBasket = {
  id: string;
  name: string;
  frequency: Frequency;
  deliveryDay: number;
  zone: DeliveryZone;
  address: string;
  contactPhone: string;
  note: string | null;
  status: RecurringStatus;
  pausedUntil: string | null;
  cancelledAt: string | null;
  createdAt: string;
  items: RecurringLine[];
  next: RecurringDelivery | null;
  past: RecurringDelivery[];
};

export type AdminRecurringBasket = RecurringBasket & {
  customer: { id: string; name: string | null; phone: string };
};

export type RunResult = { ordered: number; skipped: number; missed: number; reminded: number; resumed: number };

/* ── Dispatch and tracking (phase 4) ───────────────────────────────────── */

export type Driver = { id: string; name: string | null; phone: string };
export type AdminDriver = Driver & { runsToday: number; onTrip: boolean };

/** An order as dispatch sees it: where it goes and who to call. */
export type StopOrder = {
  id: string;
  number: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  zoneName: string;
  address: string;
  note: string | null;
  customerName: string | null;
  contactPhone: string;
  itemCount: number;
  totalRwf: Rwf;
  deliveryDate: string | null;
};

export type FailReason = "customer_absent" | "wrong_address" | "refused" | "unreachable" | "unsafe" | "other";

export type Stop = {
  id: string;
  position: number;
  arrivedAt: string | null;
  completedAt: string | null;
  outcome: "delivered" | "failed" | null;
  failReason: FailReason | null;
  note: string | null;
  codeChecked: boolean;
  order: StopOrder;
};

export type GpsPoint = { lat: number; lng: number; recordedAt: string };

export type DeliveryRun = {
  id: string;
  date: string;
  status: TripStatus;
  startedAt: string | null;
  finishedAt: string | null;
  driver: Driver;
  stops: Stop[];
  lastLocation: GpsPoint | null;
};

export type DispatchBoard = { date: string; ready: StopOrder[]; runs: DeliveryRun[]; drivers: AdminDriver[] };

export type TimelineKey = "received" | "paid" | "preparing" | "ready" | "out_for_delivery" | "delivered";

export type Tracking = {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  deliveryDate: string | null;
  /** Shown while a driver has the order; given at the door. */
  deliveryCode: string | null;
  timeline: { key: TimelineKey; done: boolean; at: string | null }[];
  driver: Driver | null;
  trip: {
    state: "not_started" | "on_the_way" | "next" | "paused";
    stopsBefore: number;
    position: GpsPoint | null;
    lastSeenAt: string | null;
  } | null;
  failReason: FailReason | null;
};

/* ── Admin catalogue ───────────────────────────────────────────────────── */

export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  nameRw: string | null;
  description: string | null;
  descriptionRw: string | null;
  unit: string;
  unitRw: string | null;
  priceRwf: Rwf;
  imageUrl: string | null;
  active: boolean;
  inStock: boolean;
  categoryId: string;
  supplierId: string;
  /** Set when this is a size of another product. */
  parentId: string | null;
  updatedAt: string;
};

/** In the product list: how many other sizes it has. */
export type AdminProductListItem = AdminProduct & { sizeCount: number };

/** One product with its other sizes (empty for a size itself). */
/** A product's extra photo or video (after its main photo). */
export type AdminMedia = { id: string; kind: "image" | "video"; url: string; durationSec: number | null; bytes: number | null; sortOrder: number };

export type AdminProductDetail = AdminProduct & { sizes: AdminProduct[]; media: AdminMedia[] };

/** Whether a product can be announced now, and the suggested wording. */
export type AnnouncementStatus = {
  suggestedTitle: string;
  suggestedBody: string;
  imageUrl: string | null;
  canAnnounce: boolean;
  blockedReason: string | null;
  quietHours: boolean;
  warning: "same_product" | "recent" | null;
  lastAnnouncementAt: string | null;
  productAnnouncedAt: string | null;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  imageUrl: string | null;
  productId: string | null;
  productName: string | null;
  sentBy: string | null;
  createdAt: string;
};

export type AdminProductPage = { items: AdminProductListItem[]; total: number; page: number; pageSize: number };

export type AdminCategory = { id: string; slug: string; name: string; nameRw: string | null; sortOrder: number; active: boolean };

/** A store that provides the goods; customers see active ones in the app. */
export type AdminSupplier = {
  id: string;
  slug: string;
  name: string;
  phone: string | null;
  description: string | null;
  descriptionRw: string | null;
  area: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  active: boolean;
  productCount: number;
};

/* ── Website orders (sent by WhatsApp or email, no account) ───────────── */

export type WebOrderChannel = "whatsapp" | "email";

export type WebOrderLine = {
  productId: string;
  productName: string;
  unit: string;
  slug: string;
  unitPriceRwf: Rwf;
  quantity: number;
  lineTotalRwf: Rwf;
};

/** What the API returns when the website saves an order: enough to write the message. */
export type WebOrderReceipt = {
  id: string;
  /** "WEB-000123" */
  number: string;
  lines: WebOrderLine[];
  zoneName: string | null;
  subtotalRwf: Rwf;
  deliveryFeeRwf: Rwf;
  totalRwf: Rwf;
};

export type WebOrder = WebOrderReceipt & {
  status: OrderStatus;
  channel: WebOrderChannel;
  customerName: string;
  phone: string;
  address: string;
  note: string | null;
  staffNote: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WebOrderPage = { items: WebOrder[]; total: number; page: number; pageSize: number };
