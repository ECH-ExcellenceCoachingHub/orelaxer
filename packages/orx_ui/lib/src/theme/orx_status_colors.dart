import 'package:flutter/material.dart';

import '../generated/orx_statuses.g.dart';
import '../generated/orx_tokens.g.dart';

/// Status colours (approved 21 Dec 2026) as a theme extension.
/// Always pair a tone with an icon and a word: never colour alone.
@immutable
class OrxStatusColors extends ThemeExtension<OrxStatusColors> {
  const OrxStatusColors({
    this.success = OrxColors.success,
    this.successTint = OrxColors.successTint,
    this.warning = OrxColors.warning,
    this.warningTint = OrxColors.warningTint,
    this.error = OrxColors.error,
    this.errorTint = OrxColors.errorTint,
    this.info = OrxColors.info,
    this.infoTint = OrxColors.infoTint,
    this.recurring = OrxColors.kivuTeal,
    this.recurringTint = OrxColors.recurringTint,
    this.neutral = OrxColors.stoneGrey,
    this.neutralTint = OrxColors.mistWhite,
    this.onTint = OrxColors.volcanicInk,
  });

  final Color success, successTint, warning, warningTint, error, errorTint, info, infoTint;
  final Color recurring, recurringTint, neutral, neutralTint;

  /// Text on any tint stays volcanic-ink (per the tokens).
  final Color onTint;

  static OrxStatusColors of(BuildContext context) =>
      Theme.of(context).extension<OrxStatusColors>() ?? const OrxStatusColors();

  /// (icon/accent colour, surface tint) for a tone.
  ({Color accent, Color tint}) tone(OrxTone tone) => switch (tone) {
        OrxTone.neutral => (accent: neutral, tint: neutralTint),
        OrxTone.info => (accent: info, tint: infoTint),
        OrxTone.success => (accent: success, tint: successTint),
        OrxTone.warning => (accent: warning, tint: warningTint),
        OrxTone.error => (accent: error, tint: errorTint),
        OrxTone.recurring => (accent: recurring, tint: recurringTint),
      };

  @override
  OrxStatusColors copyWith({
    Color? success,
    Color? successTint,
    Color? warning,
    Color? warningTint,
    Color? error,
    Color? errorTint,
    Color? info,
    Color? infoTint,
    Color? recurring,
    Color? recurringTint,
    Color? neutral,
    Color? neutralTint,
    Color? onTint,
  }) =>
      OrxStatusColors(
        success: success ?? this.success,
        successTint: successTint ?? this.successTint,
        warning: warning ?? this.warning,
        warningTint: warningTint ?? this.warningTint,
        error: error ?? this.error,
        errorTint: errorTint ?? this.errorTint,
        info: info ?? this.info,
        infoTint: infoTint ?? this.infoTint,
        recurring: recurring ?? this.recurring,
        recurringTint: recurringTint ?? this.recurringTint,
        neutral: neutral ?? this.neutral,
        neutralTint: neutralTint ?? this.neutralTint,
        onTint: onTint ?? this.onTint,
      );

  @override
  OrxStatusColors lerp(ThemeExtension<OrxStatusColors>? other, double t) {
    if (other is! OrxStatusColors) return this;
    Color l(Color a, Color b) => Color.lerp(a, b, t)!;
    return OrxStatusColors(
      success: l(success, other.success),
      successTint: l(successTint, other.successTint),
      warning: l(warning, other.warning),
      warningTint: l(warningTint, other.warningTint),
      error: l(error, other.error),
      errorTint: l(errorTint, other.errorTint),
      info: l(info, other.info),
      infoTint: l(infoTint, other.infoTint),
      recurring: l(recurring, other.recurring),
      recurringTint: l(recurringTint, other.recurringTint),
      neutral: l(neutral, other.neutral),
      neutralTint: l(neutralTint, other.neutralTint),
      onTint: l(onTint, other.onTint),
    );
  }
}
