import 'package:flutter/material.dart';

import '../generated/orx_tokens.g.dart';
import '../theme/orx_status_colors.dart';

/// A selectable delivery day. Which days exist, and why one is unavailable, comes from the
/// admin delivery settings for the customer's zone; this widget never decides it.
@immutable
class OrxStripDay {
  const OrxStripDay({required this.date, required this.available, this.note});
  final DateTime date;
  final bool available;
  final String? note;
}

class OrxDateStrip extends StatelessWidget {
  const OrxDateStrip({
    super.key,
    required this.days,
    required this.selected,
    required this.onSelected,
    required this.weekdayLabel,
    required this.monthLabel,
  });

  final List<OrxStripDay> days;
  final DateTime? selected;
  final ValueChanged<DateTime> onSelected;

  /// Localised short names, e.g. from intl's DateFormat.E(locale). Kept injectable so the
  /// package needs no intl dependency and follows the app's approved language.
  final String Function(DateTime) weekdayLabel;
  final String Function(DateTime) monthLabel;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    return SizedBox(
      height: 84,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: days.length,
        separatorBuilder: (_, __) => const SizedBox(width: OrxSpace.s2),
        itemBuilder: (context, i) {
          final d = days[i];
          final isSelected = selected != null && DateUtils.isSameDay(selected, d.date);
          final fg = isSelected ? scheme.onPrimary : (d.available ? scheme.onSurface : scheme.onSurfaceVariant);
          return Semantics(
            selected: isSelected,
            enabled: d.available,
            button: true,
            hint: d.note,
            child: InkWell(
              onTap: d.available ? () => onSelected(d.date) : null,
              borderRadius: BorderRadius.circular(OrxRadius.md),
              child: Container(
                width: 64,
                padding: const EdgeInsets.symmetric(vertical: OrxSpace.s2),
                decoration: BoxDecoration(
                  color: isSelected ? scheme.primary : (d.available ? scheme.surface : theme.scaffoldBackgroundColor),
                  borderRadius: BorderRadius.circular(OrxRadius.md),
                  border: Border.all(color: isSelected ? scheme.primary : scheme.outlineVariant),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(weekdayLabel(d.date).toUpperCase(), style: theme.textTheme.labelMedium?.copyWith(color: fg)),
                    Text(
                      '${d.date.day}',
                      style: theme.textTheme.titleMedium?.copyWith(
                        color: fg,
                        decoration: d.available ? null : TextDecoration.lineThrough,
                      ),
                    ),
                    Text(monthLabel(d.date), style: theme.textTheme.bodySmall?.copyWith(color: fg)),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

enum OrxStepState { done, current, upcoming, problem }

@immutable
class OrxTimelineStep {
  const OrxTimelineStep({required this.label, required this.state, this.detail});
  final String label;
  final String? detail;
  final OrxStepState state;
}

/// Vertical delivery (or booking) progress. State is given by icon and words, not colour alone.
class OrxDeliveryTimeline extends StatelessWidget {
  const OrxDeliveryTimeline({super.key, required this.steps});

  final List<OrxTimelineStep> steps;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final status = OrxStatusColors.of(context);
    final scheme = theme.colorScheme;
    return Column(
      children: [
        for (var i = 0; i < steps.length; i++)
          IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Column(
                  children: [
                    _Dot(state: steps[i].state, status: status, scheme: scheme),
                    if (i < steps.length - 1)
                      Expanded(
                        child: Container(
                          width: 2,
                          color: steps[i].state == OrxStepState.done ? status.success : scheme.outlineVariant,
                        ),
                      ),
                  ],
                ),
                const SizedBox(width: OrxSpace.s3),
                Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(bottom: i < steps.length - 1 ? OrxSpace.s6 : 0),
                    child: Semantics(
                      label: '${steps[i].label}, ${_stateWords(steps[i].state)}',
                      excludeSemantics: true,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            steps[i].label,
                            style: theme.textTheme.bodyLarge?.copyWith(
                              fontWeight: steps[i].state == OrxStepState.upcoming ? FontWeight.w400 : FontWeight.w600,
                              color: steps[i].state == OrxStepState.upcoming ? scheme.onSurfaceVariant : null,
                            ),
                          ),
                          if (steps[i].detail != null) Text(steps[i].detail!, style: theme.textTheme.bodySmall),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }

  static String _stateWords(OrxStepState s) => switch (s) {
        OrxStepState.done => 'done',
        OrxStepState.current => 'in progress',
        OrxStepState.upcoming => 'not yet',
        OrxStepState.problem => 'needs attention',
      };
}

class _Dot extends StatelessWidget {
  const _Dot({required this.state, required this.status, required this.scheme});
  final OrxStepState state;
  final OrxStatusColors status;
  final ColorScheme scheme;

  @override
  Widget build(BuildContext context) {
    final (bg, icon) = switch (state) {
      OrxStepState.done => (status.success, Icons.check),
      OrxStepState.current => (scheme.primary, null),
      OrxStepState.upcoming => (scheme.surface, null),
      OrxStepState.problem => (status.error, Icons.priority_high),
    };
    return Container(
      width: OrxSpace.s6,
      height: OrxSpace.s6,
      decoration: BoxDecoration(
        color: bg,
        shape: BoxShape.circle,
        border: state == OrxStepState.upcoming ? Border.all(color: scheme.outline, width: 2) : null,
        boxShadow: state == OrxStepState.current ? [BoxShadow(color: status.infoTint, spreadRadius: 4)] : null,
      ),
      child: icon == null ? null : Icon(icon, size: 14, color: scheme.onPrimary),
    );
  }
}
