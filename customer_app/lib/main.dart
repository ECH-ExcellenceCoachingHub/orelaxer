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
import 'mall/order_screen.dart';
import 'mall/product_screen.dart';
import 'notifications/notifications_controller.dart';
import 'notifications/push_service.dart';
import 'travel/travel_repository.dart';

void main() {
  // Plugins (secure storage) can only be used once Flutter is set up; without this,
  // the saved session and language could not be read at launch.
  WidgetsFlutterBinding.ensureInitialized();
  final api = ApiClient(session: Session(SecureTokenStore()), phoneVerifier: FirebasePhoneVerifier());
  api.restore();
  final language = LanguageController(SecureLanguageStore())..restore();
  final notifications = NotificationsController(api: api, push: FirebasePushService(), store: SecureNotificationPrefsStore());
  runApp(OrelaxerCustomerApp(api: api, basket: BasketController(api), travel: TravelRepository(), language: language, notifications: notifications));
}

/// Smart Market (shopping) and ORELAXER Travel: the customer app. Services come in from main() (or a test).
class OrelaxerCustomerApp extends StatefulWidget {
  OrelaxerCustomerApp({super.key, required this.api, required this.basket, TravelRepository? travel, LanguageController? language, NotificationsController? notifications})
    : travel = travel ?? TravelRepository(),
      language = language ?? LanguageController(MemoryLanguageStore()),
      notifications = notifications ?? NotificationsController(api: api, push: const NoPushService(), store: MemoryNotificationPrefsStore());

  final ApiClient api;
  final BasketController basket;
  final TravelRepository travel;
  final LanguageController language;
  final NotificationsController notifications;

  @override
  State<OrelaxerCustomerApp> createState() => _OrelaxerCustomerAppState();
}

class _OrelaxerCustomerAppState extends State<OrelaxerCustomerApp> with WidgetsBindingObserver {
  final _navigator = GlobalKey<NavigatorState>();
  final _messenger = GlobalKey<ScaffoldMessengerState>();

  ApiClient get api => widget.api;
  BasketController get basket => widget.basket;
  TravelRepository get travel => widget.travel;
  LanguageController get language => widget.language;
  NotificationsController get notifications => widget.notifications;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    notifications
      ..onOpen = _open
      ..onForeground = _showInApp;
    // After the first frame, so the language (and with it the topic) is known.
    WidgetsBinding.instance.addPostFrameCallback((_) => notifications.start());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  /// Back from the phone's settings: notifications may have been turned on there.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) notifications.recheckPermission();
  }

  /// A tapped notification opens the product or the order it is about.
  void _open(PushMessage m) {
    final nav = _navigator.currentState;
    if (nav == null) return;
    if (m.productSlug != null) {
      nav.push(MaterialPageRoute<void>(builder: (_) => ProductScreen(slug: m.productSlug!)));
    } else if (m.orderId != null) {
      nav.push(MaterialPageRoute<void>(builder: (_) => OrderScreen(orderId: m.orderId!)));
    }
  }

  /// Phones don't show a notification while its app is open, so the app does.
  void _showInApp(PushMessage m) {
    final messenger = _messenger.currentState;
    final context = _navigator.currentContext;
    if (messenger == null || context == null || (m.title == null && m.body == null)) return;
    final opens = m.productSlug != null || m.orderId != null;
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text([m.title, m.body].whereType<String>().join('\n')),
          duration: const Duration(seconds: 6),
          action: opens ? SnackBarAction(label: L.of(context).view, onPressed: () => _open(m)) : null,
        ),
      );
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: api,
      basket: basket,
      travel: travel,
      language: language,
      notifications: notifications,
      child: ValueListenableBuilder<Locale?>(
        valueListenable: language,
        builder: (context, locale, _) => MaterialApp(
          title: 'Smart Market',
          navigatorKey: _navigator,
          scaffoldMessengerKey: _messenger,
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
              WidgetsBinding.instance.addPostFrameCallback((_) {
                basket.load();
                // New-product notifications come in the app's language.
                notifications.sync();
                notifications.refreshInbox();
              });
            }
            return child!;
          },
          home: const HomeShell(),
        ),
      ),
    );
  }
}
