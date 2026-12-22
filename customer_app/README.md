# ORELAXER customer app

The Flutter app for ORELAXER customers. It includes the Mall for now: browse, basket, checkout, mobile-money payment and orders. Travel comes in a later phase.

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
| `lib/weekly/` | Weekly basket screens: list, start or change a basket, change or skip one delivery, pause, resume, cancel, past deliveries |
| `lib/home_shell.dart` | Bottom navigation: Shop, Basket, Weekly, Orders |
| `lib/l10n/app_en.arb` | All user-facing text. Generated with `flutter gen-l10n` (runs on build) |

Sessions:
- The refresh token is kept in secure storage. The access token stays in memory only.
- When a request gets a 401, the client refreshes once and retries.
- If the server refuses the refresh, the app signs out and says the session ended.

Order, payment and delivery statuses are separate fields, shown as separate chips. Delivery zones, fees and weekly delivery days always come from the API. Weekly basket dates are Kigali days; each delivery becomes an unpaid order at its deadline, and the customer pays it like any other order.

## Checks

```sh
flutter analyze
flutter test
```

The tests run the whole app against an in-memory fake API (`test/fake_backend.dart`), so they don't need a server.
