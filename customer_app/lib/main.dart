import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:orx_ui/orx_ui.dart';

import 'api/api_client.dart';
import 'api/firebase_phone_verifier.dart';
import 'api/session.dart';
import 'app_scope.dart';
import 'dates.dart';
import 'home_shell.dart';
import 'language.dart';
import 'l10n/app_localizations.dart';
import 'mall/basket_controller.dart';
import 'travel/travel_repository.dart';

void main() {
  // Plugins (secure storage) can only be used once Flutter is set up; without this,
  // the saved session and language could not be read at launch.
  WidgetsFlutterBinding.ensureInitialized();
  final api = ApiClient(session: Session(SecureTokenStore()), phoneVerifier: FirebasePhoneVerifier());
  api.restore();
  final language = LanguageController(SecureLanguageStore())..restore();
  runApp(OrelaxerCustomerApp(api: api, basket: BasketController(api), travel: TravelRepository(), language: language));
}

/// Smart Market (shopping) and ORELAXER Travel: the customer app. Services come in from main() (or a test).
class OrelaxerCustomerApp extends StatelessWidget {
  OrelaxerCustomerApp({super.key, required this.api, required this.basket, TravelRepository? travel, LanguageController? language})
    : travel = travel ?? TravelRepository(),
      language = language ?? LanguageController(MemoryLanguageStore());

  final ApiClient api;
  final BasketController basket;
  final TravelRepository travel;
  final LanguageController language;

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: api,
      basket: basket,
      travel: travel,
      language: language,
      child: ValueListenableBuilder<Locale?>(
        valueListenable: language,
        builder: (context, locale, _) => MaterialApp(
          title: 'Smart Market',
          debugShowCheckedModeBanner: false,
          theme: orxTheme(),
          // English and each language with an approved app_xx.arb (made by
          // tool/arb_from_xlsx.py). Flutter's own controls have no Kinyarwanda,
          // so they fall back to English.
          localizationsDelegates: const [
            L.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
            EnglishMaterialFallback(),
            EnglishCupertinoFallback(),
          ],
          supportedLocales: L.supportedLocales,
          locale: locale,
          builder: (context, child) {
            AppDates.use(L.of(context));
            // Product and category names come from the API in the chosen language.
            // On a change the basket reloads; HomeShell rebuilds the shop lists.
            final code = Localizations.localeOf(context).languageCode;
            if (api.language != code) {
              api.language = code;
              WidgetsBinding.instance.addPostFrameCallback((_) => basket.load());
            }
            return child!;
          },
          home: const HomeShell(),
        ),
      ),
    );
  }
}
