import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/travel/messages.dart';
import 'package:orx_ui/orx_ui.dart';
import 'package:plugin_platform_interface/plugin_platform_interface.dart';
import 'package:url_launcher_platform_interface/link.dart';
import 'package:url_launcher_platform_interface/url_launcher_platform_interface.dart';

import 'helpers.dart';

/// Records the links the app opens instead of opening them.
class FakeLauncher extends UrlLauncherPlatform with MockPlatformInterfaceMixin {
  final launched = <String>[];

  @override
  LinkDelegate? get linkDelegate => null;

  @override
  Future<bool> canLaunch(String url) async => true;

  @override
  Future<bool> launchUrl(String url, LaunchOptions options) async {
    launched.add(url);
    return true;
  }

  /// The text of the last WhatsApp message opened.
  String get lastMessage {
    final uri = Uri.parse(launched.last);
    expect(uri.host, 'wa.me');
    expect(uri.path, '/250700000001');
    return uri.queryParameters['text']!;
  }
}

/// Scrolls the page in front down until [finder] is built, then brings the first match on screen.
Future<void> reveal(WidgetTester tester, Finder finder) async {
  final page = find.byWidgetPredicate((w) => w is Scrollable && w.axisDirection == AxisDirection.down).last;
  for (var i = 0; i < 50 && finder.evaluate().isEmpty; i++) {
    await tester.drag(page, const Offset(0, -300));
    await tester.pump();
  }
  await tester.ensureVisible(finder.first);
  await tester.pumpAndSettle();
}

Future<void> tapText(WidgetTester tester, String text) async {
  await reveal(tester, find.text(text));
  await tester.tap(find.text(text).first);
  await tester.pumpAndSettle();
}

Future<void> typeInto(WidgetTester tester, String label, String text) async {
  final field = find.descendant(of: find.widgetWithText(OrxTextField, label), matching: find.byType(TextField));
  await reveal(tester, field);
  await tester.enterText(field, text);
}

Future<void> openTravel(WidgetTester tester) async {
  await tester.tap(find.text('Travel'));
  await tester.pumpAndSettle();
}

/// Picks [date] in the date picker opened by the field labelled [label], by typing it.
Future<void> pickDate(WidgetTester tester, String label, DateTime date) async {
  await tapText(tester, label);
  await tester.tap(find.byIcon(Icons.edit_outlined));
  await tester.pumpAndSettle();
  await tester.enterText(find.byType(TextField).last, '${date.month}/${date.day}/${date.year}');
  await tester.tap(find.text('OK'));
  await tester.pumpAndSettle();
}

void main() {
  group('WhatsApp messages match the website word for word', () {
    // Made by the website's own builders (web/src/lib/whatsapp.ts).
    final web = jsonDecode(File('test/fixtures/web_messages.json').readAsStringSync()) as Map<String, dynamic>;

    JourneyRequest journey() => JourneyRequest()
      ..interests = ['Gorilla trekking', 'Lake Kivu getaway']
      ..destinations = ['Volcanoes National Park', 'Lake Kivu']
      ..otherDestination = ' Huye '
      ..arrival = '2027-07-14'
      ..departure = '2027-07-20'
      ..datesFlexible = true
      ..adults = 2
      ..children = 1
      ..style = 'Comfort'
      ..arrangements = ['Accommodation', 'Airport pickup']
      ..name = 'Amina Test & Co'
      ..country = 'Kenya'
      ..whatsapp = '+254 700 000 000'
      ..email = 'amina@example.com'
      ..notes = 'Vegetarian; 50% of us are early risers? #first-trip';

    test('journey planner', () {
      expect(buildJourneyMessage(journey()), web['journey']);
      final short = JourneyRequest()
        ..interests = ['Car hire']
        ..arrival = '2027-01-02'
        ..departure = '2027-01-03'
        ..adults = 1
        ..name = 'A B'
        ..country = 'UK'
        ..whatsapp = '+44 7700 900123';
      expect(buildJourneyMessage(short), web['journeyEmpty']);
    });

    test('transport and accommodation', () {
      final t = TransportRequest()
        ..service = 'Airport pickup & drop-off'
        ..pickup = 'Kigali International Airport'
        ..destination = 'Kigali Marriott'
        ..date = '2027-03-01'
        ..time = '22:30'
        ..passengers = 3
        ..luggage = 'Standard'
        ..returnTrip = true
        ..flightNumber = 'WB 101'
        ..name = 'Test';
      expect(buildTransportMessage(t), web['transport']);

      final s = StayRequest()
        ..destination = 'Lake Kivu'
        ..type = 'Lakeside resorts'
        ..budget = 'Comfort'
        ..guests = 4
        ..rooms = '2 doubles'
        ..checkIn = '2027-03-01'
        ..checkOut = '2027-03-02'
        ..name = 'Test'
        ..notes = 'Sea view';
      expect(buildStayMessage(s), web['stay']);
      expect(
        buildStayMessage(
          StayRequest()
            ..guests = 1
            ..name = 'Test',
        ),
        web['stayEmpty'],
      );
    });

    test('page buttons', () {
      expect(generalMessage(), web['general']);
      expect(destinationMessage('Lake Kivu'), web['destination']);
      expect(experienceMessage('Gorilla Trekking', 'Volcanoes National Park'), web['experience']);
      expect(transportContextMessage('Private car hire'), web['transportContext']);
      expect(articleMessage("Discovering Rwanda's mountain gorillas"), web['article']);
    });

    test('wa.me link', () {
      expect(whatsappUrl(buildJourneyMessage(journey()), '+250 700-000-001').toString(), web['url']);
      expect(whatsappUrl('hi', '1234'), isNull);
    });

    test('dates and checks', () {
      expect(formatDate('2027-01-02'), 'Sat, 2 Jan 2027');
      expect(formatDate(''), '');
      expect(nightsBetween('2027-01-01', '2027-01-04'), 3);
      expect(nightsBetween('2027-01-04', '2027-01-01'), isNull);
      expect(kigaliToday(DateTime.utc(2026, 12, 31, 22, 30)), '2027-01-01');

      final r = journey();
      for (final step in [0, 1, 2, 3, 4, 7]) {
        expect(validateStep(step, r, '2027-01-10'), isEmpty, reason: 'step $step');
      }
      expect(validateStep(2, r..arrival = '2026-01-01', '2027-01-10')['arrival'], "Arrival can't be in the past.");
      final e = validateStep(
        7,
        journey()
          ..name = ' '
          ..whatsapp = '12'
          ..email = 'not-an-email',
        '2027-01-10',
      );
      expect(e.keys, containsAll(['name', 'whatsapp', 'email']));
    });
  });

  group('Travel tab', () {
    late FakeLauncher launcher;
    setUp(() {
      launcher = FakeLauncher();
      UrlLauncherPlatform.instance = launcher;
    });

    testWidgets('shows the website travel content and enquires about a destination on WhatsApp', (tester) async {
      final requests = <Uri>[];
      await startApp(tester, tall: true, travel: fakeTravel(requests: requests));
      await openTravel(tester);

      expect(requests.single.toString(), 'https://site.test/api/app/travel');
      expect(find.text('Rwanda, beautifully arranged.'), findsOneWidget);
      expect(find.text('Volcanoes National Park'), findsOneWidget);
      await tapText(tester, 'Volcanoes National Park');
      expect(find.text('Bamboo, mist and an hour you will never forget.'), findsOneWidget);
      await reveal(tester, find.text('Experiences here'));
      expect(find.text('Gorilla Trekking'), findsWidgets);

      await tapText(tester, 'Enquire on WhatsApp');
      expect(launcher.lastMessage, destinationMessage('Volcanoes National Park'));

      await tester.pageBack();
      await tester.pumpAndSettle();
      await reveal(tester, find.text('Gorilla Trekking'));
      await reveal(tester, find.text('Find your stay'));
      await reveal(tester, find.text('Request transport'));
      await reveal(tester, find.text("Discovering Rwanda's mountain gorillas"));
    });

    testWidgets('plans a journey step by step and sends it on WhatsApp', (tester) async {
      await startApp(tester, tall: true);
      await openTravel(tester);
      await tapText(tester, 'Plan your journey');

      expect(find.text('STEP 1 OF 9 · INTERESTS'), findsOneWidget);
      await tapText(tester, 'Continue');
      expect(find.text('Choose at least one interest.'), findsOneWidget);
      await tapText(tester, 'Gorilla trekking');
      await tapText(tester, 'Continue');

      expect(find.text('Where would you like to go?'), findsOneWidget);
      await tapText(tester, 'Volcanoes National Park');
      await tapText(tester, 'Continue');

      final now = DateTime.now();
      final arrival = DateTime(now.year, now.month, now.day + 10);
      final departure = DateTime(now.year, now.month, now.day + 14);
      await pickDate(tester, 'Arrival date', arrival);
      await pickDate(tester, 'Departure date', departure);
      await tapText(tester, 'Continue');

      expect(find.text('How many people are travelling?'), findsOneWidget);
      await tapText(tester, 'Continue');
      await tapText(tester, 'Comfort');
      await tapText(tester, 'Continue');
      await tapText(tester, 'Airport pickup');
      await tapText(tester, 'Continue');
      await tapText(tester, 'Continue');

      expect(find.text('How can we reach you?'), findsOneWidget);
      await typeInto(tester, 'Full name', 'Amina Uwase');
      await typeInto(tester, 'Country of residence', 'Kenya');
      await typeInto(tester, 'WhatsApp number', '+254 700 000 000');
      await tapText(tester, 'Review request');

      expect(find.text('Review your travel request'), findsOneWidget);
      expect(find.text('2 Adults'), findsOneWidget);
      await tapText(tester, 'Send my travel request');

      final message = launcher.lastMessage;
      expect(message, contains('Name: Amina Uwase'));
      expect(message, contains('Arrival: ${formatDate(isoDate(arrival))}'));
      expect(message, contains('(4 nights)'));
      expect(message, contains('• Gorilla trekking'));
      expect(message, contains('• Volcanoes National Park'));
      expect(message, contains('• Airport pickup'));
      expect(message, contains('Travel style: Comfort'));
    });

    testWidgets('shows the services and car hire, and opens the transport form with that service chosen', (tester) async {
      await startApp(tester, tall: true);
      await openTravel(tester);
      await reveal(tester, find.text('One trusted partner.'));
      expect(find.text('Destinations'), findsWidgets);

      await tapText(tester, 'Private car hire');
      await reveal(tester, find.text('Tell us about your journey.'));
      await reveal(tester, find.byType(DropdownButtonFormField<String>));
      final service = tester.widget<DropdownButtonFormField<String>>(find.byType(DropdownButtonFormField<String>));
      expect(service.initialValue, 'Private car hire');
    });

    testWidgets('asks for the missing transport details before opening WhatsApp', (tester) async {
      await startApp(tester, tall: true);
      await openTravel(tester);
      await tapText(tester, 'Request transport');

      await tapText(tester, 'Send transport request');
      expect(launcher.launched, isEmpty);
      expect(find.text('Choose the kind of transport you need.'), findsOneWidget);
      expect(find.text('Please tell us your name.'), findsOneWidget);
    });

    testWidgets('says so when the travel content cannot be loaded', (tester) async {
      await startApp(tester, travel: fakeTravel(fail: true));
      await openTravel(tester);
      expect(find.text('Travel is not available right now'), findsOneWidget);
      expect(find.text('Try again'), findsOneWidget);
    });
  });
}
