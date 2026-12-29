import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../mall/common.dart';
import 'schedule.dart';
import 'weekly_basket_screen.dart';
import 'weekly_form_screen.dart';
import '../mall/status_labels.dart';

/// WB-001 and WB-002: how weekly baskets work, and the customer's baskets.
class WeeklyScreen extends StatefulWidget {
  const WeeklyScreen({super.key});

  @override
  State<WeeklyScreen> createState() => _WeeklyScreenState();
}

class _WeeklyScreenState extends State<WeeklyScreen> {
  Future<(PublicSettings, List<RecurringBasket>?)>? _data;
  bool _wasSignedIn = false;

  Future<(PublicSettings, List<RecurringBasket>?)> _fetch() async {
    final scope = AppScope.of(context);
    final settings = scope.api.settings();
    final baskets = scope.session.signedIn ? await scope.api.recurringBaskets() : null;
    return (await settings, baskets);
  }

  void _load() => setState(() {
        _data = _fetch();
      });

  Future<void> _open(Widget screen) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => screen));
    if (mounted) _load();
  }

  Future<void> _start() async {
    if (!await ensureSignedIn(context)) return;
    if (!mounted) return;
    await _open(const WeeklyFormScreen());
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scope = AppScope.of(context);
    return ListenableBuilder(
      listenable: scope.session,
      builder: (context, _) {
        final signedIn = scope.session.signedIn;
        if (_data == null || signedIn != _wasSignedIn) _data = _fetch();
        _wasSignedIn = signedIn;
        return Scaffold(
          appBar: AppBar(title: Text(l.weeklyTitle)),
          body: Loader<(PublicSettings, List<RecurringBasket>?)>(
            future: _data,
            onRetry: _load,
            builder: (context, data) {
              final (settings, baskets) = data;
              return RefreshIndicator(
                onRefresh: () async {
                  _load();
                  await _data;
                },
                child: ListView(
                  padding: const EdgeInsets.all(OrxSpace.s4),
                  children: [
                    Text(l.weeklyIntro, style: Theme.of(context).textTheme.bodyLarge),
                    const SizedBox(height: OrxSpace.s4),
                    if (baskets != null && baskets.isNotEmpty) ...[
                      Text(l.weeklyYours, style: Theme.of(context).textTheme.titleLarge),
                      const SizedBox(height: OrxSpace.s2),
                      for (final b in baskets) ...[
                        _BasketCard(basket: b, onTap: () => _open(WeeklyBasketScreen(basketId: b.id, initial: b))),
                        const SizedBox(height: OrxSpace.s3),
                      ],
                    ] else if (baskets != null) ...[
                      Text(l.weeklyNone, style: Theme.of(context).textTheme.bodyMedium),
                      const SizedBox(height: OrxSpace.s3),
                    ],
                    if (settings.weeklyBasketsEnabled)
                      OrxButton(label: l.weeklyStart, icon: Icons.add, expand: true, onPressed: _start)
                    else
                      OrxBanner(tone: OrxBannerTone.info, message: l.weeklyUnavailable),
                    if (!signedIn) ...[
                      const SizedBox(height: OrxSpace.s2),
                      Text(l.weeklySignedOutHint, style: Theme.of(context).textTheme.bodySmall, textAlign: TextAlign.center),
                    ],
                    const SizedBox(height: OrxSpace.s6),
                    _HowItWorks(cutoffHours: settings.recurringCutoffHours),
                  ],
                ),
              );
            },
          ),
        );
      },
    );
  }
}

class _BasketCard extends StatelessWidget {
  const _BasketCard({required this.basket, required this.onTap});
  final RecurringBasket basket;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final t = Theme.of(context).textTheme;
    final b = basket;
    final next = b.next;
    final String when;
    if (b.status == RecurringStatus.paused && b.pausedUntil != null) {
      when = l.weeklyPaused(formatDay(b.pausedUntil!));
    } else if (next != null) {
      when = l.weeklyNextDelivery(formatDay(next.deliveryDate));
    } else {
      when = l.weeklyNoNext;
    }
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(OrxSpace.s4),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(b.name, style: t.titleMedium),
              Text('${scheduleText(l, b.frequency, b.deliveryDay)} · ${l.itemCount(b.items.fold(0, (n, i) => n + i.quantity))}', style: t.bodySmall),
              const SizedBox(height: OrxSpace.s2),
              OrxStatusChip(status: b.status, label: statusLabel(l, b.status), kindLabel: l.weeklyStatusLabel),
              if (b.status != RecurringStatus.cancelled) ...[
                const SizedBox(height: OrxSpace.s2),
                Text(when, style: t.bodyMedium),
                if (next != null) OrxPrice(amount: next.totalRwf, estimateLabel: l.weeklyTotal),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _HowItWorks extends StatelessWidget {
  const _HowItWorks({required this.cutoffHours});
  final int cutoffHours;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final steps = [
      (l.weeklyStep1Title, l.weeklyStep1Body),
      (l.weeklyStep2Title, l.weeklyStep2Body),
      (l.weeklyStep3Title, l.weeklyStep3Body),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(l.weeklyHowItWorks, style: theme.textTheme.titleLarge),
        const SizedBox(height: OrxSpace.s3),
        for (var i = 0; i < steps.length; i++)
          Padding(
            padding: const EdgeInsets.only(bottom: OrxSpace.s3),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                CircleAvatar(
                  radius: OrxSpace.s4,
                  backgroundColor: theme.colorScheme.primaryContainer,
                  foregroundColor: theme.colorScheme.onPrimaryContainer,
                  child: Text('${i + 1}', style: theme.textTheme.titleSmall?.copyWith(color: theme.colorScheme.onPrimaryContainer)),
                ),
                const SizedBox(width: OrxSpace.s3),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(steps[i].$1, style: theme.textTheme.titleMedium),
                      Text(steps[i].$2, style: theme.textTheme.bodyMedium),
                    ],
                  ),
                ),
              ],
            ),
          ),
        Text(l.weeklyDeadlineExplained(cutoffHours), style: theme.textTheme.bodySmall),
      ],
    );
  }
}
