# orx_ui

The ORELAXER design system for Flutter (3.27 or later), shared by the customer app and the driver app.

```yaml
dependencies:
  orx_ui:
    path: ../packages/orx_ui   # from customer_app/ or driver_app/
```

```dart
MaterialApp(theme: orxTheme(), home: ...);          // phone sizes
// or, per screen width: Theme(data: orxThemeFor(context), child: ...)
```

- **Tokens** (`OrxColors`, `OrxSpace`, `OrxRadius`, `OrxType`, `OrxShadows`, `OrxSize`) and the status enums (`OrderStatus`, `PaymentStatus`, `DeliveryStatus`, `BookingStatus`, `TranslationStatus`) are generated from `packages/tokens`. Run `npm run tokens` at the repo root.
- **Screens never use colour or font-size literals.** They read `Theme.of(context)`, `OrxStatusColors.of(context)` and `OrxTypography.of(context)`. `npm run check:styles` fails on `Color(0x…)`, `Colors.*` and `fontSize: <number>` outside the generated folder.
- **Widgets:**
  - `OrxButton`, `OrxPrice`, `OrxQuantityStepper`, `OrxTextField`, `OrxOtpInput`
  - `OrxTag`, `OrxStatusChip`, `OrxBanner`
  - `OrxProductCard`, `OrxCategoryTile`, `OrxBasketLine`, `OrxTravelCard`, `OrxStayCard`, `OrxKpi`
  - `OrxDateStrip`, `OrxDeliveryTimeline`, `OrxSkeleton`, `OrxEmptyState`
  - AppBar, TabBar, DataTable, NavigationBar, sheets and dialogs are styled through the theme, so use the Material widgets directly.
- **Fonts:** Manrope and Cormorant Garamond (SIL OFL) are bundled as variable TTFs, converted from the website's self-hosted subset files. Weights are applied through the `wght` axis.

```bash
flutter pub get && flutter analyze && flutter test
```
