import 'package:flutter/material.dart';

import '../generated/orx_tokens.g.dart';
import 'orx_status_colors.dart';

/// Builds a TextStyle from a token spec. Weight is applied both as FontWeight and as the
/// variable font's `wght` axis so the bundled variable fonts render the right weight everywhere.
TextStyle orxTextStyle(OrxTypeSpec spec, {bool desktop = false, Color? color}) {
  final size = desktop ? (spec.sizeDesktop ?? spec.size) : spec.size;
  return TextStyle(
    fontFamily: spec.family,
    package: OrxFonts.package,
    fontSize: size,
    height: spec.line,
    fontWeight: FontWeight.values.firstWhere((w) => w.value == spec.weight, orElse: () => FontWeight.w400),
    fontVariations: [FontVariation('wght', spec.weight.toDouble())],
    fontStyle: spec.italic ? FontStyle.italic : FontStyle.normal,
    letterSpacing: spec.trackingEm * size,
    color: color,
  );
}

/// Styles with no Material TextTheme slot.
@immutable
class OrxTypography extends ThemeExtension<OrxTypography> {
  const OrxTypography({required this.price, required this.eyebrow, required this.caption});

  /// "RWF 12,500": tabular figures.
  final TextStyle price;

  /// Capitals with wide tracking: eyebrows and status chips. Never for sentences.
  final TextStyle eyebrow;
  final TextStyle caption;

  static OrxTypography of(BuildContext context) => Theme.of(context).extension<OrxTypography>()!;

  @override
  OrxTypography copyWith({TextStyle? price, TextStyle? eyebrow, TextStyle? caption}) =>
      OrxTypography(price: price ?? this.price, eyebrow: eyebrow ?? this.eyebrow, caption: caption ?? this.caption);

  @override
  OrxTypography lerp(ThemeExtension<OrxTypography>? other, double t) {
    if (other is! OrxTypography) return this;
    return OrxTypography(
      price: TextStyle.lerp(price, other.price, t)!,
      eyebrow: TextStyle.lerp(eyebrow, other.eyebrow, t)!,
      caption: TextStyle.lerp(caption, other.caption, t)!,
    );
  }
}

/// Material text slots, mapped from the token type scale.
/// Editorial (Cormorant) slots: display, headline, quote. Travel and home heroes only; never below 22px.
TextTheme orxTextTheme({bool desktop = false}) {
  TextStyle s(OrxTypeSpec spec, [Color? c]) => orxTextStyle(spec, desktop: desktop, color: c ?? OrxColors.textPrimary);
  return TextTheme(
    displayMedium: s(OrxType.display),
    headlineMedium: s(OrxType.headline),
    headlineSmall: s(OrxType.quote),
    titleLarge: s(OrxType.title),
    titleMedium: s(OrxType.subtitle),
    bodyLarge: s(OrxType.body),
    bodyMedium: s(OrxType.bodySmall),
    bodySmall: s(OrxType.caption, OrxColors.textSecondary),
    labelLarge: s(OrxType.button),
    labelMedium: s(OrxType.label, OrxColors.textSecondary),
  );
}

/// The ORELAXER theme. Pass `desktop: true` at or above OrxSize.breakpointDesktop for the larger
/// editorial and title sizes (see [orxThemeFor]).
///
/// Radius follows the token JSON (the source of truth): buttons and inputs radius-sm (6),
/// cards radius-md (8), sheets and dialogs radius-lg (12). The handoff's orx_theme.dart draft
/// used 8 and 12 for buttons and cards; that was corrected here.
ThemeData orxTheme({bool desktop = false}) {
  const scheme = ColorScheme(
    brightness: Brightness.light,
    primary: OrxColors.action,
    onPrimary: OrxColors.textInverse,
    secondary: OrxColors.kivuTeal,
    onSecondary: OrxColors.white,
    tertiary: OrxColors.virungaTan,
    onTertiary: OrxColors.volcanicInk,
    error: OrxColors.error,
    onError: OrxColors.white,
    surface: OrxColors.bgCard,
    onSurface: OrxColors.textPrimary,
    onSurfaceVariant: OrxColors.textSecondary,
    surfaceContainer: OrxColors.warmSand,
    outline: OrxColors.controlBorder,
    outlineVariant: OrxColors.hairline,
    scrim: OrxColors.scrim,
  );

  final text = orxTextTheme(desktop: desktop);
  const minTap = Size(OrxSize.touchMin, OrxSize.touchMin);
  final sm = BorderRadius.circular(OrxRadius.sm);
  final md = BorderRadius.circular(OrxRadius.md);
  OutlineInputBorder field(Color c, [double w = 1]) =>
      OutlineInputBorder(borderRadius: sm, borderSide: BorderSide(color: c, width: w));

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: OrxColors.bgPage,
    textTheme: text,
    fontFamily: OrxFonts.text,
    package: OrxFonts.package,
    materialTapTargetSize: MaterialTapTargetSize.padded,
    extensions: [
      const OrxStatusColors(),
      OrxTypography(
        price: orxTextStyle(OrxType.price, desktop: desktop, color: OrxColors.textPrimary)
            .copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
        eyebrow: orxTextStyle(OrxType.label, desktop: desktop, color: OrxColors.virungaTanDeep),
        caption: orxTextStyle(OrxType.caption, desktop: desktop, color: OrxColors.textSecondary),
      ),
    ],
    appBarTheme: AppBarTheme(
      backgroundColor: OrxColors.bgPage,
      foregroundColor: OrxColors.textPrimary,
      surfaceTintColor: OrxColors.bgPage,
      elevation: 0,
      scrolledUnderElevation: 2,
      shadowColor: OrxShadows.elevation1.first.color,
      titleTextStyle: text.titleLarge,
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: OrxColors.white,
      indicatorColor: OrxColors.warmSand,
      labelTextStyle: WidgetStatePropertyAll(text.labelMedium),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: OrxColors.action,
        foregroundColor: OrxColors.textInverse,
        minimumSize: minTap,
        padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s6),
        textStyle: text.labelLarge,
        shape: RoundedRectangleBorder(borderRadius: sm),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: OrxColors.action,
        minimumSize: minTap,
        padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s6),
        side: const BorderSide(color: OrxColors.action, width: 1.5),
        textStyle: text.labelLarge,
        shape: RoundedRectangleBorder(borderRadius: sm),
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(foregroundColor: OrxColors.action, minimumSize: minTap, textStyle: text.labelLarge),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: OrxColors.bgCard,
      contentPadding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4, vertical: OrxSpace.s3),
      labelStyle: text.bodyMedium,
      hintStyle: text.bodyLarge?.copyWith(color: OrxColors.textSecondary),
      helperStyle: text.bodySmall,
      errorStyle: text.bodySmall?.copyWith(color: OrxColors.error),
      border: field(OrxColors.controlBorder),
      enabledBorder: field(OrxColors.controlBorder),
      focusedBorder: field(OrxColors.focus, 2),
      errorBorder: field(OrxColors.error),
      focusedErrorBorder: field(OrxColors.error, 2),
    ),
    cardTheme: CardThemeData(
      color: OrxColors.bgCard,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: md, side: const BorderSide(color: OrxColors.hairline)),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: OrxColors.bgCard,
      modalBarrierColor: OrxColors.scrim,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(OrxRadius.lg))),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: OrxColors.bgCard,
      barrierColor: OrxColors.scrim,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(OrxRadius.lg)),
      titleTextStyle: text.titleLarge,
      contentTextStyle: text.bodyLarge,
    ),
    chipTheme: ChipThemeData(
      backgroundColor: OrxColors.white,
      selectedColor: OrxColors.warmSand,
      labelStyle: text.labelMedium,
      side: const BorderSide(color: OrxColors.hairline),
      shape: const StadiumBorder(),
    ),
    tabBarTheme: TabBarThemeData(
      labelColor: OrxColors.action,
      unselectedLabelColor: OrxColors.textSecondary,
      indicatorColor: OrxColors.action,
      dividerColor: OrxColors.hairline,
      labelStyle: text.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
      unselectedLabelStyle: text.bodyMedium,
    ),
    dataTableTheme: DataTableThemeData(
      headingTextStyle: text.labelMedium,
      dataTextStyle: text.bodyMedium,
      dividerThickness: 1,
      headingRowColor: const WidgetStatePropertyAll(OrxColors.mistWhite),
    ),
    snackBarTheme: SnackBarThemeData(
      backgroundColor: OrxColors.bgInverse,
      contentTextStyle: text.bodyMedium?.copyWith(color: OrxColors.textInverse),
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: md),
    ),
    dividerTheme: const DividerThemeData(color: OrxColors.hairline, thickness: 1, space: 1),
    progressIndicatorTheme: const ProgressIndicatorThemeData(color: OrxColors.action, linearTrackColor: OrxColors.warmSand),
  );
}

/// Picks the phone or desktop type scale from the screen width.
ThemeData orxThemeFor(BuildContext context) =>
    orxTheme(desktop: MediaQuery.sizeOf(context).width >= OrxSize.breakpointDesktop);
