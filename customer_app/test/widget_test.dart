import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/api/api_client.dart';
import 'package:orelaxer_customer/api/session.dart';
import 'package:orelaxer_customer/main.dart';
import 'package:orelaxer_customer/mall/basket_controller.dart';
import 'package:orx_ui/orx_ui.dart';

import 'fake_backend.dart';

/// A phone-width window; [tall] fits a whole checkout without scrolling.
Future<FakeBackend> startApp(WidgetTester tester, {bool signedIn = false, String? name = 'Aline', bool tall = false}) async {
  tester.view.physicalSize = Size(1170, tall ? 7500 : 2532);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);

  final backend = FakeBackend()..userName = name;
  final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: backend.client);
  if (signedIn) {
    await api.requestCode('0788123456');
    await api.verifyCode('+250788123456', backend.lastCode!);
  } else {
    await api.restore();
  }
  await tester.pumpWidget(OrelaxerCustomerApp(api: api, basket: BasketController(api)));
  await tester.pumpAndSettle();
  return backend;
}

Finder addButtonFor(String name) => find.descendant(of: find.widgetWithText(OrxProductCard, name), matching: find.text('Add'));

Future<void> enterCode(WidgetTester tester, String code) async {
  await tester.enterText(find.descendant(of: find.byType(OrxOtpInput), matching: find.byType(TextField)), code);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('app starts on the Mall with the ORELAXER theme', (tester) async {
    await startApp(tester);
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
    expect(find.text('Sign in to the Mall'), findsOneWidget);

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

  testWidgets('search with no results says so (SY-005)', (tester) async {
    await startApp(tester);
    await tester.enterText(find.byType(SearchBar), 'zzz');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await tester.pumpAndSettle();
    expect(find.text('No products match “zzz”'), findsOneWidget);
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

  testWidgets('a session the API ended shows the notice (SY-011)', (tester) async {
    final backend = await startApp(tester, signedIn: true);
    backend.revokeAll();
    await tester.tap(find.text('Orders').last);
    await tester.pumpAndSettle();
    expect(find.text('Your session has ended. Sign in again to continue.'), findsWidgets);
  });
}
