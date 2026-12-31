# Smart Market customer app

The Flutter app for customers, published as **Smart Market Fair** ("Smart Market" under the icon), by ORELAXER. Inside the code the shopping side is still called the Mall (`lib/mall/`), and package IDs keep the `orelaxer` name. It has two sides:
- **Smart Market** (shopping): browse, basket, checkout, mobile-money payment, orders, weekly baskets and delivery tracking.
- **Travel**: the website's travel side (destinations, experiences, stays, transport, stories and the journey planner). Every travel request goes to the team on WhatsApp, as on the website.

It uses the shared design system in `../packages/orx_ui` and talks to the API in `../backend`.

## Run it

1. Start the API. See `../backend/README.md`. By default it listens on port 4000.
2. Run the app and point it at the API:

   ```sh
   # Windows desktop, web or iOS simulator (the API runs on this machine)
   flutter run --dart-define=ORX_API_URL=http://localhost:4000

   # Android emulator (10.0.2.2 is the host machine)
   flutter run --dart-define=ORX_API_URL=http://10.0.2.2:4000
   ```

   Without `ORX_API_URL`, the app uses `http://localhost:4000`.

With the development backend:
- Sign-in codes are printed in the API log rather than sent by SMS.
- Payments use the fake gateway. A payer number ending in **0** is declined; any other number is approved when you tap "I've approved, check now".

### Plain http in development

- Android: only debug builds allow plain http (`android/app/src/debug/AndroidManifest.xml`). Release builds need an https API.
- iOS: `NSAllowsLocalNetworking` lets the simulator reach a local API. Every other address still needs https.

## How it fits together

| Path | What it holds |
| --- | --- |
| `lib/api/` | `ApiClient` (REST client, token refresh, idempotent checkout), `Session` and data models |
| `lib/mall/` | Mall screens, the basket controller and shared widgets |
| `lib/travel/` | Travel tab: the website's content, the journey planner, stay and transport requests, and the WhatsApp messages |
| `lib/weekly/` | Weekly basket screens: list, start or change a basket, change or skip one delivery, pause, resume, cancel, past deliveries |
| `lib/home_shell.dart` | Bottom navigation: Shop, Travel, Basket, Weekly, Orders |
| `lib/l10n/app_en.arb` | All user-facing text. Generated with `flutter gen-l10n` (runs on build) |

Sessions:
- The refresh token is kept in secure storage. The access token stays in memory only.
- When a request gets a 401, the client refreshes once and retries.
- If the server refuses the refresh, the app signs out and says the session ended.

Order, payment and delivery statuses are separate fields, shown as separate chips. Delivery zones, fees and weekly delivery days always come from the API. Weekly basket dates are Kigali days; each delivery becomes an unpaid order at its deadline, and the customer pays it like any other order.

### Languages

English and Kinyarwanda. The customer picks one with the language button in the Shop and Travel headers; the choice is saved on the phone.

Translations live in `translations/ORELAXER-app-Kinyarwanda.xlsx`. Only rows with Approved = Yes go into the app; any other phrase shows in English. After the sheet changes:

```sh
pip install openpyxl   # once
python tool/arb_from_xlsx.py translations/ORELAXER-app-Kinyarwanda.xlsx rw
flutter gen-l10n
```

The script writes `lib/l10n/app_rw.arb` and stops if a placeholder such as `{count}` was changed. New English phrases go in `lib/l10n/app_en.arb` first, then in the sheet.

The sheet has four parts:
- App phrases: everything in `app_en.arb`.
- Form messages: the travel form checks. They keep the website's English in `lib/travel/messages.dart`; `lib/travel/form_messages.dart` shows them in the customer's language.
- Dates: weekday and month names and the order of a date's parts (`lib/dates.dart`). intl has no Kinyarwanda dates, so the app builds them from these.
- Statuses: the labels on order, payment and delivery chips (`lib/mall/status_labels.dart`).

Flutter's own controls (calendar, OK, Cancel) have no Kinyarwanda, so they stay in English. WhatsApp messages to the travel team stay in English, and so does travel content from the website.

### Travel

The Travel tab shows what the website shows, read from the website's `GET /api/app/travel` (`web/src/app/api/app/travel/route.ts`):
- destinations, experiences, inspiration stories, stay types, transport services and vehicles, with their photos, captions and credits;
- the lists the forms offer (interests, travel styles, arrangements, budgets, luggage) and the WhatsApp number.

So text and photos are changed on the website only, and the app picks them up the next time it starts. Photos come through the website's image resizer, sized for phones.

Nothing on this tab is booked or paid in the app. The journey planner (8 steps and a review), the stay request and the transport request each open WhatsApp with the message filled in. The customer sends it. `lib/travel/messages.dart` builds the same messages as `web/src/lib/whatsapp.ts`. `test/travel_test.dart` checks them against `test/fixtures/web_messages.json`, which holds messages made by the website's code; regenerate that file if the website's wording changes.

The website address is `https://www.orelaxer.com`. To use a local website, pass `--dart-define=ORX_SITE_URL=http://10.0.2.2:3000` (Android emulator).

### Delivery tracking

Once an order is paid (and not cancelled), its screen shows the delivery from `GET /v1/orders/{id}/tracking`, the same data as the website's order page:
- the timeline: received, paid, preparing, ready, on the way, delivered;
- the delivery code for the driver, while a driver has the order;
- the driver's name, with a Call button that opens the phone app;
- where the trip is: not started yet, the number of stops before this one, or "you're the next stop". Only for the next stop is there a link to the driver's last location in Google Maps, so other customers' addresses stay private. If the driver's phone has stopped sending locations, it says since when;
- a banner when a delivery attempt failed (with the reason) or the order went back to the store.

The screen checks again every 30 seconds while the delivery is scheduled, assigned or on the way, and stops when the app is in the background. Pulling down refreshes it at once. Opening the phone app and maps needs the `tel` and `https` entries in `<queries>` (Android) and `LSApplicationQueriesSchemes` (iOS).

## Sign-in

The API decides how codes are sent (`GET /v1/auth/methods`):
- `sms`: the API sends its own codes. In development they appear in the API log.
- `firebase`: Firebase phone sign-in sends and checks the code (`lib/api/firebase_phone_verifier.dart`), and the app swaps Firebase's ID token for an ORELAXER session (`POST /v1/auth/firebase`). Firebase starts only when someone signs in.

Firebase needs `android/app/google-services.json` (committed; the values are not secret) and, for iOS, `ios/Runner/GoogleService-Info.plist` (not added yet). Each signing key's SHA-1 and SHA-256 must be listed for the Android app in the Firebase console: the debug key, the upload key, and Google Play's app signing key.

For testing, add numbers under Firebase console → Authentication → Sign-in method → Phone → Phone numbers for testing. They get a fixed code and never send an SMS.

## Stores, photos and notifications

- **Stores.** The Shop home shows *New arrivals* (added in the last 7 days) and *Stores*; each product page says *Sold by* and links to the store's page (`lib/mall/store_screen.dart`). Staff add stores, logos and covers in the website's admin (*Stores*).
- **Gallery.** After the main photo, a product can have up to 10 more photos and one MP4 video (`lib/mall/product_gallery.dart`). The video never plays by itself: its tile shows length and size, and it loads only when tapped.
- **Notifications** (Firebase Cloud Messaging, `lib/notifications/`). The app asks once, right after the first payment goes through, and from the bell's inbox. It registers its token with the API (`POST /v1/devices` signed out, `/v1/me/devices` signed in) and follows the topic `new-products-en` or `new-products-rw` for the app's language. Staff announce a product from its admin page; order updates (paid, on its way with the code, driver heading over, delivered, couldn't deliver) are sent by the API on their own. Tapping one opens the product or the order.
- Android channels `orders` and `new_products` are created in `MainActivity.kt`; the status-bar icon is `res/drawable/ic_stat_notify.xml` (the stall mark). The API needs `FIREBASE_SERVICE_ACCOUNT` to send.

## Release (Google Play)

1. The upload key lives outside the repo, in `D:\orelaxer-secrets\orelaxer-customer-upload.jks`, with its passwords in `android/key.properties` (git ignores it; a copy sits next to the key). Keep both safe: every update must be signed with this key. Without `key.properties`, release builds fall back to the debug key, which the Play Store refuses.
2. Raise `version` in `pubspec.yaml` for every upload (`1.0.1+2`: the number after `+` must always go up).
3. Build:

   ```sh
   flutter build appbundle --release
   ```

   Release builds call the live API (`https://api.orelaxer.com`, Render behind our own domain: some Rwandan networks block `onrender.com`) unless `--dart-define=ORX_API_URL=...` says otherwise. The file to upload is `build/app/outputs/bundle/release/app-release.aab`.
4. After the first upload, copy the SHA-1 and SHA-256 of Play's **app signing key** (Play Console → Test and release → App integrity) into the Firebase console, or phone sign-in fails for people who install from the Play Store.

The app icon comes from the brand's Kivu Blue icon tile (`assets/brand/app_icon.png`, settings in `flutter_launcher_icons.yaml`). Regenerate with `dart run flutter_launcher_icons`.

## Checks

```sh
flutter analyze
flutter test
```

The tests run the whole app against an in-memory fake API (`test/fake_backend.dart`), so they don't need a server.
