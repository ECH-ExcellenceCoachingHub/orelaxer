import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:orx_ui/orx_ui.dart';

import 'api/api_client.dart';
import 'api/firebase_phone_verifier.dart';
import 'api/session.dart';
import 'app_scope.dart';
import 'gps/location_source.dart';
import 'gps/tracker.dart';
import 'home.dart';
import 'l10n/app_localizations.dart';

void main() {
  // Plugins (secure storage) can only be used once Flutter is set up; without this,
  // the saved session could not be read at launch.
  WidgetsFlutterBinding.ensureInitialized();
  final api = ApiClient(session: Session(SecureTokenStore()), phoneVerifier: FirebasePhoneVerifier());
  api.restore();
  runApp(OrelaxerDriverApp(api: api, tracker: LocationTracker(api: api, source: const DeviceLocationSource())));
}

/// ORELAXER delivery driver app: today's trips, proof of delivery and live GPS.
class OrelaxerDriverApp extends StatelessWidget {
  const OrelaxerDriverApp({super.key, required this.api, required this.tracker});

  final ApiClient api;
  final LocationTracker tracker;

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: api,
      tracker: tracker,
      child: MaterialApp(
        title: 'Smart Market Driver',
        debugShowCheckedModeBanner: false,
        theme: orxTheme(),
        // English only until French and Kinyarwanda strings are reviewed and approved.
        localizationsDelegates: const [L.delegate, GlobalMaterialLocalizations.delegate, GlobalWidgetsLocalizations.delegate, GlobalCupertinoLocalizations.delegate],
        supportedLocales: L.supportedLocales,
        home: const DriverHome(),
      ),
    );
  }
}
