import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'app_scope.dart';
import 'l10n/app_localizations.dart';

/// Where the chosen language is kept between launches.
abstract class LanguageStore {
  Future<String?> read();
  Future<void> write(String? code);
}

class SecureLanguageStore implements LanguageStore {
  SecureLanguageStore([FlutterSecureStorage? storage]) : _storage = storage ?? const FlutterSecureStorage();
  final FlutterSecureStorage _storage;
  static const _key = 'orx_language';

  @override
  Future<String?> read() => _storage.read(key: _key);

  @override
  Future<void> write(String? code) => code == null ? _storage.delete(key: _key) : _storage.write(key: _key, value: code);
}

class MemoryLanguageStore implements LanguageStore {
  String? code;
  @override
  Future<String?> read() async => code;
  @override
  Future<void> write(String? c) async => code = c;
}

/// The language the customer chose; null follows the phone.
///
/// Only languages with an approved translation (an app_xx.arb file in
/// lib/l10n) can be chosen. A saved choice that is no longer offered is ignored.
class LanguageController extends ValueNotifier<Locale?> {
  LanguageController(this._store, {List<Locale>? offered}) : offered = offered ?? L.supportedLocales, super(null);

  final LanguageStore _store;
  final List<Locale> offered;

  Future<void> restore() async {
    final code = await _store.read();
    value = offered.where((l) => l.languageCode == code).firstOrNull;
  }

  Future<void> choose(Locale locale) async {
    value = locale;
    await _store.write(locale.languageCode);
  }
}

/// Each language's name in that language.
const languageNames = {'en': 'English', 'rw': 'Ikinyarwanda', 'fr': 'Français'};

/// Language button for app bars. Hidden while only one language is offered.
class LanguageButton extends StatelessWidget {
  const LanguageButton({super.key});

  @override
  Widget build(BuildContext context) {
    final language = AppScope.of(context).language;
    if (language.offered.length < 2) return const SizedBox.shrink();
    final l = L.of(context);
    final current = Localizations.localeOf(context).languageCode;
    return PopupMenuButton<Locale>(
      tooltip: l.language,
      icon: const Icon(Icons.translate),
      onSelected: language.choose,
      itemBuilder: (_) => [
        for (final locale in language.offered)
          CheckedPopupMenuItem(value: locale, checked: locale.languageCode == current, child: Text(languageNames[locale.languageCode] ?? locale.languageCode)),
      ],
    );
  }
}

/// Flutter's own controls (date picker, OK, Cancel…) in English for a
/// language Flutter doesn't translate, such as Kinyarwanda.
class EnglishMaterialFallback extends LocalizationsDelegate<MaterialLocalizations> {
  const EnglishMaterialFallback();
  @override
  bool isSupported(Locale locale) => !GlobalMaterialLocalizations.delegate.isSupported(locale);
  @override
  Future<MaterialLocalizations> load(Locale locale) => GlobalMaterialLocalizations.delegate.load(const Locale('en'));
  @override
  bool shouldReload(EnglishMaterialFallback old) => false;
}

class EnglishCupertinoFallback extends LocalizationsDelegate<CupertinoLocalizations> {
  const EnglishCupertinoFallback();
  @override
  bool isSupported(Locale locale) => !GlobalCupertinoLocalizations.delegate.isSupported(locale);
  @override
  Future<CupertinoLocalizations> load(Locale locale) => GlobalCupertinoLocalizations.delegate.load(const Locale('en'));
  @override
  bool shouldReload(EnglishCupertinoFallback old) => false;
}
