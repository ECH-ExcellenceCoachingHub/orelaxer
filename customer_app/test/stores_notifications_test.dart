import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/app_scope.dart';
import 'package:orelaxer_customer/home_shell.dart';
import 'package:orelaxer_customer/notifications/notifications_controller.dart';
import 'package:orelaxer_customer/notifications/push_service.dart';
import 'package:orx_ui/orx_ui.dart';

import 'helpers.dart';

const _store = {'slug': 'kimironko-fresh', 'name': 'Kimironko Fresh', 'logoUrl': null};

/// Rice and Eggs come from Kimironko Fresh; Eggs were just added.
void _withStore(FakeBackend b) {
  b.stores.add({..._store, 'area': 'Kimironko, Gasabo', 'coverUrl': null, 'description': 'Fresh eggs and grains every morning.', 'productCount': 2});
  for (final p in b.products) {
    if (p['id'] == 'p1' || p['id'] == 'p3') p['store'] = _store;
    p['isNew'] = p['id'] == 'p3';
  }
}

NotificationsController _notifications(WidgetTester tester) => AppScope.of(tester.element(find.byType(HomeShell, skipOffstage: false))).notifications;

Map<String, Object?> _announcement(String id, String title, String slug, DateTime at) => {
  'id': id,
  'kind': 'new_product',
  'title': title,
  'body': 'From RWF 4,500 at Kimironko Fresh. Tap to see it.',
  'imageUrl': null,
  'productSlug': slug,
  'orderId': null,
  'createdAt': at.toUtc().toIso8601String(),
};

void main() {
  testWidgets('the shop shows new arrivals and stores; a store page lists its products', (tester) async {
    final backend = await startApp(tester, tall: true, setup: _withStore);

    expect(find.text('New arrivals'), findsOneWidget);
    expect(find.text('Stores'), findsOneWidget);
    // The New badge on Eggs, in the strip and in the grid.
    expect(find.widgetWithText(OrxTag, 'NEW'), findsNWidgets(2));

    await tester.tap(find.text('Kimironko Fresh'));
    await tester.pumpAndSettle();
    expect(backend.requests, contains('GET /v1/stores/kimironko-fresh'));
    expect(find.text('Kimironko, Gasabo'), findsOneWidget);
    expect(find.text('Fresh eggs and grains every morning.'), findsOneWidget);
    expect(find.widgetWithText(OrxProductCard, 'Rice'), findsOneWidget);
    expect(find.widgetWithText(OrxProductCard, 'Eggs'), findsOneWidget);
    expect(find.widgetWithText(OrxProductCard, 'Cooking oil'), findsNothing);
  });

  testWidgets('no stores and nothing new: the shop looks as before', (tester) async {
    await startApp(tester, tall: true);
    expect(find.text('New arrivals'), findsNothing);
    expect(find.text('Stores'), findsNothing);
    expect(find.widgetWithText(OrxTag, 'NEW'), findsNothing);
  });

  testWidgets('a product page says who sells it and swipes through its photos and video', (tester) async {
    await startApp(
      tester,
      tall: true,
      setup: (b) {
        _withStore(b);
        b.products.firstWhere((p) => p['id'] == 'p3')['imageUrl'] = 'https://cdn.test/products/p3/main.jpg';
        b.media['eggs'] = [
          {'id': 'm1', 'kind': 'image', 'url': 'https://cdn.test/products/p3/gallery/1.jpg', 'durationSec': null, 'bytes': 200000},
          {'id': 'm2', 'kind': 'video', 'url': 'https://cdn.test/products/p3/videos/1.mp4', 'durationSec': 75, 'bytes': 13002342},
        ];
      },
    );
    await tester.tap(find.text('Eggs').last);
    await tester.pumpAndSettle();

    expect(find.text('Sold by Kimironko Fresh'), findsOneWidget);
    expect(find.bySemanticsLabel('Eggs. Photo 1 of 3'), findsOneWidget);

    await tester.fling(find.byType(PageView), const Offset(-600, 0), 2000);
    await tester.pumpAndSettle();
    await tester.fling(find.byType(PageView), const Offset(-600, 0), 2000);
    await tester.pumpAndSettle();
    // The video says how long it is and what it costs in data, and doesn't play by itself.
    expect(find.text('1:15 · 12.4 MB'), findsOneWidget);

    await tester.tap(find.text('1:15 · 12.4 MB'));
    await tester.pumpAndSettle();
    expect(find.text('Photo 3 of 3'), findsOneWidget);
    expect(find.text('Uses about 12.4 MB of mobile data.'), findsOneWidget);
    await tester.tap(find.byType(CloseButton));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Sold by Kimironko Fresh'));
    await tester.pumpAndSettle();
    expect(find.text('Fresh eggs and grains every morning.'), findsOneWidget);
  });

  testWidgets('the bell counts unread notifications; opening one shows the product', (tester) async {
    final now = DateTime.now();
    await startApp(
      tester,
      tall: true,
      setup: (b) {
        _withStore(b);
        b.announcements.addAll([
          _announcement('n2', 'New at Smart Market: Eggs', 'eggs', now),
          _announcement('n1', 'New at Smart Market: Rice', 'rice-5kg', now.subtract(const Duration(days: 2))),
        ]);
      },
      notificationPrefs: MemoryNotificationPrefsStore(NotificationPrefs(seenUntil: now.subtract(const Duration(days: 1)))),
    );
    expect(find.byTooltip('Notifications, 1 new'), findsOneWidget);

    await tester.tap(find.byTooltip('Notifications, 1 new'));
    await tester.pumpAndSettle();
    expect(find.text('New at Smart Market: Eggs'), findsOneWidget);
    expect(find.text('New at Smart Market: Rice'), findsOneWidget);
    expect(find.textContaining('Sign in to see news about your orders'), findsNothing);

    await tester.tap(find.text('New at Smart Market: Eggs'));
    await tester.pumpAndSettle();
    expect(find.text('Sold by Kimironko Fresh'), findsOneWidget);

    await tester.pageBack();
    await tester.pumpAndSettle();
    await tester.pageBack();
    await tester.pumpAndSettle();
    expect(find.byTooltip('Notifications'), findsOneWidget);
  });

  testWidgets('with notifications allowed, the phone registers and follows the language and the account', (tester) async {
    final push = FakePushService();
    final backend = await startApp(tester, push: push);

    expect(backend.devices.single, {'token': 'fcm-token-1', 'platform': 'android', 'language': 'en', 'orderUpdates': true, 'signedIn': false});
    expect(push.topics, {'new-products-en'});

    final n = _notifications(tester);
    await n.setNewProducts(false);
    expect(push.topics, isEmpty);
    await n.setOrderUpdates(false);
    expect(backend.devices.last['orderUpdates'], false);

    // Signing in links the phone to the account, for order updates.
    final api = n.api;
    await api.requestCode('0788123456');
    await api.verifyCode('+250788123456', backend.lastCode!);
    await tester.pumpAndSettle();
    expect(backend.devices.last['signedIn'], true);
  });

  testWidgets('tapping a notification opens what it is about', (tester) async {
    final push = FakePushService();
    await startApp(tester, push: push, setup: _withStore);

    push.tap(const PushMessage(title: 'New at Smart Market: Eggs', data: {'type': 'product', 'slug': 'eggs'}));
    await tester.pumpAndSettle();
    expect(find.text('Sold by Kimironko Fresh'), findsOneWidget);
  });

  testWidgets('one arriving while the app is open shows in the app, with View', (tester) async {
    final push = FakePushService();
    await startApp(tester, push: push, setup: _withStore);

    push.deliver(const PushMessage(title: 'New at Smart Market: Eggs', body: 'Tap to see it.', data: {'type': 'product', 'slug': 'eggs'}));
    await tester.pumpAndSettle();
    expect(find.text('New at Smart Market: Eggs\nTap to see it.'), findsOneWidget);
    await tester.tap(find.text('View'));
    await tester.pumpAndSettle();
    expect(find.text('Sold by Kimironko Fresh'), findsOneWidget);
  });

  testWidgets('after the first payment, the app offers order updates once', (tester) async {
    final push = FakePushService(state: PushPermission.notAsked);
    final backend = await startApp(tester, signedIn: true, tall: true, push: push);
    expect(backend.devices, isEmpty); // nothing registers before permission

    await placeOrder(tester, backend);
    await tester.enterText(find.descendant(of: find.widgetWithText(OrxTextField, 'Mobile money number'), matching: find.byType(TextField)), '0788 123 456');
    await tester.tap(find.textContaining('Pay RWF'));
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 6));
    await tester.pumpAndSettle();

    expect(find.text('Know when your order is on its way?'), findsOneWidget);
    await tester.tap(find.text('Turn on'));
    await tester.pumpAndSettle();
    expect(push.requests, 1);
    expect(backend.devices.last, containsPair('signedIn', true));
    expect(_notifications(tester).shouldAsk, isFalse);
  });
}
