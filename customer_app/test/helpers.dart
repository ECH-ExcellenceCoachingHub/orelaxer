import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:orelaxer_customer/api/api_client.dart';
import 'package:orelaxer_customer/api/phone_verifier.dart';
import 'package:orelaxer_customer/api/session.dart';
import 'package:orelaxer_customer/language.dart';
import 'package:orelaxer_customer/main.dart';
import 'package:orelaxer_customer/mall/basket_controller.dart';
import 'package:orelaxer_customer/notifications/notifications_controller.dart';
import 'package:orelaxer_customer/notifications/push_service.dart';
import 'package:orelaxer_customer/travel/travel_repository.dart';
import 'package:orx_ui/orx_ui.dart';

import 'fake_backend.dart';

export 'fake_backend.dart';

/// A phone-width window; [tall] fits a whole checkout without scrolling.
Future<FakeBackend> startApp(
  WidgetTester tester, {
  bool signedIn = false,
  String? name = 'Aline',
  bool tall = false,
  void Function(FakeBackend backend)? setup,
  PhoneVerifier? phoneVerifier,
  TravelRepository? travel,
  LanguageController? language,
  PushService? push,
  NotificationPrefsStore? notificationPrefs,
}) async {
  tester.view.physicalSize = Size(1170, tall ? 7500 : 2532);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);

  final backend = FakeBackend()..userName = name;
  setup?.call(backend);
  final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: backend.client, phoneVerifier: phoneVerifier, retryDelays: const []);
  if (signedIn) {
    await api.requestCode('0788123456');
    await api.verifyCode('+250788123456', backend.lastCode!);
  } else {
    await api.restore();
  }
  final notifications = NotificationsController(api: api, push: push ?? const NoPushService(), store: notificationPrefs ?? MemoryNotificationPrefsStore());
  await tester.pumpWidget(OrelaxerCustomerApp(api: api, basket: BasketController(api), travel: travel ?? fakeTravel(), language: language, notifications: notifications));
  await tester.pumpAndSettle();
  return backend;
}

/// Stands in for Firebase Cloud Messaging: records topics, and lets a test deliver or tap a notification.
class FakePushService implements PushService {
  FakePushService({this.state = PushPermission.granted, this.grantOnRequest = true});

  PushPermission state;
  final bool grantOnRequest;
  int requests = 0;
  final topics = <String>{};
  final _foreground = StreamController<PushMessage>.broadcast();
  final _opened = StreamController<PushMessage>.broadcast();
  PushMessage? startedBy;

  void deliver(PushMessage m) => _foreground.add(m);
  void tap(PushMessage m) => _opened.add(m);

  @override
  Future<PushPermission> permission() async => state;
  @override
  Future<PushPermission> requestPermission() async {
    requests++;
    if (state == PushPermission.notAsked) state = grantOnRequest ? PushPermission.granted : PushPermission.denied;
    return state;
  }

  @override
  Future<String?> token() async => 'fcm-token-1';
  @override
  Stream<String> get tokenRefresh => const Stream.empty();
  @override
  Future<void> subscribe(String topic) async => topics.add(topic);
  @override
  Future<void> unsubscribe(String topic) async => topics.remove(topic);
  @override
  Stream<PushMessage> get foreground => _foreground.stream;
  @override
  Stream<PushMessage> get opened => _opened.stream;
  @override
  Future<PushMessage?> initial() async => startedBy;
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

Finder addButtonFor(String name) => find.descendant(of: find.widgetWithText(OrxProductCard, name), matching: find.text('Add'));

Future<void> enterCode(WidgetTester tester, String code) async {
  await tester.enterText(find.descendant(of: find.byType(OrxOtpInput), matching: find.byType(TextField)), code);
  await tester.pumpAndSettle();
}

/// The website's travel feed, from a saved copy (test/fixtures/travel.json).
/// [fail] answers 503 instead, as when the website can't be reached.
TravelRepository fakeTravel({bool fail = false, List<Uri>? requests}) {
  final body = File('test/fixtures/travel.json').readAsBytesSync();
  return TravelRepository(
    siteUrl: 'https://site.test',
    client: MockClient((req) async {
      requests?.add(req.url);
      if (fail) return http.Response('', 503);
      return http.Response.bytes(body, 200, headers: {'content-type': 'application/json; charset=utf-8'});
    }),
  );
}

/// Places an unpaid order for Rice to Kicukiro and stays on its screen.
Future<void> placeOrder(WidgetTester tester, FakeBackend backend) async {
  backend.basket['p3'] = 1;
  await tester.tap(find.text('Basket').last);
  await tester.pumpAndSettle();
  await tester.tap(find.text('Go to checkout'));
  await tester.pumpAndSettle();
  await tester.tap(find.byWidgetPredicate((w) => w is DropdownButtonFormField));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Kigali: Kicukiro · RWF 2,000').last);
  await tester.pumpAndSettle();
  await tester.enterText(find.descendant(of: find.widgetWithText(OrxTextField, 'Delivery address'), matching: find.byType(TextField)), 'KN 5 Rd, Remera');
  await tester.tap(find.text('Place order'));
  await tester.pumpAndSettle();
}
