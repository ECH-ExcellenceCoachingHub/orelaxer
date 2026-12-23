import 'dart:async';

import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import 'location_source.dart';

/// Sends the driver's position while a trip is on the road (DLV-010).
///
/// Fixes are queued on the phone and sent in batches, so a stretch without
/// signal loses nothing: the queue goes up when the connection comes back.
/// Only the trip in progress is tracked; nothing is sent before Start or
/// after Finish.
class LocationTracker extends ChangeNotifier {
  LocationTracker({
    required this.api,
    required this.source,
    this.flushEvery = const Duration(seconds: 30),
    this.batchSize = 20,
    this.maxQueued = 2000,
  });

  final ApiClient api;
  final LocationSource source;
  final Duration flushEvery;

  /// Send early once this many fixes are waiting.
  final int batchSize;

  /// Oldest fixes are dropped past this (about 5 hours at one fix every 10 s).
  final int maxQueued;

  /// The API takes at most this many points per call.
  static const maxPerCall = 120;

  String? _runId;
  StreamSubscription<GpsFix>? _sub;
  Timer? _timer;
  final List<GpsFix> _queue = [];
  bool _sending = false;

  LocationAccess? access;
  DateTime? lastFixAt;
  DateTime? lastSentAt;

  /// The last send failed (no signal, usually); fixes stay queued.
  bool offline = false;

  String? get runId => _runId;
  bool get tracking => _sub != null;
  int get queued => _queue.length;

  /// Starts tracking [runId]. Asks for location permission if needed.
  Future<void> start(String runId, TrackingNotice notice) async {
    if (_runId == runId && _sub != null) return;
    if (_runId != null && _runId != runId) await stop();
    _runId = runId;
    access = await source.requestAccess();
    notifyListeners();
    if (access != LocationAccess.granted || _runId != runId) return;
    _sub = source.watch(notice).listen(_onFix, onError: (Object _) {
      // GPS switched off mid-trip: stop listening and ask again from the screen.
      access = LocationAccess.serviceOff;
      _sub?.cancel();
      _sub = null;
      notifyListeners();
    });
    _timer = Timer.periodic(flushEvery, (_) => flush());
    notifyListeners();
  }

  void _onFix(GpsFix fix) {
    _queue.add(fix);
    if (_queue.length > maxQueued) _queue.removeRange(0, _queue.length - maxQueued);
    lastFixAt = fix.recordedAt;
    notifyListeners();
    if (_queue.length >= batchSize) unawaited(flush());
  }

  /// Sends what is queued, oldest first. Keeps fixes when there is no signal.
  Future<void> flush() async {
    final runId = _runId;
    if (_sending || runId == null) return;
    _sending = true;
    try {
      while (_queue.isNotEmpty && _runId == runId) {
        final batch = _queue.take(maxPerCall).toList();
        try {
          await api.sendLocations(runId, batch);
        } on ApiException catch (e) {
          if (e.isNetwork || e.status >= 500 || e.status == 429) {
            offline = true;
            return;
          }
          // Refused for good (trip not started, not this driver's): don't retry it forever.
        } on SignedOutException {
          offline = true;
          return;
        }
        _queue.removeRange(0, batch.length.clamp(0, _queue.length));
        offline = false;
        lastSentAt = DateTime.now();
      }
    } finally {
      _sending = false;
      notifyListeners();
    }
  }

  /// Sends what is left, then stops listening.
  Future<void> stop() async {
    // Not awaited: there is nothing to wait for, and the future may complete
    // in another zone (it never does under widget tests).
    unawaited(_sub?.cancel());
    _sub = null;
    _timer?.cancel();
    _timer = null;
    await flush();
    _runId = null;
    _queue.clear();
    access = null;
    offline = false;
    notifyListeners();
  }

  @override
  void dispose() {
    _sub?.cancel();
    _timer?.cancel();
    super.dispose();
  }
}
