import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/language.dart';

import 'helpers.dart';

void main() {
  test('a saved language is used only while it is offered', () async {
    final store = MemoryLanguageStore()..code = 'rw';
    final offered = LanguageController(store, offered: const [Locale('en'), Locale('rw')]);
    await offered.restore();
    expect(offered.value, const Locale('rw'));

    final englishOnly = LanguageController(store, offered: const [Locale('en')]);
    await englishOnly.restore();
    expect(englishOnly.value, isNull);

    await offered.choose(const Locale('en'));
    expect(store.code, 'en');
  });

  testWidgets('no language button while English is the only approved language', (tester) async {
    await startApp(tester, language: LanguageController(MemoryLanguageStore(), offered: const [Locale('en')]));
    expect(find.byTooltip('Language'), findsNothing);
  });

  testWidgets('switches the app to Kinyarwanda, with Flutter controls in English', (tester) async {
    await startApp(tester, tall: true);
    expect(find.text('Shop'), findsOneWidget);
    await tester.tap(find.byTooltip('Language').first);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Ikinyarwanda'));
    await tester.pumpAndSettle();

    expect(find.text('Iduka'), findsOneWidget);
    expect(find.text('Shop'), findsNothing);
    await tester.tap(find.text('Gutembera'));
    await tester.pumpAndSettle();
    expect(find.text('U Rwanda, mu rugendo ruteguye neza.'), findsOneWidget);

    await tester.tap(find.text('Tegura urugendo rwawe').first);
    await tester.pumpAndSettle();
    expect(find.textContaining('INTAMBWE YA 1 KURI 9'), findsOneWidget);

    // A form message from the website's checks, in Kinyarwanda.
    await tester.tap(find.text('Komeza'));
    await tester.pumpAndSettle();
    expect(find.text('Hitamo nibura ikintu kimwe ukunda.'), findsOneWidget);
  });

  testWidgets('the language button lists the approved languages and saves the choice', (tester) async {
    final store = MemoryLanguageStore();
    await startApp(tester, language: LanguageController(store, offered: const [Locale('en'), Locale('rw')]));
    await tester.tap(find.byTooltip('Language'));
    await tester.pumpAndSettle();
    expect(find.text('English'), findsOneWidget);
    await tester.tap(find.text('Ikinyarwanda'));
    await tester.pumpAndSettle();
    expect(store.code, 'rw');
  });

  testWidgets('in Kinyarwanda the API is asked for Kinyarwanda names, and search finds them', (tester) async {
    final backend = await startApp(tester, tall: true);
    expect(backend.lastLanguage, 'en');
    await tester.tap(find.byTooltip('Language').first);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Ikinyarwanda'));
    await tester.pumpAndSettle();

    expect(backend.lastLanguage, 'rw');
    expect(find.text('Umuceri'), findsWidgets);

    await tester.tap(find.byType(SearchBar).first);
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).last, 'umu');
    await tester.pumpAndSettle();
    expect(find.widgetWithText(ListTile, 'Umuceri'), findsOneWidget);
  });
}
