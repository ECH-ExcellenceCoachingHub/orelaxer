import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/api/api_client.dart';
import 'package:orelaxer_customer/api/session.dart';
import 'package:orelaxer_customer/main.dart';
import 'package:orelaxer_customer/mall/basket_controller.dart';
import 'package:orx_ui/orx_ui.dart';

import 'fake_backend.dart';

export 'fake_backend.dart';

/// A phone-width window; [tall] fits a whole checkout without scrolling.
Future<FakeBackend> startApp(WidgetTester tester, {bool signedIn = false, String? name = 'Aline', bool tall = false, void Function(FakeBackend backend)? setup}) async {
  tester.view.physicalSize = Size(1170, tall ? 7500 : 2532);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);

  final backend = FakeBackend()..userName = name;
  setup?.call(backend);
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
