import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_driver/api/api_client.dart';
import 'package:orelaxer_driver/api/session.dart';
import 'package:orelaxer_driver/gps/location_source.dart';
import 'package:orelaxer_driver/gps/tracker.dart';

import 'helpers.dart';

const notice = (title: 'Trip', text: 'Sharing');

void main() {
  late FakeBackend backend;
  late ApiClient api;
  late FakeLocationSource gps;

  setUp(() async {
    backend = FakeBackend()..addRun(date: '2026-12-22', status: 'on_trip');
    api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: backend.client);
    await api.requestCode('0788654321');
    await api.verifyCode('+250788654321', backend.lastCode!);
    gps = FakeLocationSource();
  });

  Future<void> settle() => Future<void>.delayed(Duration.zero);

  test('queues fixes and sends them in a batch', () async {
    final t = LocationTracker(api: api, source: gps, batchSize: 3, flushEvery: const Duration(hours: 1));
    await t.start('run1', notice);
    expect(gps.notice, notice);
    gps.emit(-1.95, 30.06);
    gps.emit(-1.951, 30.061);
    await settle();
    expect(t.queued, 2);
    expect(backend.locations, isEmpty);

    gps.emit(-1.952, 30.062); // third fix fills the batch
    await settle();
    await settle();
    expect(backend.locations, hasLength(3));
    expect(t.queued, 0);
    expect(backend.locations.first['lat'], -1.95);
    await t.stop();
  });

  test('keeps fixes without signal and sends them later', () async {
    final t = LocationTracker(api: api, source: gps, batchSize: 100, flushEvery: const Duration(hours: 1));
    await t.start('run1', notice);
    gps.emit(-1.95, 30.06);
    gps.emit(-1.96, 30.07);
    await settle();

    backend.offline = true;
    await t.flush();
    expect(t.offline, isTrue);
    expect(t.queued, 2);

    backend.offline = false;
    await t.flush();
    expect(t.offline, isFalse);
    expect(t.queued, 0);
    expect(backend.locations, hasLength(2));
    await t.stop();
  });

  test('splits a long queue into calls of at most 120 points', () async {
    final t = LocationTracker(api: api, source: gps, batchSize: 1000, flushEvery: const Duration(hours: 1));
    await t.start('run1', notice);
    for (var i = 0; i < 250; i++) {
      gps.emit(-1.95, 30.06 + i / 10000);
    }
    await settle();
    await t.flush();
    expect(backend.locations, hasLength(250));
    expect(backend.requests.where((r) => r == 'POST /v1/driver/locations'), hasLength(3));
    await t.stop();
  });

  test('drops the oldest fixes past the queue limit', () async {
    final t = LocationTracker(api: api, source: gps, batchSize: 1000, maxQueued: 5, flushEvery: const Duration(hours: 1));
    await t.start('run1', notice);
    backend.offline = true;
    for (var i = 0; i < 8; i++) {
      gps.emit(-1.95, 30.0 + i);
    }
    await settle();
    expect(t.queued, 5);
    backend.offline = false;
    await t.flush();
    expect(backend.locations.first['lng'], 33.0);
    await t.stop();
  });

  test('stop sends what is left and forgets the trip', () async {
    final t = LocationTracker(api: api, source: gps, batchSize: 100, flushEvery: const Duration(hours: 1));
    await t.start('run1', notice);
    gps.emit(-1.95, 30.06);
    await settle();
    await t.stop();
    expect(backend.locations, hasLength(1));
    expect(t.runId, isNull);
    expect(t.tracking, isFalse);
  });

  test('does not listen when location is refused', () async {
    gps.access = LocationAccess.denied;
    final t = LocationTracker(api: api, source: gps);
    await t.start('run1', notice);
    expect(t.access, LocationAccess.denied);
    expect(t.tracking, isFalse);
    expect(gps.watching, 0);
    await t.stop();
  });

  test('a refused batch is not retried forever', () async {
    backend.runs.first['status'] = 'planned';
    final t = LocationTracker(api: api, source: gps, batchSize: 100, flushEvery: const Duration(hours: 1));
    await t.start('run1', notice);
    gps.emit(-1.95, 30.06);
    await settle();
    await t.flush();
    expect(t.queued, 0);
    expect(backend.locations, isEmpty);
    await t.stop();
  });
}
