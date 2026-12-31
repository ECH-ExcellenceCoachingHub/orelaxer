# Smart Market Fair: Google Play listing

The customer app. On the phone it shows as **Smart Market**; the developer name stays **ORELAXER**. Shopping is Smart Market; travel inside the app stays ORELAXER Travel. Icon, feature graphic and the logos in the screenshots come from `tool/make_brand_icons.py`.

Files in this folder:
- `icon-512.png`: app icon (512 × 512)
- `feature-graphic-1024x500.png`: feature graphic
- Phone screenshots: take 2–8 from the app (at least 1080 px on the short side works well).

## Main store listing

**App name** (30 characters max)
Smart Market Fair by ORELAXER

**Short description** (80 characters max)
Groceries delivered in Kigali, and trip planning in Rwanda with ORELAXER Travel.

**Full description**

Smart Market Fair brings your groceries to your door in Kigali. It is made by ORELAXER, so you can also plan your journey in Rwanda in the same app.

Shop fresh produce, pantry staples and household essentials, then pay securely with MTN MoMo or Airtel Money. No card needed.

What you can do:
• Browse Smart Market by category, or search for what you need
• Choose your delivery zone and day; the delivery fee is shown before you pay
• Pay with mobile money: approve the prompt on your phone and you're done
• Follow your order from preparation to your door: see your driver, call them, and know how many stops are before yours
• Give your delivery code to the driver, so your order goes to the right person
• Set up a weekly basket for the things you buy every week, fortnight or month. Change it, skip a delivery or pause any time before the deadline, and pay each delivery when it is ready. Nothing is charged automatically.

Planning a trip to Rwanda? ORELAXER Travel is in the app too:
• Discover the destinations: Volcanoes, Akagera, Nyungwe, Lake Kivu, Kigali and more
• Read about gorilla trekking, safaris, lake escapes and cultural experiences
• Find the right kind of stay, and request transport from the airport or across the country
• Plan your journey in a few short steps. Your request goes to our travel team on WhatsApp, and we reply personally with options and a quotation. Nothing is booked until you approve it.

Sign in with your mobile number. We send you a code by SMS, so there's no password to remember.

## App details

- **Category**: Shopping
- **Contact email**: (your support email)
- **Website**: https://orelaxer.com
- **Privacy policy**: https://www.orelaxer.com/privacy

## App content (Policy section)

- **Ads**: No, the app contains no ads.
- **App access**: Sign-in needs a phone number and an SMS code. Give reviewers a test number: in the Firebase console, Authentication → Sign-in method → Phone → Phone numbers for testing, add for example +250 788 000 001 with code 123456, and enter the same number and code under "All or some functionality is restricted".
- **Target audience**: 18 and over.
- **Content rating**: answer the questionnaire; the app has no violence, gambling or user-generated content. It sells goods (groceries).
- **Account deletion**: in the app (Orders → menu → Delete account); web link: https://www.orelaxer.com/delete-account
- **Financial features**: none of the listed ones (it isn't a bank, lender or wallet). Payments go through ITEC Pay mobile money.

## Data safety

Data is encrypted in transit (HTTPS). Users can request deletion (in the app, or via the web link above). No data is sold or used for ads.

| Data type | Collected | Shared | Why | Optional? |
|---|---|---|---|---|
| Phone number | Yes | Yes: Google Firebase (sign-in code), ITEC Pay (payment number) | Account management, app functionality | Required |
| Name | Yes | No | Account management, app functionality (the driver uses it) | Required |
| Email address | Yes | No | Account management | Optional |
| Physical address (delivery address) | Yes | No | App functionality | Required for orders |
| Purchase history | Yes | No | App functionality | Required for orders |

Travel requests (journey planner, stays, transport) are not sent by the app: it opens WhatsApp with the message filled in, and the customer chooses to send it. So they are not "collected" by the app.

Not collected: location, contacts, photos, files, messages, health, financial account or card details (mobile money PINs never reach the app), app activity, device identifiers for ads.

Delivery partners: the driver delivering an order sees the customer's name, phone number and address for that delivery. They work for ORELAXER, so Google doesn't count this as "sharing".
