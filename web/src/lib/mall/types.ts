/**
 * Shapes returned by the ORELAXER API (backend/openapi.json). Kept by hand:
 * the Mall uses a small part of the API, and these types sit next to the
 * code that reads them. Money is whole RWF; dates are ISO strings.
 */
import type { DeliveryStatus, OrderStatus, PaymentStatus } from "@/design-tokens/statuses";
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
};

export type ProductPage = { items: Product[]; total: number; page: number; pageSize: number };

export type DeliveryZone = { id: string; name: string; feeRwf: Rwf };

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
