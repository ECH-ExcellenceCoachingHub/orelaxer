import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:orx_ui/orx_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../api/models.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';

/// "14:05" in Kigali time, whatever the phone's zone.
String formatKigaliTime(DateTime t) => DateFormat('HH:mm').format(t.toUtc().add(const Duration(hours: 2)));

/// Opens [uri] outside the app; says so if nothing can open it.
Future<void> openExternal(BuildContext context, Uri uri, String failedMessage) async {
  var opened = false;
  try {
    opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
  } catch (_) {
    opened = false;
  }
  if (!opened && context.mounted) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(failedMessage)));
  }
}

/// WEB-008 / DL-010 to DL-018 in the app: where a paid order is, the driver,
/// and the code for the door. The order screen refreshes it while it's live.
class OrderTracking extends StatelessWidget {
  const OrderTracking({super.key, required this.tracking});
  final Tracking tracking;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final t = tracking;
    final missed = t.deliveryStatus == DeliveryStatus.failedAttempt || t.deliveryStatus == DeliveryStatus.returned;
    final firstOpen = t.timeline.indexWhere((s) => !s.done);
    final steps = [
      for (var i = 0; i < t.timeline.length; i++)
        OrxTimelineStep(
          label: _stepLabel(l, t.timeline[i].key),
          detail: t.timeline[i].at == null ? null : formatDateTime(t.timeline[i].at!),
          state: t.timeline[i].done
              ? OrxStepState.done
              : i == firstOpen
                  ? (missed ? OrxStepState.problem : OrxStepState.current)
                  : OrxStepState.upcoming,
        ),
    ];
    const gap = SizedBox(height: OrxSpace.s3);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(l.trackTitle, style: theme.textTheme.titleMedium),
            gap,
            if (t.deliveryStatus == DeliveryStatus.failedAttempt) ...[
              OrxBanner(tone: OrxBannerTone.error, title: l.trackFailedTitle, message: l.trackFailedBody(_reason(l, t.failReason))),
              gap,
            ],
            if (t.deliveryStatus == DeliveryStatus.returned) ...[OrxBanner(tone: OrxBannerTone.warning, message: l.trackReturned), gap],
            if (t.deliveryCode != null) ...[_Code(code: t.deliveryCode!), gap],
            if (t.driver != null) ...[_DriverBlock(driver: t.driver!, trip: t.trip), gap],
            OrxDeliveryTimeline(steps: steps),
          ],
        ),
      ),
    );
  }

  static String _stepLabel(L l, String key) => switch (key) {
        'received' => l.trackReceived,
        'paid' => l.trackPaid,
        'preparing' => l.trackPreparing,
        'ready' => l.trackReady,
        'out_for_delivery' => l.trackOnTheWay,
        'delivered' => l.trackDelivered,
        _ => key,
      };

  static String _reason(L l, String? reason) => switch (reason) {
        'customer_absent' => l.trackReasonAbsent,
        'wrong_address' => l.trackReasonAddress,
        'refused' => l.trackReasonRefused,
        'unreachable' => l.trackReasonUnreachable,
        'unsafe' => l.trackReasonUnsafe,
        _ => l.trackReasonOther,
      };
}

class _Code extends StatelessWidget {
  const _Code({required this.code});
  final String code;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    return Container(
      padding: const EdgeInsets.all(OrxSpace.s4),
      decoration: BoxDecoration(
        color: scheme.primaryContainer,
        border: Border.all(color: scheme.primary),
        borderRadius: BorderRadius.circular(OrxRadius.md),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(l.trackCodeTitle, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600, color: scheme.onPrimaryContainer)),
          const SizedBox(height: OrxSpace.s2),
          Semantics(
            label: code.split('').join(' '),
            excludeSemantics: true,
            child: Text(code, style: theme.textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w600, letterSpacing: 6, color: scheme.onPrimaryContainer)),
          ),
          const SizedBox(height: OrxSpace.s2),
          Text(l.trackCodeBody, style: theme.textTheme.bodySmall?.copyWith(color: scheme.onPrimaryContainer)),
        ],
      ),
    );
  }
}

class _DriverBlock extends StatelessWidget {
  const _DriverBlock({required this.driver, required this.trip});
  final TrackingDriver driver;
  final TripView? trip;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final phone = localPhone(driver.phone);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(l.trackDriver, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
        Text(driver.name ?? l.trackDriverFallback, style: theme.textTheme.bodyLarge),
        const SizedBox(height: OrxSpace.s2),
        OrxButton(
          label: l.trackCall(phone),
          icon: Icons.call_outlined,
          variant: OrxButtonVariant.secondary,
          onPressed: () => openExternal(context, Uri(scheme: 'tel', path: driver.phone), l.trackCallFailed(phone)),
        ),
        if (trip != null) ...[const SizedBox(height: OrxSpace.s3), _TripLine(trip: trip!)],
        const SizedBox(height: OrxSpace.s2),
        Text(l.trackRefreshing, style: theme.textTheme.bodySmall),
      ],
    );
  }
}

class _TripLine extends StatelessWidget {
  const _TripLine({required this.trip});
  final TripView trip;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final body = theme.textTheme.bodyMedium;
    switch (trip.state) {
      case TripState.notStarted:
        return Text(l.trackNotStarted, style: body);
      case TripState.paused:
        return Text(l.trackPaused(trip.lastSeenAt == null ? '—' : formatKigaliTime(trip.lastSeenAt!)), style: body);
      case TripState.onTheWay:
        return Text(l.trackStopsBefore(trip.stopsBefore), style: body);
      case TripState.next:
        final p = trip.position;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(l.trackNext, style: body?.copyWith(fontWeight: FontWeight.w600)),
            if (p != null) ...[
              TextButton.icon(
                style: TextButton.styleFrom(padding: EdgeInsets.zero, alignment: Alignment.centerLeft),
                icon: const Icon(Icons.map_outlined),
                label: Text(l.trackWhereNow),
                onPressed: () => openExternal(
                  context,
                  Uri.https('www.google.com', '/maps/search/', {'api': '1', 'query': '${p.lat},${p.lng}'}),
                  l.trackWhereNow,
                ),
              ),
              Text(l.trackUpdated(formatKigaliTime(p.recordedAt)), style: theme.textTheme.bodySmall),
            ],
          ],
        );
    }
  }
}
