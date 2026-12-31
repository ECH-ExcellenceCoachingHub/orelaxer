import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/weekly/schedule.dart';
import 'package:orx_ui/orx_ui.dart';

import 'helpers.dart';

Future<void> openWeeklyTab(WidgetTester tester) async {
  await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('Weekly')));
  await tester.pumpAndSettle();
}

Future<void> tapText(WidgetTester tester, String text) async {
  await tester.ensureVisible(find.text(text).last);
  await tester.tap(find.text(text).last);
  await tester.pumpAndSettle();
}

void main() {
  // Tuesday 22 December 2026, 11:00 in Kigali.
  setUp(() => weeklyClock = () => DateTime.utc(2026, 12, 22, 9));
  tearDown(() => weeklyClock = DateTime.now);

  group('schedule', () {
    test('first delivery is the next chosen weekday whose deadline is ahead', () {
      // Friday 25 Dec: the deadline is Tue 22 Dec 22:00 UTC (Wed 00:00 Kigali), still ahead.
      final fri = previewFirstDelivery(DateTime.utc(2026, 12, 22, 9), 5, 48);
      expect(fri.date, '2026-12-25');
      expect(fri.cutoffAt, DateTime.utc(2026, 12, 22, 22));
      // Thursday 24 Dec: its deadline has passed, so the week after.
      expect(previewFirstDelivery(DateTime.utc(2026, 12, 22, 9), 4, 48).date, '2026-12-31');
      // Kigali is already Wednesday at 22:30 UTC on Tuesday.
      expect(kigaliToday(DateTime.utc(2026, 12, 22, 22, 30)), DateTime.utc(2026, 12, 23));
    });

    test('names days the way people say them', () {
      expect(weekdayName(1), 'Monday');
      expect(weekdayName(7), 'Sunday');
      expect(formatDay('2027-01-01'), 'Friday 1 January');
    });
  });

  testWidgets('signed out: how it works, and starting asks to sign in', (tester) async {
    await startApp(tester, tall: true);
    await openWeeklyTab(tester);
    expect(find.text('How it works'), findsOneWidget);
    expect(find.text('The edit deadline is 48 hours before your delivery day starts.'), findsOneWidget);
    expect(find.text('Sign in to plan a weekly basket and manage your deliveries.'), findsOneWidget);

    await tapText(tester, 'Start a weekly basket');
    expect(find.text('Sign in to Smart Market'), findsOneWidget);
  });

  testWidgets('admin can turn new weekly baskets off', (tester) async {
    await startApp(tester, signedIn: true, tall: true, setup: (b) => b.settings['weeklyBasketsEnabled'] = false);
    await openWeeklyTab(tester);
    expect(find.text("New weekly baskets aren't available right now. Existing baskets keep running."), findsOneWidget);
    expect(find.text('Start a weekly basket'), findsNothing);
  });

  testWidgets('start a weekly basket from the Mall basket', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true, setup: (b) => b.basket['p1'] = 2);
    await openWeeklyTab(tester);
    expect(find.text("You don't have a weekly basket yet."), findsOneWidget);
    await tapText(tester, 'Start a weekly basket');

    expect(find.text('New weekly basket'), findsOneWidget);
    expect(find.text('Rice'), findsOneWidget); // from the Mall basket
    expect(find.text('Choose your zone first.'), findsOneWidget);

    // Validation.
    await tapText(tester, 'Start weekly basket');
    expect(find.text('Choose your delivery zone.'), findsOneWidget);

    // A zone without delivery days says so.
    await tester.tap(find.byWidgetPredicate((w) => w is DropdownButtonFormField));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Kigali: Kicukiro · RWF 2,000').last);
    await tester.pumpAndSettle();
    expect(find.text("We don't run weekly deliveries to this zone yet."), findsOneWidget);

    // Only the zone's days are offered.
    await tester.tap(find.byWidgetPredicate((w) => w is DropdownButtonFormField));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Kigali: Gasabo · RWF 1,500').last);
    await tester.pumpAndSettle();
    expect(find.widgetWithText(ChoiceChip, 'Tuesday'), findsOneWidget);
    expect(find.widgetWithText(ChoiceChip, 'Friday'), findsOneWidget);
    expect(find.widgetWithText(ChoiceChip, 'Monday'), findsNothing);
    await tester.tap(find.widgetWithText(ChoiceChip, 'Friday'));
    await tester.tap(find.widgetWithText(ChoiceChip, 'Every 2 weeks'));
    await tester.pumpAndSettle();
    expect(find.text('Friday 25 December'), findsOneWidget); // first delivery preview

    await tester.enterText(find.descendant(of: find.widgetWithText(OrxTextField, 'Delivery address'), matching: find.byType(TextField)), 'KG 11 Ave, house 24');

    // Add eggs from the picker.
    await tapText(tester, 'Add items');
    await tester.tap(find.descendant(of: find.widgetWithText(ListTile, 'Eggs'), matching: find.text('Add')));
    await tester.pumpAndSettle();
    expect(find.text('Eggs'), findsOneWidget);
    // 2 × 7,500 + 4,500 + 1,500 delivery.
    expect(find.text('RWF 21,000'), findsOneWidget);

    await tapText(tester, 'Start weekly basket');
    expect(find.text("Your weekly basket is set up. We'll text you before each deadline."), findsOneWidget);
    expect(find.text('Every 2 weeks on Friday'), findsOneWidget);
    final saved = backend.recurring.single;
    expect(saved['_items'], {'p1': 2, 'p3': 1});
    expect(saved['deliveryDay'], 5);
    expect(saved['frequency'], 'fortnightly');
  });

  testWidgets('change one delivery, skip it, pause, resume and cancel', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true, setup: (b) => b.addRecurring(name: 'Family weekly', day: 5, items: {'p1': 1}));
    await openWeeklyTab(tester);
    expect(find.text('Next delivery Friday 1 January'), findsOneWidget);
    await tester.tap(find.text('Family weekly'));
    await tester.pumpAndSettle();
    expect(find.text('Weekly on Friday'), findsOneWidget);

    // Change this delivery only.
    await tapText(tester, 'Change this delivery');
    expect(find.text('Delivery Friday 1 January'), findsOneWidget);
    await tester.tap(find.byTooltip('Increase quantity of Rice'));
    await tester.pumpAndSettle();
    await tapText(tester, 'Save this delivery');
    expect(find.text('CHANGED FOR THIS DELIVERY ONLY'), findsOneWidget);
    expect(((backend.recurring.single['next'] as Map)['items'] as List).single['quantity'], 2);
    expect(backend.recurring.single['_items'], {'p1': 1}); // the basket itself is unchanged

    // Skip, with a confirm step.
    await tapText(tester, 'Skip this delivery');
    expect(find.text('Skip the delivery on Friday 1 January? Your next one will be planned automatically.'), findsOneWidget);
    await tester.tap(find.widgetWithText(FilledButton, 'Skip it'));
    await tester.pumpAndSettle();
    expect(find.text('Friday 8 January'), findsOneWidget);
    expect(find.text('You skipped it.'), findsOneWidget);

    // Pause until a date, then resume.
    await tapText(tester, 'Pause');
    await tester.tap(find.text('OK'));
    await tester.pumpAndSettle();
    expect(backend.recurring.single['pausedUntil'], '2027-01-05'); // two weeks on, by default
    expect(find.text('Paused until Tuesday 5 January'), findsOneWidget);
    await tapText(tester, 'Resume now');
    expect(backend.recurring.single['status'], 'active');

    // Cancel with a reason.
    await tapText(tester, 'Cancel weekly basket');
    await tester.enterText(find.descendant(of: find.byType(AlertDialog), matching: find.byType(TextField)), 'Moving house');
    await tester.tap(find.widgetWithText(FilledButton, 'Cancel basket'));
    await tester.pumpAndSettle();
    expect(find.text('This weekly basket was cancelled.'), findsOneWidget);
    expect(find.text('Change basket'), findsNothing);
    expect(backend.recurring.single['status'], 'cancelled');
  });

  testWidgets('change the basket itself', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true, setup: (b) => b.addRecurring(name: 'Family weekly', day: 5, items: {'p1': 1}));
    await openWeeklyTab(tester);
    await tester.tap(find.text('Family weekly'));
    await tester.pumpAndSettle();

    await tapText(tester, 'Change basket');
    expect(find.text('Change Family weekly'), findsOneWidget);
    await tester.tap(find.widgetWithText(ChoiceChip, 'Tuesday'));
    await tester.tap(find.byTooltip('Remove Rice'));
    await tester.pumpAndSettle();
    await tapText(tester, 'Save changes');
    expect(find.text('Add at least one item.'), findsOneWidget);

    await tapText(tester, 'Add items');
    // Each size of Cooking oil is its own row; take the 3 L.
    await tester.tap(find.descendant(of: find.ancestor(of: find.text('3 L · RWF 8,000'), matching: find.byType(ListTile)), matching: find.text('Add')));
    await tester.pumpAndSettle();
    await tapText(tester, 'Save changes');
    expect(find.text('Changes saved.'), findsOneWidget);
    expect(find.text('Weekly on Tuesday'), findsOneWidget);
    expect(backend.recurring.single['_items'], {'p2': 1});
  });

  testWidgets('a past delivery with an unpaid order offers Pay now', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true, setup: (b) {
      b.orders.add({
        'id': 'o1',
        'number': 'ORX-000009',
        'status': 'placed',
        'paymentStatus': 'unpaid',
        'deliveryStatus': 'scheduled',
        'subtotalRwf': 7500,
        'deliveryFeeRwf': 1500,
        'totalRwf': 9000,
        'zoneName': 'Kigali: Gasabo',
        'address': 'KG 11 Ave, house 24',
        'contactPhone': '+250788123456',
        'note': null,
        'deliveryDate': '2026-12-25',
        'createdAt': '2026-12-23T22:00:00.000Z',
        'lines': [
          {'productId': 'p1', 'productName': 'Rice', 'unit': '5 kg', 'unitPriceRwf': 7500, 'quantity': 1, 'lineTotalRwf': 7500},
        ],
        'payments': <Map<String, Object?>>[],
      });
      final past = b.recurringDelivery('old1', '2026-12-25', {'p1': 1}, 1500, status: 'ordered', editable: false, order: {
        'id': 'o1',
        'number': 'ORX-000009',
        'status': 'placed',
        'paymentStatus': 'unpaid',
        'deliveryStatus': 'scheduled',
        'totalRwf': 9000,
      });
      b.addRecurring(name: 'Family weekly', day: 5, items: {'p1': 1}, past: [past]);
    });
    expect(backend.orders, hasLength(1));
    await openWeeklyTab(tester);
    await tester.tap(find.text('Family weekly'));
    await tester.pumpAndSettle();

    expect(find.text('Friday 25 December'), findsOneWidget);
    expect(find.text('View order ORX-000009'), findsOneWidget);
    await tapText(tester, 'Pay now');
    expect(find.text('ORX-000009'), findsOneWidget);
    expect(find.textContaining('Delivery Friday 25 December'), findsOneWidget);
    expect(find.text('Pay RWF 9,000'), findsOneWidget);
  });
}
