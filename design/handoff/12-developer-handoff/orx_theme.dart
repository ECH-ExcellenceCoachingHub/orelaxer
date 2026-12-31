// ORELAXER theme for Flutter.
// Generated from orelaxer-tokens.json (design phase, 21 Dec 2026).
// Do not hard-code colours in screens: use Theme.of(context) or OrxStatusColors.
// Fonts: add Manrope and Cormorant Garamond to pubspec.yaml (assets/fonts),
// or use the google_fonts package.

import 'package:flutter/material.dart';

class OrxColors {
  static const kivuBlue = Color(0xFF2F5F73);
  static const kivuBluePressed = Color(0xFF244A5A);
  static const kivuTeal = Color(0xFF5B8A84);
  static const virungaTan = Color(0xFFB4875A);
  static const virungaTanDeep = Color(0xFF8A6440);
  static const warmSand = Color(0xFFE6D7BF);
  static const mistWhite = Color(0xFFF7F3EC);
  static const white = Color(0xFFFFFFFF);
  static const volcanicInk = Color(0xFF16282F);
  static const stoneGrey = Color(0xFF5E6B6F);
  static const hairline = Color(0xFFE3DCCF);
  static const controlBorder = Color(0xFF8C9599);
  static const recurringTint = Color(0xFFE2ECEA);
  static const scrim = Color(0x8C16282F);
}

/// Status colours, approved 21 Dec 2026. Always pair with a text label and icon.
@immutable
class OrxStatusColors extends ThemeExtension<OrxStatusColors> {
  const OrxStatusColors({
    this.success = const Color(0xFF2E6B4F),
    this.successTint = const Color(0xFFE6EEE9),
    this.warning = const Color(0xFF8A5A14),
    this.warningTint = const Color(0xFFF2EADF),
    this.error = const Color(0xFFA13A2E),
    this.errorTint = const Color(0xFFF3E3E0),
    this.info = const Color(0xFF2F5F73),
    this.infoTint = const Color(0xFFE3EBEE),
  });

  final Color success, successTint, warning, warningTint, error, errorTint, info, infoTint;

  @override
  OrxStatusColors copyWith() => this;

  @override
  OrxStatusColors lerp(ThemeExtension<OrxStatusColors>? other, double t) => this;
}

class OrxSpace {
  static const s1 = 4.0, s2 = 8.0, s3 = 12.0, s4 = 16.0, s6 = 24.0, s8 = 32.0, s12 = 48.0, s16 = 64.0;
}

class OrxRadius {
  static const sm = 6.0, md = 8.0, lg = 12.0, full = 999.0;
}

class OrxBreakpoints {
  static const tablet = 600.0, desktop = 1024.0, wide = 1440.0;
}

const _text = 'Manrope';
const _display = 'CormorantGaramond';

TextTheme _textTheme() => const TextTheme(
      // Editorial (Cormorant): travel and home heroes only, never below 22 px.
      displayMedium: TextStyle(fontFamily: _display, fontSize: 36, height: 1.05, fontWeight: FontWeight.w500, color: OrxColors.volcanicInk),
      headlineMedium: TextStyle(fontFamily: _display, fontSize: 28, height: 1.1, fontWeight: FontWeight.w500, color: OrxColors.volcanicInk),
      headlineSmall: TextStyle(fontFamily: _display, fontSize: 22, height: 1.3, fontWeight: FontWeight.w400, fontStyle: FontStyle.italic, color: OrxColors.volcanicInk),
      // Interface (Manrope).
      titleLarge: TextStyle(fontFamily: _text, fontSize: 20, height: 1.3, fontWeight: FontWeight.w600, color: OrxColors.volcanicInk),
      titleMedium: TextStyle(fontFamily: _text, fontSize: 17, height: 1.4, fontWeight: FontWeight.w600, color: OrxColors.volcanicInk),
      bodyLarge: TextStyle(fontFamily: _text, fontSize: 16, height: 1.55, fontWeight: FontWeight.w400, color: OrxColors.volcanicInk),
      bodyMedium: TextStyle(fontFamily: _text, fontSize: 14, height: 1.5, fontWeight: FontWeight.w400, color: OrxColors.volcanicInk),
      bodySmall: TextStyle(fontFamily: _text, fontSize: 13, height: 1.5, fontWeight: FontWeight.w400, color: OrxColors.stoneGrey),
      labelLarge: TextStyle(fontFamily: _text, fontSize: 16, height: 1.0, fontWeight: FontWeight.w600),
      labelMedium: TextStyle(fontFamily: _text, fontSize: 12, height: 1.4, fontWeight: FontWeight.w600, color: OrxColors.stoneGrey),
    );

/// Price style: 17 px, semibold, tabular figures. Format as "RWF 12,500".
const orxPriceStyle = TextStyle(
  fontFamily: _text, fontSize: 17, height: 1.2, fontWeight: FontWeight.w600,
  fontFeatures: [FontFeature.tabularFigures()], color: OrxColors.volcanicInk,
);

ThemeData orxTheme() {
  const scheme = ColorScheme(
    brightness: Brightness.light,
    primary: OrxColors.kivuBlue,
    onPrimary: OrxColors.mistWhite,
    secondary: OrxColors.kivuTeal,
    onSecondary: OrxColors.white,
    tertiary: OrxColors.virungaTan,
    onTertiary: OrxColors.volcanicInk,
    error: Color(0xFFA13A2E),
    onError: OrxColors.white,
    surface: OrxColors.white,
    onSurface: OrxColors.volcanicInk,
    onSurfaceVariant: OrxColors.stoneGrey,
    surfaceContainer: OrxColors.warmSand,
    outline: OrxColors.controlBorder,
    outlineVariant: OrxColors.hairline,
    scrim: OrxColors.scrim,
  );

  final text = _textTheme();
  const minTap = Size(48, 48);

  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: OrxColors.mistWhite,
    textTheme: text,
    materialTapTargetSize: MaterialTapTargetSize.padded,
    extensions: const [OrxStatusColors()],
    appBarTheme: AppBarTheme(
      backgroundColor: OrxColors.mistWhite,
      foregroundColor: OrxColors.volcanicInk,
      elevation: 0,
      titleTextStyle: text.titleLarge,
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: OrxColors.white,
      indicatorColor: OrxColors.warmSand,
      labelTextStyle: WidgetStatePropertyAll(text.labelMedium),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: OrxColors.kivuBlue,
        foregroundColor: OrxColors.mistWhite,
        minimumSize: minTap,
        textStyle: text.labelLarge,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(OrxRadius.md)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: OrxColors.kivuBlue,
        minimumSize: minTap,
        side: const BorderSide(color: OrxColors.kivuBlue, width: 1.5),
        textStyle: text.labelLarge,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(OrxRadius.md)),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: OrxColors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4, vertical: OrxSpace.s3),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(OrxRadius.md), borderSide: const BorderSide(color: OrxColors.controlBorder)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(OrxRadius.md), borderSide: const BorderSide(color: OrxColors.controlBorder)),
      focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(OrxRadius.md), borderSide: const BorderSide(color: OrxColors.kivuBlue, width: 2)),
      errorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(OrxRadius.md), borderSide: const BorderSide(color: Color(0xFFA13A2E))),
    ),
    cardTheme: CardThemeData(
      color: OrxColors.white,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(OrxRadius.lg),
        side: const BorderSide(color: OrxColors.hairline),
      ),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: OrxColors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(OrxRadius.lg))),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: OrxColors.white,
      selectedColor: OrxColors.warmSand,
      labelStyle: text.labelMedium,
      side: const BorderSide(color: OrxColors.hairline),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(OrxRadius.full)),
    ),
    dividerTheme: const DividerThemeData(color: OrxColors.hairline, thickness: 1),
  );
}
