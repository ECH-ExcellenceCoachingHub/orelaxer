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
src/settings/          admin settings (deadlines, feature switches, contacts)
src/recurring/         repeating baskets, their schedule rules and the deadline job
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

**Payments in development:** `PAYMENT_PROVIDER=fake` approves every payment, except when the payer number ends in 0, which is declined. For real payments, set the ITEC Pay keys (`ITECPAY_API_KEY_MOBILE_MONEY`, `ITECPAY_API_KEY_AIRTEL_MONEY`; see `.env.example`). Production uses ITEC Pay by default; on a development machine also set `PAYMENT_PROVIDER=itecpay`, otherwise payments stay fake. Only mobile money is supported for now; card payments aren't yet.

**Sample data:** `npm run db:seed` adds placeholder categories, products and delivery zones. `ADMIN_PHONE=07… npm run db:seed` also makes that number an admin. It refuses to run in production.

## Product photos

Admins upload a photo per product (`POST /v1/admin/products/{id}/image`, multipart field `file`; `DELETE` removes it). The API checks the file really is a JPEG, PNG or WebP (5 MB at most), stores it in S3 under `products/{productId}/{random}.{ext}` and saves the public address (CloudFront when `CLOUDFRONT_URL` is set) on the product. A replaced or removed photo is deleted from S3.

Set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` and `S3_BUCKET_NAME` (the bucket's exact name). Without them uploads answer 503. At startup the API checks the bucket and logs an error if uploads would fail. The website shows uploaded photos only from `NEXT_PUBLIC_PRODUCT_IMAGE_URL` (set it to the same CloudFront address).

## Website photos

Every photo on the website has a name (e.g. `kivu-golden-canoe`). Admins can replace one with their own photo on `/admin/photos`:

| Who | Endpoint |
| --- | --- |
| Anyone | `GET /v1/site-photos`: the replaced photos (name, address, width, height, caption, alt text, credit) |
| Admin | `POST /v1/admin/site-photos/{name}`, multipart: `file` (required the first time), `caption`, `alt`, `credit`. Empty text keeps the website's own |
| Admin | `DELETE /v1/admin/site-photos/{name}`: puts the website's own photo back |

Files go to S3 under `site-photos/{name}/{random}.{ext}`, checked like product photos; the API reads the width and height from the file. A replaced file is deleted from S3. The website caches the list for a few minutes and the admin refreshes it on every change, so a page never waits on, or fails because of, this call.

## Settings and repeating baskets

Admins control these settings, and nothing in the code fixes them:

| Setting | Where it's set | Default |
|---|---|---|
| Delivery fee and delivery days, per zone (ISO weekdays, 1 = Monday) | `/v1/admin/delivery-zones` | set when the zone is created |
| Edit deadline: hours before a delivery day starts (Kigali time) | `PATCH /v1/admin/settings {recurringCutoffHours}` | 48 |
| Review reminder by SMS, in hours before the deadline (0 = none) | `reminderHours` | 24 |
| Whether customers can start new repeating baskets | `weeklyBasketsEnabled` | on |
| Support phone, WhatsApp and email | `supportPhone`, `supportWhatsapp`, `supportEmail` | empty |

Anyone can read the customer-facing part with `GET /v1/settings`.

| Who | Routes |
|---|---|
| Customer | `GET/POST /v1/recurring-baskets`, `GET/PATCH /v1/recurring-baskets/:id` |
| Customer | `POST /v1/recurring-baskets/:id/pause {until}`, `/resume`, `/cancel {reason?}` |
| Customer | `PUT /v1/recurring-deliveries/:id/items {items}` (this delivery only), `POST /v1/recurring-deliveries/:id/skip` |
| Admin | `GET /v1/admin/recurring-baskets?status=`, `POST /v1/admin/recurring/run`, `GET/PATCH /v1/admin/settings` |

How a repeating basket works:

1. **Planning:** the customer picks items, a frequency (weekly, every 2 weeks or every 4 weeks), a zone and one of that zone's delivery days. The first delivery is the next such day whose edit deadline hasn't passed.
2. **Before the deadline:** the upcoming delivery shows an estimate at today's prices. The customer can:
   - change the basket, which also updates the upcoming delivery;
   - change the upcoming delivery's items only;
   - skip it;
   - pause until a date;
   - cancel.
   A basket never has more than one upcoming delivery; the database enforces this.
3. **At the deadline:** the job turns the delivery into an ordinary unpaid order at that moment's prices. The order's delivery status is "Scheduled" and it carries the delivery date.
   - Items that can't be bought that day are left out and listed.
   - If the zone no longer delivers that day, or nothing is available, the delivery is recorded as missed and no order is made.
   - Either way, the customer gets a text, and the next delivery is planned in the same rhythm.
4. **Paying:** the customer pays that order like any other. Nothing is charged automatically, and no payment authority is stored.

The job runs every `RECURRING_RUN_SECONDS` (default 60). Admins can also trigger it with `POST /v1/admin/recurring/run`. It is safe to run on several servers at once, because each delivery is locked while it is handled. A deadline is fixed when the delivery is planned, so changing the setting later never moves a promise already shown to a customer.

Not yet built:
- Delivery time windows, holidays, and SMS or push reminders in French and Kinyarwanda.
- Price-change confirmation after procurement (WB-015). That needs supplier pricing, which comes in phase 6.

## Dispatch, driver app and tracking

| Who | Routes |
|---|---|
| Admin | `GET/POST /v1/admin/drivers {phone, name}`, `DELETE /v1/admin/drivers/:id` (gives or takes away the driver role) |
| Admin | `GET /v1/admin/dispatch?date=` (paid orders ready to go out, the day's trips, drivers), `GET /v1/admin/fleet` (trips on the road, last position) |
| Admin | `POST /v1/admin/delivery-runs {driverId, date, orderIds}`, `PUT /v1/admin/delivery-runs/:id/stops {orderIds}`, `DELETE /v1/admin/delivery-runs/:id` (before the trip starts) |
| Admin | `PATCH /v1/admin/orders/:id/status {status}`: confirmed, procuring or packed |
| Driver | `GET /v1/driver/runs`, `GET /v1/driver/runs/:id`, `POST /v1/driver/runs/:id/start`, `/finish` |
| Driver | `POST /v1/driver/locations {runId, points}`, `POST /v1/driver/stops/:id/arrive`, `/deliver {code}`, `/fail {reason, note?}` |
| Customer | `GET /v1/orders/:id/tracking` |

How a delivery moves:

1. **Dispatch:** admin puts paid orders on a driver's trip for a day, in driving order. Each order gets a 4-digit delivery code and its delivery status becomes "Driver assigned". Until the trip starts, admin can add, remove or reorder stops, or delete the trip. An order is on at most one trip at a time; the database enforces this.
2. **Start:** the driver starts the trip. Its orders become "On the way", each customer gets their code by SMS, and the first customer is told the driver is heading to them.
3. **GPS:** the app sends points in batches while the trip is on. Points from before the start or after the end are dropped, so a queue sent late can't record anything outside the trip.
4. **At the door:** "delivered" needs the customer's code. The order becomes Delivered and Completed. "Failed" needs a reason: customer_absent, wrong_address, refused, unreachable, unsafe or other. The customer gets an SMS. Either way, the next customer is told the driver is heading to them.
5. **Finish:** every stop must have an outcome first. Failed orders become "Returned" and show up on the board again, ready for another trip.

Every driver action is safe to send twice, so the app can queue actions offline and retry them.

What a customer sees on tracking:

- a timeline: received, paid, preparing, ready, on the way, delivered;
- the delivery code while a driver has the order;
- the driver's first name and phone only while the order is on the way;
- how many stops come before theirs;
- the driver's exact position only when theirs is the next stop, so the route never reveals other customers' addresses;
- "paused", with the time the driver was last seen, after 5 minutes without GPS.

Payment status is never changed here.

## Deploying (Render)

Create a Web Service with:

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Build command | `npm ci --include=dev && npm run build && npm run db:deploy` (with `NODE_ENV=production`, npm skips the build tools unless told `--include=dev`) |
| Start command | `npm run start:prod` |

Use `start:prod` (`node dist/main.js`), never `npm run start`: `nest start` compiles TypeScript at every start and runs out of memory on a small instance. The compiled API uses about 150 MB.

`db:deploy` applies new migrations on each deploy; it never resets data. The API listens on `PORT`, which Render sets.

Set the same variables as `.env.example`, with the real values, and:

- `NODE_ENV=production`
- `SIGN_IN=firebase` and `FIREBASE_PROJECT_ID=orelaxer`: Firebase sends and checks sign-in codes. The API needs no Firebase key, only the project id.
- `SMS_PROVIDER=none`: no SMS company is connected yet, so delivery and weekly basket messages are not sent. The console provider is refused in production because it prints messages to the log.
- `PAYMENT_PROVIDER=itecpay` (the default in production).

## Rules

- Order, payment, delivery and booking status are separate fields. A test fails if the database enums and `statuses.json` drift apart.
- Money is whole RWF amounts stored as integers.
- No payment authority is ever stored. Customers confirm and pay each weekly delivery.
