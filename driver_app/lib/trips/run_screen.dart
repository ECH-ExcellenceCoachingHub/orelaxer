import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../common.dart';
import '../gps/location_source.dart';
import '../gps/tracker.dart';
import '../l10n/app_localizations.dart';
import 'stop_sheets.dart';

/// One trip: start it, work through the stops in order, finish it (DLV-002 to DLV-012).
class RunScreen extends StatefulWidget {
  const RunScreen({super.key, required this.runId});
  final String runId;

  @override
  State<RunScreen> createState() => _RunScreenState();
}

class _RunScreenState extends State<RunScreen> {
  Future<Run>? _load;
  Run? _run;
  bool _busy = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _load ??= _fetch();
  }

  Future<Run> _fetch() async {
    final run = await AppScope.of(context).api.run(widget.runId);
    _apply(run);
    return run;
  }

  void _reload() {
    setState(() {
      _load = _fetch();
    });
  }

  /// Shows the trip as the API returned it, and keeps GPS in step with it.
  void _apply(Run run) {
    if (!mounted) return;
    setState(() => _run = run);
    final tracker = AppScope.of(context).tracker;
    if (run.status == TripStatus.onTrip) {
      final l = L.of(context);
      tracker.start(run.id, (title: l.trackingNoticeTitle, text: l.trackingNoticeText));
    } else if (tracker.runId == run.id) {
      tracker.stop();
    }
  }

  Future<void> _act(Future<Run> Function() action) async {
    setState(() => _busy = true);
    try {
      _apply(await action());
    } catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _sheet(Widget sheet) async {
    final run = await showModalBottomSheet<Run>(context: context, isScrollControlled: true, showDragHandle: true, builder: (_) => sheet);
    if (run != null) _apply(run);
  }

  Future<void> _finish(Run run) async {
    final scope = AppScope.of(context);
    // Send queued points while the trip still accepts them.
    await scope.tracker.flush();
    await _act(() => scope.api.finishRun(run.id));
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final title = _run == null ? l.appTitle : l.tripTitle(dayLabel(context, _run!.date));
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Loader<Run>(
        future: _load,
        onRetry: _reload,
        builder: (context, _) => RefreshIndicator(
          onRefresh: () async {
            final next = _fetch();
            setState(() {
              _load = next;
            });
            await next.catchError((_) => _run!);
          },
          child: _body(context, _run!),
        ),
      ),
    );
  }

  Widget _body(BuildContext context, Run run) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final api = AppScope.of(context).api;
    final next = run.next;
    final laterDay = run.status == TripStatus.planned && run.date.compareTo(kigaliToday()) > 0;
    final delivered = run.stops.where((s) => s.outcome == StopOutcome.delivered).length;

    return ListView(
      padding: const EdgeInsets.all(OrxSpace.s4),
      children: [
        Row(
          children: [
            OrxStatusChip(status: run.status),
            const SizedBox(width: OrxSpace.s3),
            Flexible(child: Text(l.stopsDone(run.done, run.stops.length), style: theme.textTheme.bodyMedium)),
          ],
        ),
        const SizedBox(height: OrxSpace.s4),
        if (run.status == TripStatus.planned) ...[
          OrxBanner(message: laterDay ? l.laterDay(dayLabel(context, run.date)) : l.startHint),
          const SizedBox(height: OrxSpace.s4),
          OrxButton(label: l.startTrip, icon: Icons.local_shipping_outlined, expand: true, loading: _busy, onPressed: laterDay ? null : () => _act(() => api.startRun(run.id))),
          const SizedBox(height: OrxSpace.s6),
        ],
        if (run.status == TripStatus.onTrip) ...[
          const _GpsStatus(),
          const SizedBox(height: OrxSpace.s4),
          if (next != null) ...[
            _NextStop(
              stop: next,
              busy: _busy,
              onArrive: () => _act(() => api.arrive(next.id)),
              onDeliver: () => _sheet(DeliverSheet(stop: next)),
              onFail: () => _sheet(FailSheet(stop: next)),
            ),
            const SizedBox(height: OrxSpace.s6),
          ] else ...[
            OrxBanner(tone: OrxBannerTone.success, message: l.finishHint),
            const SizedBox(height: OrxSpace.s4),
            OrxButton(label: l.finishTrip, icon: Icons.flag_outlined, expand: true, loading: _busy, onPressed: () => _finish(run)),
            const SizedBox(height: OrxSpace.s6),
          ],
        ],
        if (run.status == TripStatus.finished) ...[
          OrxBanner(tone: OrxBannerTone.success, message: l.finished(delivered, run.stops.length - delivered)),
          const SizedBox(height: OrxSpace.s6),
        ],
        Text(l.allStops, style: theme.textTheme.titleMedium),
        const SizedBox(height: OrxSpace.s2),
        for (final s in run.stops) _StopTile(stop: s, isNext: run.status == TripStatus.onTrip && s.id == next?.id),
      ],
    );
  }
}

/// The stop to drive to now, with everything needed at the door.
class _NextStop extends StatelessWidget {
  const _NextStop({required this.stop, required this.busy, required this.onArrive, required this.onDeliver, required this.onFail});
  final Stop stop;
  final bool busy;
  final VoidCallback onArrive, onDeliver, onFail;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final o = stop.order;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('${l.nextStop} · ${l.stopNumber(stop.position)}'.toUpperCase(), style: OrxTypography.of(context).eyebrow.copyWith(color: theme.colorScheme.primary)),
            const SizedBox(height: OrxSpace.s2),
            Text(o.customerName ?? localPhone(o.contactPhone), style: theme.textTheme.titleLarge),
            const SizedBox(height: OrxSpace.s1),
            Text(o.address, style: theme.textTheme.bodyLarge),
            Text('${o.zoneName} · ${o.number} · ${l.items(o.itemCount)}', style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            if (o.note != null && o.note!.trim().isNotEmpty) ...[
              const SizedBox(height: OrxSpace.s2),
              Text(l.customerNote(o.note!), style: theme.textTheme.bodyMedium?.copyWith(fontStyle: FontStyle.italic)),
            ],
            if (stop.arrivedAt != null) ...[
              const SizedBox(height: OrxSpace.s2),
              Text(l.arrivedAt(formatTime(stop.arrivedAt!)), style: theme.textTheme.bodyMedium),
            ],
            const SizedBox(height: OrxSpace.s4),
            Row(
              children: [
                Expanded(child: OrxButton(label: l.call, icon: Icons.phone_outlined, variant: OrxButtonVariant.secondary, onPressed: () => callNumber(o.contactPhone))),
                const SizedBox(width: OrxSpace.s3),
                Expanded(child: OrxButton(label: l.directions, icon: Icons.directions_outlined, variant: OrxButtonVariant.secondary, onPressed: () => openDirections(o))),
              ],
            ),
            const SizedBox(height: OrxSpace.s3),
            if (stop.arrivedAt == null)
              OrxButton(label: l.arrived, icon: Icons.place_outlined, expand: true, loading: busy, onPressed: onArrive)
            else ...[
              OrxButton(label: l.delivered, icon: Icons.check, expand: true, onPressed: busy ? null : onDeliver),
              const SizedBox(height: OrxSpace.s2),
              OrxButton(label: l.notDelivered, variant: OrxButtonVariant.tertiary, expand: true, onPressed: busy ? null : onFail),
            ],
          ],
        ),
      ),
    );
  }
}

class _StopTile extends StatelessWidget {
  const _StopTile({required this.stop, required this.isNext});
  final Stop stop;
  final bool isNext;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final o = stop.order;
    final result = switch (stop.outcome) {
      StopOutcome.delivered => l.deliveredAt(formatTime(stop.completedAt ?? stop.arrivedAt ?? DateTime.now())),
      StopOutcome.failed => l.failedBecause(reasonLabel(l, stop.failReason ?? FailReason.other)),
      null => null,
    };
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: CircleAvatar(
        backgroundColor: isNext ? theme.colorScheme.primary : theme.colorScheme.surfaceContainerHighest,
        foregroundColor: isNext ? theme.colorScheme.onPrimary : theme.colorScheme.onSurface,
        child: Text('${stop.position}'),
      ),
      title: Text('${o.customerName ?? o.number} · ${o.address}', maxLines: 2, overflow: TextOverflow.ellipsis),
      subtitle: result == null ? Text(o.number) : Text(result),
      trailing: switch (stop.outcome) {
        StopOutcome.delivered => Icon(Icons.check_circle, color: OrxStatusColors.of(context).tone(OrxTone.success).accent, semanticLabel: l.delivered),
        StopOutcome.failed => Icon(Icons.error, color: OrxStatusColors.of(context).tone(OrxTone.error).accent, semanticLabel: l.notDelivered),
        null => null,
      },
    );
  }
}

/// Whether the phone is sharing its position, and what to do when it isn't.
class _GpsStatus extends StatelessWidget {
  const _GpsStatus();

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final tracker = AppScope.of(context).tracker;
    return ListenableBuilder(
      listenable: tracker,
      builder: (context, _) {
        final access = tracker.access;
        if (access == LocationAccess.denied || access == LocationAccess.deniedForever || access == LocationAccess.serviceOff) {
          final runId = tracker.runId;
          final retry = access == LocationAccess.denied && runId != null;
          return OrxBanner(
            tone: OrxBannerTone.warning,
            message: access == LocationAccess.serviceOff ? l.gpsServiceOff : l.gpsDenied,
            action: TextButton(
              onPressed: () => retry ? _retry(context, tracker, runId) : tracker.source.openSettings(access!),
              child: Text(retry ? l.gpsAllow : l.gpsSettings),
            ),
          );
        }
        if (tracker.offline && tracker.queued > 0) return OrxBanner(tone: OrxBannerTone.warning, message: l.gpsOffline(tracker.queued));
        return OrxBanner(message: tracker.lastFixAt == null ? l.gpsWaiting : l.gpsSharing);
      },
    );
  }

  Future<void> _retry(BuildContext context, LocationTracker tracker, String runId) async {
    final l = L.of(context);
    await tracker.stop();
    await tracker.start(runId, (title: l.trackingNoticeTitle, text: l.trackingNoticeText));
  }
}
