# ORELAXER API

One API for every ORELAXER client: the website, admin, supplier portal, customer app and driver app.

**Stack:** NestJS 12 (ES modules), PostgreSQL through Prisma 7, Vitest. Hosted database: Neon.

## Run it locally

```bash
cp .env.example .env          # then fill in the two secrets (command is in the file)
docker compose up -d          # PostgreSQL + PostGIS on port 5434 (or point DATABASE_URL at Neon)
npm install                   # also generates the Prisma client
npm run db:migrate            # apply migrations
npm run start:dev             # http://localhost:4000, API description at /docs
```

Sign-in codes are printed in the server log while `SMS_PROVIDER=console`. The server refuses to start with that setting in production.

## Commands

| Command | What it does |
|---|---|
| `npm run check` | Type-check, lint and unit tests |
| `npm test` | Unit tests (no database needed) |
| `npm run test:e2e` | Sign-in and Mall flows against `TEST_DATABASE_URL`; that database is emptied |
| `npm run db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Load sample Mall data for local development |
| `npm run openapi` | Rewrite `openapi.json`, which the web and Flutter clients are generated from |

## Layout

```
prisma/schema.prisma   database schema; status enums match packages/tokens/src/statuses.json
src/config/            environment validation (the app refuses to start with bad config)
src/auth/              SMS sign-in codes, access and refresh tokens, guards
src/users/             /v1/me
src/health/            /health (process up) and /health/ready (database answers)
src/generated/         Prisma client (generated, not committed)
test/                  end-to-end tests against a real database
```

## Sign-in

1. `POST /v1/auth/otp/request {phone}` sends a 6-digit code by SMS. It accepts any common Rwandan mobile format and stores the number as `+2507XXXXXXXX`.
2. `POST /v1/auth/otp/verify {phone, code}` creates the account on first sign-in and returns an access token (15 minutes), a refresh token (30 days) and `needsOnboarding`.
3. `PATCH /v1/me {name}` completes sign-up.
4. `POST /v1/auth/refresh {refreshToken}` returns a new pair. Each refresh token works once.
5. `POST /v1/auth/logout {refreshToken}` ends that session.

How it's protected:

- **Codes:** only a keyed hash is stored. A code expires after 5 minutes and locks after 5 wrong tries. A new code replaces the old one, and there's a 60-second wait between sends. Every failure gives the same message.
- **Refresh tokens:** only a hash is stored. Using a refresh token that was already used ends every session for that account, because it means the token was copied.
- **Routes:** every route needs a signed-in user unless it's marked `@Public()`. `@Roles('admin')` restricts a route further. Unknown request fields are rejected, so a client can't set its own `role`.
- **Rate limits:** each client gets 120 requests a minute in general, and fewer on the sign-in routes.

The website's Next.js server keeps these tokens in HTTP-only cookies. The Flutter apps keep them in the phone's secure storage.

## Mall

| Who | Routes |
|---|---|
| Anyone | `GET /v1/categories`, `/v1/products?category=&q=&page=`, `/v1/products/:slug`, `/v1/delivery-zones` |
| Customer | `GET /v1/basket`, `PUT /v1/basket/items/:productId {quantity}` (0 removes), `DELETE /v1/basket` |
| Customer | `POST /v1/checkout {zoneId, address, contactPhone?, note?}` with an `Idempotency-Key` header |
| Customer | `GET /v1/orders`, `GET /v1/orders/:id`, `POST /v1/orders/:id/cancel` |
| Customer | `POST /v1/orders/:id/payments {method, phone}`, `POST /v1/payments/:id/refresh` |
| Admin | `/v1/admin/suppliers`, `/categories`, `/products`, `/delivery-zones` (list, create, edit), `GET /v1/admin/orders` |
| ITEC Pay | `POST /v1/payments/itecpay/callback` |

How checkout and payment work:

1. **Checkout** reads prices and the zone's delivery fee from the database at that moment; the client never sends prices. It copies each product's name, unit, price and supplier onto the order line, so later edits don't change past orders. Then it empties the basket. Retrying with the same `Idempotency-Key` returns the same order.
2. **Paying** sends a mobile money prompt for the order total to the customer's phone. The number must match the network (MTN 078/079, Airtel 072/073).
3. **Confirmation:** a payment counts only after the server has checked it with ITEC Pay. ITEC Pay's callback is unsigned, so it only tells the server which payment to check. The app can also ask with `POST /v1/payments/:id/refresh` while the customer approves. A payment still unconfirmed after 15 minutes expires, and the customer can try again.
4. **Status fields:** order, payment and delivery status stay separate, and paying changes only the payment status. The database allows at most one payment waiting per order, and a repeated callback can't apply twice.

Nothing is deleted from the catalogue. Switching `active` off hides a record, and `inStock: false` keeps a product visible but out of baskets. Money is whole RWF, and the database rejects zero or negative prices and totals that don't add up.

**Payments in development:** `PAYMENT_PROVIDER=fake` approves every payment, except when the payer number ends in 0, which is declined. For real payments, set `PAYMENT_PROVIDER=itecpay` and the ITEC Pay keys (see `.env.example`). Only mobile money is supported for now; card payments aren't yet.

**Sample data:** `npm run db:seed` adds placeholder categories, products and delivery zones. `ADMIN_PHONE=07… npm run db:seed` also makes that number an admin. It refuses to run in production.

## Rules

- Order, payment, delivery and booking status are separate fields. A test fails if the database enums and `statuses.json` drift apart.
- Money is whole RWF amounts stored as integers.
- No payment authority is ever stored. Customers confirm and pay each weekly delivery.
