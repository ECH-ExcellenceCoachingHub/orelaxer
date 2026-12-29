import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:orx_ui/orx_ui.dart';

import 'api/api_client.dart';
import 'api/firebase_phone_verifier.dart';
import 'api/session.dart';
import 'app_scope.dart';
import 'home_shell.dart';
import 'l10n/app_localizations.dart';
import 'mall/basket_controller.dart';

void main() {
  final api = ApiClient(session: Session(SecureTokenStore()), phoneVerifier: FirebasePhoneVerifier());
  api.restore();
  runApp(OrelaxerCustomerApp(api: api, basket: BasketController(api)));
}

/// ORELAXER Mall & Travel customer app. Services come in from main() (or a test).
class OrelaxerCustomerApp extends StatelessWidget {
  const OrelaxerCustomerApp({super.key, required this.api, required this.basket});

  final ApiClient api;
  final BasketController basket;

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: api,
      basket: basket,
      child: MaterialApp(
        title: 'ORELAXER',
        debugShowCheckedModeBanner: false,
        theme: orxTheme(),
        // English only until French and Kinyarwanda strings are reviewed and approved.
        localizationsDelegates: const [L.delegate, GlobalMaterialLocalizations.delegate, GlobalWidgetsLocalizations.delegate, GlobalCupertinoLocalizations.delegate],
        supportedLocales: L.supportedLocales,
        home: const HomeShell(),
      ),
    );
  }
}
