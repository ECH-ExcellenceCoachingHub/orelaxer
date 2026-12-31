# Smart Market driver app

The Flutter app for ORELAXER's delivery drivers, shown as **SMF Driver** under the icon and **Smart Market Driver** inside. Its icon and launch screen come from `customer_app/tool/make_brand_icons.py` (the Smart Market mark on Volcanic Ink). A driver signs in with their phone number, sees the trips dispatch has planned for them, and works through each trip stop by stop. While a trip is on the road, the app shares the driver's position with dispatch and with the next customer.

It uses the shared design system in `../packages/orx_ui` and talks to the API in `../backend`.

## Run it

1. Start the API. See `../backend/README.md`. By default it listens on port 4000.
2. Make sure there is a driver. The seed creates one (`DRIVER_PHONE`, default 0788 654 321). Admin can add more on `/admin/drivers` on the website.
3. Plan a trip for today on `/admin/dispatch`.
4. Run the app and point it at the API:

   ```sh
   # Windows desktop, web or iOS simulator (the API runs on this machine)
   flutter run --dart-define=ORX_API_URL=http://localhost:4000

   # Android emulator (10.0.2.2 is the host machine)
   flutter run --dart-define=ORX_API_URL=http://10.0.2.2:4000
   ```

   Without `ORX_API_URL`, the app uses `http://localhost:4000`.

With the development backend, sign-in codes are printed in the API log rather than sent by SMS. Only accounts with the driver role can use the app; anyone else is shown a message and can sign out.

### Plain http in development

- Android: only debug builds allow plain http (`android/app/src/debug/AndroidManifest.xml`). Release builds need an https API.
- iOS: `NSAllowsLocalNetworking` lets the simulator reach a local API. Every other address still needs https.

## A trip, step by step

1. **My trips** lists today's and upcoming trips. A trip for a later day can be opened but not started.
2. **Start trip** marks the trip on the road and turns on location sharing.
3. For each stop, in the order dispatch set:
   - **Call** the customer, or open **Directions** in a maps app.
   - **I've arrived** records the arrival time.
   - **Delivered** asks for the customer's 4-digit delivery code (sent to them by SMS). A wrong code is refused.
   - **Couldn't deliver** asks for a reason. "Other" needs a short note.
4. **Finish trip** is possible once every stop is settled. Queued positions are sent first, then location sharing stops.

## Location sharing

- Positions are only sent between Start and Finish, for that trip.
- Each position is queued on the phone and sent in batches (every 30 seconds, or sooner when 20 are waiting). With no signal, they wait on the phone and go up when the connection is back. The queue keeps at most 2,000 points, dropping the oldest.
- Android: a foreground service with a visible notification keeps location going with the screen off, so the app does not ask for background location. Permissions are in `android/app/src/main/AndroidManifest.xml`.
- iOS: background location updates (`UIBackgroundModes` → `location`) with the blue status-bar indicator. The permission texts are in `ios/Runner/Info.plist`.
- If location is refused or switched off, the trip screen says so and offers to ask again or open settings.

## How it fits together

| Path | What it holds |
| --- | --- |
| `lib/api/` | `ApiClient` (REST client, token refresh), `Session` and data models |
| `lib/gps/` | `LocationSource` (geolocator, replaceable in tests) and `LocationTracker` (queue and batched sending) |
| `lib/trips/` | My trips, the trip screen, and the deliver / couldn't-deliver sheets |
| `lib/sign_in_screen.dart`, `lib/home.dart` | Sign-in with a code, and the driver-only gate |
| `lib/l10n/app_en.arb` | All user-facing text. Generated with `flutter gen-l10n` (runs on build) |

Sessions work as in the customer app: the refresh token is kept in secure storage, the access token stays in memory, and a refused refresh signs the driver out.

Trip status and each order's delivery status are separate fields. The driver app changes them only through the API.

## Checks

```sh
flutter analyze
flutter test
```

The tests run the whole app against an in-memory fake API (`test/fake_backend.dart`) and fake GPS, so they don't need a server or a phone.
