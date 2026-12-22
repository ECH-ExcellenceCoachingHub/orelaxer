import 'package:flutter/material.dart';

import '../generated/orx_statuses.g.dart';
import '../generated/orx_tokens.g.dart';
import '../theme/orx_status_colors.dart';
import '../theme/orx_theme.dart';

IconData orxStatusIconData(OrxStatusIcon icon) => switch (icon) {
      OrxStatusIcon.dot => Icons.circle_outlined,
      OrxStatusIcon.clock => Icons.schedule,
      OrxStatusIcon.check => Icons.check,
      OrxStatusIcon.alert => Icons.warning_amber_rounded,
      OrxStatusIcon.cross => Icons.close,
      OrxStatusIcon.truck => Icons.local_shipping_outlined,
      OrxStatusIcon.repeat => Icons.repeat,
      OrxStatusIcon.info => Icons.info_outline,
      OrxStatusIcon.edit => Icons.edit_outlined,
    };

/// Tone + icon + word. Base for status chips and markers such as "Weekly".
class OrxTag extends StatelessWidget {
  const OrxTag({super.key, required this.tone, required this.icon, required this.label});

  final OrxTone tone;
  final OrxStatusIcon icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    final colors = OrxStatusColors.of(context);
    final t = colors.tone(tone);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s2 + 2, vertical: OrxSpace.s1),
      decoration: BoxDecoration(color: t.tint, borderRadius: BorderRadius.circular(OrxRadius.full)),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(orxStatusIconData(icon), size: 14, color: t.accent),
          const SizedBox(width: OrxSpace.s1),
          // Flexible: a long label (or large text) wraps instead of overflowing.
          Flexible(child: Text(label.toUpperCase(), style: OrxTypography.of(context).eyebrow.copyWith(color: colors.onTint))),
        ],
      ),
    );
  }
}

/// One status of one kind. Order, payment, delivery and booking status are separate fields:
/// an order card shows up to three chips, never one merged chip.
class OrxStatusChip extends StatelessWidget {
  const OrxStatusChip({super.key, required this.status, this.label, this.kindLabel});

  final OrxStatus status;

  /// Translated label; defaults to the English source label.
  final String? label;

  /// Prefix for screen readers, e.g. "Payment".
  final String? kindLabel;

  @override
  Widget build(BuildContext context) {
    final text = label ?? status.label;
    return Semantics(
      label: kindLabel == null ? text : '$kindLabel: $text',
      excludeSemantics: true,
      child: OrxTag(tone: status.tone, icon: status.icon, label: text),
    );
  }
}

enum OrxBannerTone { info, success, warning, error, recurring }

/// Inline notice: cut-off reminders, payment results.
class OrxBanner extends StatelessWidget {
  const OrxBanner({super.key, this.tone = OrxBannerTone.info, this.title, this.message, this.action});

  final OrxBannerTone tone;
  final String? title;
  final String? message;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final colors = OrxStatusColors.of(context);
    final (orxTone, icon) = switch (tone) {
      OrxBannerTone.info => (OrxTone.info, Icons.info_outline),
      OrxBannerTone.success => (OrxTone.success, Icons.check_circle_outline),
      OrxBannerTone.warning => (OrxTone.warning, Icons.schedule),
      OrxBannerTone.error => (OrxTone.error, Icons.error_outline),
      OrxBannerTone.recurring => (OrxTone.recurring, Icons.repeat),
    };
    final t = colors.tone(orxTone);
    final textTheme = Theme.of(context).textTheme;
    return Semantics(
      liveRegion: true,
      container: true,
      child: Container(
        padding: const EdgeInsets.all(OrxSpace.s4),
        decoration: BoxDecoration(
          color: t.tint,
          borderRadius: BorderRadius.circular(OrxRadius.md),
          border: Border(left: BorderSide(color: t.accent, width: 4)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: t.accent, size: 20),
            const SizedBox(width: OrxSpace.s3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (title != null) Text(title!, style: textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w600, color: colors.onTint)),
                  if (message != null) Text(message!, style: textTheme.bodyMedium?.copyWith(color: colors.onTint)),
                  if (action != null) Padding(padding: const EdgeInsets.only(top: OrxSpace.s3), child: action),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
