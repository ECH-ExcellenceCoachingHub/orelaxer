import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_driver/api/api_client.dart';
import 'package:orelaxer_driver/api/phone_verifier.dart';
import 'package:orelaxer_driver/api/models.dart';
import 'package:orelaxer_driver/api/session.dart';
import 'package:orelaxer_driver/gps/location_source.dart';
import 'package:orelaxer_driver/gps/tracker.dart';
import 'package:orelaxer_driver/main.dart';
import 'package:orx_ui/orx_ui.dart';

import 'fake_backend.dart';

export 'fake_backend.dart';

/// GPS that the test drives: push fixes with [emit].
class FakeLocationSource implements LocationSource {
  FakeLocationSource({this.access = LocationAccess.granted});
  LocationAccess access;
  final _fixes = StreamController<GpsFix>.broadcast();
  int watching = 0;
  TrackingNotice? notice;

  void emit(double lat, double lng, [DateTime? at]) => _fixes.add(GpsFix(lat: lat, lng: lng, accuracyM: 8, recordedAt: at ?? DateTime.now().toUtc()));

  @override
  Future<LocationAccess> requestAccess() async => access;

  @override
  Stream<GpsFix> watch(TrackingNotice notice) {
    watching++;
    this.notice = notice;
    return _fixes.stream;
  }

  @override
  Future<void> openSettings(LocationAccess access) async {}
}

typedef DriverApp = ({FakeBackend backend, FakeLocationSource gps, LocationTracker tracker, ApiClient api});

/// The app on a phone-sized screen, signed in as the driver unless [phone] says otherwise.
Future<DriverApp> startApp(WidgetTester tester, {String? phone = '0788654321', void Function(FakeBackend backend)? setup, PhoneVerifier? phoneVerifier}) async {
  tester.view.physicalSize = const Size(1170, 2532);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);

  final backend = FakeBackend();
  setup?.call(backend);
  final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: backend.client, phoneVerifier: phoneVerifier);
  if (phone != null) {
    final res = await api.requestCode(phone);
    await api.verifyCode(res.phone, backend.lastCode!);
  } else {
    await api.restore();
  }
  final gps = FakeLocationSource();
  final tracker = LocationTracker(api: api, source: gps);
  await tester.pumpWidget(OrelaxerDriverApp(api: api, tracker: tracker));
  await tester.pumpAndSettle();
  return (backend: backend, gps: gps, tracker: tracker, api: api);
}

/// Stands in for Firebase: the code is 654321, and the token names the phone.
class FakePhoneVerifier implements PhoneVerifier {
  final sentTo = <String>[];

  @override
  Future<void> send(String e164) async => sentTo.add(e164);

  @override
  Future<String> confirm(String code) async {
    if (code != '654321') throw const PhoneSignInException(PhoneSignInError.wrongCode);
    return 'firebase:${sentTo.last}';
  }
}

/// Stops GPS so no timer outlives the test.
Future<void> stopTracking(WidgetTester tester, LocationTracker tracker) async {
  final done = tracker.stop();
  await tester.pumpAndSettle();
  await done;
}

Future<void> enterCode(WidgetTester tester, String code) async {
  await tester.enterText(find.descendant(of: find.byType(OrxOtpInput), matching: find.byType(TextField)), code);
  await tester.pumpAndSettle();
}

Future<void> tapText(WidgetTester tester, String text) async {
  final f = find.text(text);
  await tester.ensureVisible(f.first);
  await tester.pumpAndSettle();
  await tester.tap(f.first);
  await tester.pumpAndSettle();
}
