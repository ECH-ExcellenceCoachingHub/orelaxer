import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orx_ui/orx_ui.dart';

import 'helpers.dart';

void main() {
  testWidgets('app starts on Smart Market with the ORELAXER theme', (tester) async {
    await startApp(tester, tall: true);
    final app = tester.widget<MaterialApp>(find.byType(MaterialApp));
    expect(app.theme!.colorScheme.primary, OrxColors.kivuBlue);
    expect(find.text('Groceries delivered in Kigali'), findsOneWidget);
    expect(find.text('Rice'), findsOneWidget);
    expect(find.text('OUT OF STOCK'), findsOneWidget); // fresh milk (SY-006)
  });

  testWidgets('adding while signed out asks to sign in, then adds (first sign-in asks a name)', (tester) async {
    final backend = await startApp(tester, name: null);

    await tester.tap(addButtonFor('Rice'));
    await tester.pumpAndSettle();
    expect(find.text('Sign in to Smart Market'), findsOneWidget);

    await tester.enterText(find.byType(TextField), '0788 123 456');
    await tester.tap(find.text('Send code'));
    await tester.pumpAndSettle();
    expect(find.text('We sent a code to 0788 123 456.'), findsOneWidget);

    await enterCode(tester, '000000');
    expect(find.textContaining('That code is not right'), findsOneWidget);

    await enterCode(tester, backend.lastCode!);
    expect(find.text('What should we call you?'), findsOneWidget);
    await tester.enterText(find.byType(TextField), 'Aline Uwase');
    await tester.tap(find.text('Save and continue'));
    await tester.pumpAndSettle();

    expect(backend.userName, 'Aline Uwase');
    expect(backend.basket, {'p1': 1});
    expect(find.byType(OrxQuantityStepper), findsOneWidget);
    expect(find.descendant(of: find.byType(NavigationBar), matching: find.text('1')), findsOneWidget); // badge
  });

  testWidgets('signs in with Firebase when the API says so', (tester) async {
    final firebase = FakePhoneVerifier();
    final backend = await startApp(tester, phoneVerifier: firebase, setup: (b) => b.signIn = 'firebase');
    await tester.tap(addButtonFor('Rice'));
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField), '0768 123 456');
    await tester.tap(find.text('Send code'));
    await tester.pumpAndSettle();
    expect(find.text('Enter a Rwandan mobile number, for example 078 812 3456.'), findsOneWidget);
    expect(firebase.sentTo, isEmpty);

    await tester.enterText(find.byType(TextField), '0788 123 456');
    await tester.tap(find.text('Send code'));
    await tester.pumpAndSettle();
    expect(firebase.sentTo, ['+250788123456']);
    expect(find.text('We sent a code to 0788 123 456.'), findsOneWidget);

    await enterCode(tester, '000000');
    expect(find.text('That code is wrong. Check the SMS and try again.'), findsOneWidget);
    await enterCode(tester, '654321');
    expect(backend.basket, {'p1': 1});
    expect(backend.requests.where((r) => r.contains('/otp/')), isEmpty);
  });

  testWidgets('search with no results says so (SY-005)', (tester) async {
    await startApp(tester);
    await tester.enterText(find.byType(SearchBar), 'zzz');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(find.text('No products match “zzz”'), findsOneWidget);
  });

  testWidgets('search suggests products letter by letter and opens one', (tester) async {
    await startApp(tester);
    await tester.tap(find.byType(SearchBar).first);
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).last, 'oi');
    await tester.pumpAndSettle();
    expect(find.widgetWithText(ListTile, 'Cooking oil'), findsOneWidget);
    expect(find.widgetWithText(ListTile, 'Rice'), findsNothing);

    await tester.tap(find.widgetWithText(ListTile, 'Cooking oil'));
    await tester.pumpAndSettle();
    expect(find.text('3 L'), findsWidgets);
    expect(find.byIcon(Icons.local_shipping_outlined), findsOneWidget);
  });

  testWidgets('a product with sizes: the card offers a choice, the page switches size and adds that size', (tester) async {
    final backend = await startApp(tester, tall: true, signedIn: true);
    // One card for Cooking oil, listing its sizes from the cheapest price.
    expect(find.text('1 L · 3 L · 5 L'), findsOneWidget);
    expect(find.text('Choose size'), findsOneWidget);

    await tester.tap(find.text('Choose size'));
    await tester.pumpAndSettle();
    expect(find.widgetWithText(ChoiceChip, '1 L'), findsOneWidget);
    expect(find.text('RWF 8,000'), findsWidgets);

    await tester.tap(find.widgetWithText(ChoiceChip, '5 L'));
    await tester.pumpAndSettle();
    expect(find.text('RWF 12,500'), findsWidgets);
    expect(find.text('RWF 8,000'), findsNothing);

    await tester.tap(find.text('Add to basket'));
    await tester.pumpAndSettle();
    expect(backend.basket, {'p6': 1});
    expect(find.byType(OrxQuantityStepper), findsOneWidget);
  });

  testWidgets('basket → checkout → decline → pay → paid', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true);
    await tester.tap(addButtonFor('Rice'));
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('Increase quantity of Rice'));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Basket').last);
    await tester.pumpAndSettle();
    expect(find.text('RWF 15,000'), findsWidgets);
    await tester.tap(find.text('Go to checkout'));
    await tester.pumpAndSettle();

    // Validation first.
    await tester.tap(find.text('Place order'));
    await tester.pumpAndSettle();
    expect(find.text('Choose your delivery zone.'), findsOneWidget);

    await tester.tap(find.byWidgetPredicate((w) => w is DropdownButtonFormField));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Kigali: Gasabo · RWF 1,500').last);
    await tester.pumpAndSettle();
    await tester.enterText(find.descendant(of: find.widgetWithText(OrxTextField, 'Delivery address'), matching: find.byType(TextField)), 'KG 11 Ave, house 24');
    await tester.pumpAndSettle();
    expect(find.text('RWF 16,500'), findsOneWidget);
    await tester.tap(find.text('Place order'));
    await tester.pumpAndSettle();

    // SH-024: confirmation and payment on the order screen.
    expect(find.text('ORX-000001'), findsOneWidget);
    expect(find.text('Order placed'), findsOneWidget);
    expect(backend.basket, isEmpty);

    Finder payerField() => find.descendant(of: find.widgetWithText(OrxTextField, 'Mobile money number'), matching: find.byType(TextField));
    await tester.enterText(payerField(), '0788 123 450'); // ends in 0: declined
    await tester.tap(find.text('Pay RWF 16,500'));
    await tester.pumpAndSettle();
    expect(find.text('Check your phone'), findsOneWidget);

    await tester.tap(find.text("I've approved, check now"));
    await tester.pumpAndSettle();
    expect(find.text('Payment unsuccessful'), findsOneWidget);
    expect(find.text('The payment was not approved.'), findsOneWidget);

    await tester.enterText(payerField(), '0788 123 456');
    await tester.tap(find.text('Try again · RWF 16,500'));
    await tester.pumpAndSettle();
    // Polling settles it without a tap.
    await tester.pump(const Duration(seconds: 6));
    await tester.pumpAndSettle();
    expect(find.text('Payment received'), findsOneWidget);
    expect(find.text('Cancel order'), findsNothing);
  });

  testWidgets('an unpaid order can be cancelled', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true);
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

    await tester.tap(find.text('Cancel order'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, 'Cancel order'));
    await tester.pumpAndSettle();
    expect(find.text('This order was cancelled.'), findsOneWidget);
    expect(backend.orders.first['status'], 'cancelled');
  });

  testWidgets('a paid order shows its delivery and keeps it fresh (WEB-008)', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true);
    await placeOrder(tester, backend);
    expect(find.text('Your delivery code'), findsNothing);

    final id = backend.orders.first['id'] as String;
    backend.orders.first['paymentStatus'] = 'paid';
    backend.tracking[id] = tracking(id, 'out_for_delivery', done: 4, code: '4821', trip: {'state': 'on_the_way', 'stopsBefore': 2, 'position': null, 'lastSeenAt': null});
    await pullToRefresh(tester);
    expect(find.text('Your delivery code'), findsOneWidget);
    expect(find.text('4821'), findsOneWidget);
    expect(find.text('Jean'), findsOneWidget);
    expect(find.text('Call 0788 000 111'), findsOneWidget);
    expect(find.text('2 stops before yours.'), findsOneWidget);
    expect(find.text('On the way'), findsOneWidget);

    backend.tracking[id] = tracking(id, 'out_for_delivery', done: 4, code: '4821', trip: {
      'state': 'next',
      'stopsBefore': 0,
      'position': {'lat': -1.95, 'lng': 30.06, 'recordedAt': '2026-12-22T10:05:00.000Z'},
      'lastSeenAt': '2026-12-22T10:05:00.000Z',
    });
    await tester.pump(const Duration(seconds: 31));
    await tester.pumpAndSettle();
    expect(find.text("You're the next stop. Please be ready."), findsOneWidget);
    expect(find.text('See where the driver is'), findsOneWidget);
    expect(find.text('Location from 12:05'), findsOneWidget);

    backend.tracking[id] = {...tracking(id, 'failed_attempt', done: 4), 'failReason': 'customer_absent'};
    await tester.pump(const Duration(seconds: 31));
    await tester.pumpAndSettle();
    expect(find.text("We couldn't deliver your order"), findsOneWidget);
    expect(find.text("Reason: nobody was there. We'll call you to arrange another delivery."), findsOneWidget);
    expect(find.text('Your delivery code'), findsNothing);

    // Nothing is moving any more, so the screen stops asking.
    final asked = backend.requests.where((r) => r.endsWith('/tracking')).length;
    await tester.pump(const Duration(seconds: 61));
    expect(backend.requests.where((r) => r.endsWith('/tracking')).length, asked);
  });

  testWidgets('a driver who has not set off yet', (tester) async {
    final backend = await startApp(tester, signedIn: true, tall: true);
    await placeOrder(tester, backend);
    final id = backend.orders.first['id'] as String;
    backend.orders.first['paymentStatus'] = 'paid';
    backend.tracking[id] = tracking(id, 'assigned', done: 4, code: '1234', name: null, trip: {'state': 'not_started', 'stopsBefore': 3, 'position': null, 'lastSeenAt': null});
    await pullToRefresh(tester);
    expect(find.text('Your driver will set off soon.'), findsOneWidget);
    expect(find.text('Your driver'), findsNWidgets(2));
  });

  testWidgets('orders list and removing from the basket with undo', (tester) async {
    final backend = await startApp(tester, signedIn: true);
    backend.basket['p2'] = 2;
    await tester.tap(find.text('Basket').last);
    await tester.pumpAndSettle();
    expect(find.text('Cooking oil'), findsOneWidget);

    await tester.tap(find.byTooltip('Remove Cooking oil'));
    await tester.pumpAndSettle();
    expect(find.text('Your basket is empty'), findsOneWidget);
    await tester.tap(find.text('Undo'));
    await tester.pumpAndSettle();
    expect(backend.basket, {'p2': 2});
    expect(find.text('Cooking oil'), findsOneWidget);

    await tester.tap(find.text('Orders').last);
    await tester.pumpAndSettle();
    expect(find.text('No orders yet'), findsOneWidget);
    await tester.tap(find.text('Sign out'));
    await tester.pumpAndSettle();
    expect(find.text('Sign in').last, findsOneWidget);
  });

  testWidgets('an account can be deleted from the Orders tab, after confirming', (tester) async {
    final backend = await startApp(tester, signedIn: true);
    await tester.tap(find.text('Orders').last);
    await tester.pumpAndSettle();

    await tester.tap(find.byTooltip('Account'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Delete account'));
    await tester.pumpAndSettle();
    expect(find.text('Delete your account?'), findsOneWidget);
    await tester.tap(find.text('Keep my account'));
    await tester.pumpAndSettle();
    expect(backend.accountDeleted, isFalse);

    await tester.tap(find.byTooltip('Account'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Delete account'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, 'Delete account'));
    await tester.pumpAndSettle();
    expect(backend.accountDeleted, isTrue);
    expect(find.text('Your account has been deleted.'), findsOneWidget);
    expect(find.text('Sign out'), findsNothing);
  });

  testWidgets('a session the API ended shows the notice (SY-011)', (tester) async {
    final backend = await startApp(tester, signedIn: true);
    backend.revokeAll();
    await tester.tap(find.text('Orders').last);
    await tester.pumpAndSettle();
    expect(find.text('Your session has ended. Sign in again to continue.'), findsWidgets);
  });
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

/// What pulling the order screen down does.
Future<void> pullToRefresh(WidgetTester tester) async {
  tester.state<RefreshIndicatorState>(find.byType(RefreshIndicator).last).show();
  await tester.pumpAndSettle();
}

/// A tracking answer with the first [done] timeline steps done.
Map<String, Object?> tracking(String id, String status, {int done = 0, String? code, String? name = 'Jean', Map<String, Object?>? trip}) => {
      'orderId': id,
      'deliveryStatus': status,
      'timeline': [
        for (final (i, key) in ['received', 'paid', 'preparing', 'ready', 'out_for_delivery', 'delivered'].indexed)
          {'key': key, 'done': i < done, 'at': i < done ? '2026-12-22T0${i + 6}:00:00.000Z' : null},
      ],
      'deliveryCode': code,
      'driver': status == 'out_for_delivery' || status == 'assigned' ? {'name': name, 'phone': '+250788000111'} : null,
      'trip': trip,
      'failReason': null,
    };
