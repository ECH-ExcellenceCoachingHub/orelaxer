import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_driver/common.dart';
import 'package:orelaxer_driver/gps/location_source.dart';
import 'package:orx_ui/orx_ui.dart';

import 'helpers.dart';

String inDays(int n) => DateTime.parse('${kigaliToday()}T00:00:00Z').add(Duration(days: n)).toIso8601String().substring(0, 10);

void main() {
  testWidgets('signed out: sign in with a code and see today\'s trip', (tester) async {
    final app = await startApp(tester, phone: null, setup: (b) => b.addRun(date: kigaliToday()));
    expect(find.text('Sign in to start your trips'), findsOneWidget);

    await tester.enterText(find.byType(TextField), '0788 654 321');
    await tapText(tester, 'Send code');
    expect(find.text('We sent a 6-digit code to 0788 654 321.'), findsOneWidget);
    await enterCode(tester, app.backend.lastCode!);

    expect(find.text('My trips'), findsOneWidget);
    expect(find.text('Today'), findsOneWidget);
    expect(find.textContaining('2 stops'), findsOneWidget);
    expect(find.text('PLANNED'), findsOneWidget);
  });

  testWidgets('signs in with Firebase when the API says so', (tester) async {
    final firebase = FakePhoneVerifier();
    await startApp(tester, phone: null, phoneVerifier: firebase, setup: (b) {
      b.signIn = 'firebase';
      b.addRun(date: kigaliToday());
    });
    await tester.enterText(find.byType(TextField), '0788 654 321');
    await tapText(tester, 'Send code');
    expect(firebase.sentTo, ['+250788654321']);
    await enterCode(tester, '000000');
    expect(find.text('That code is wrong. Check the SMS and try again.'), findsOneWidget);
    await enterCode(tester, '654321');
    expect(find.text('My trips'), findsOneWidget);
  });

  testWidgets('a customer account is turned away', (tester) async {
    await startApp(tester, phone: '0788123456');
    expect(find.text('This app is for Smart Market drivers'), findsOneWidget);
    await tapText(tester, 'Sign out');
    expect(find.text('Sign in to start your trips'), findsOneWidget);
  });

  testWidgets('no trips: explains where they come from', (tester) async {
    await startApp(tester);
    expect(find.text('No trips planned'), findsOneWidget);
  });

  testWidgets('a trip for a later day cannot start yet', (tester) async {
    await startApp(tester, setup: (b) => b.addRun(date: inDays(1)));
    await tapText(tester, 'Tomorrow');
    expect(find.text('You can start this trip on Tomorrow.'), findsOneWidget);
    final start = tester.widget<OrxButton>(find.widgetWithText(OrxButton, 'Start trip'));
    expect(start.onPressed, isNull);
  });

  testWidgets('a whole trip: start, deliver with the code, fail a stop, finish', (tester) async {
    final app = await startApp(tester, setup: (b) => b.addRun(date: kigaliToday()));
    await tapText(tester, 'Today');
    expect(find.text('Trip for Today'), findsOneWidget);

    // Start: GPS starts with it.
    await tapText(tester, 'Start trip');
    expect(app.tracker.runId, 'run1');
    expect(find.text('Waiting for GPS…'), findsOneWidget);
    app.gps.emit(-1.9441, 30.0619);
    await tester.pumpAndSettle();
    expect(find.text('Sharing your location with dispatch and the next customer.'), findsOneWidget);

    // First stop.
    expect(find.text('Aline Uwase'), findsOneWidget);
    expect(find.text('Note: Blue gate'), findsOneWidget);
    await tapText(tester, "I've arrived");
    expect(find.textContaining('Arrived '), findsOneWidget);

    await tapText(tester, 'Delivered');
    expect(find.text('Delivery code'), findsOneWidget);
    await enterCode(tester, '9999');
    expect(find.text("That code doesn't match. Ask the customer to check the SMS from ORELAXER."), findsOneWidget);
    await enterCode(tester, app.backend.codes['run1-o1']!);
    expect(find.text('Delivery code'), findsNothing);
    expect(find.text('1 of 2 done'), findsOneWidget);
    expect(find.textContaining('Delivered '), findsOneWidget);

    // Second stop fails.
    expect(find.text('Eric M.'), findsOneWidget);
    await tapText(tester, "I've arrived");
    await tapText(tester, "Couldn't deliver");
    await tapText(tester, 'Other');
    await tapText(tester, 'Mark as not delivered');
    expect(find.text('Add a short note when the reason is "Other".'), findsOneWidget);
    await tapText(tester, 'Customer not there');
    await tester.enterText(find.widgetWithText(TextField, 'What happened, e.g. "Gate locked, no answer on the phone".'), 'Gate locked');
    await tapText(tester, 'Mark as not delivered');
    expect(find.text('Not delivered: Customer not there'), findsOneWidget);
    expect(app.backend.runs.first['stops'], isA<List>());
    final failed = (app.backend.runs.first['stops'] as List).last as Map;
    expect(failed['failReason'], 'customer_absent');
    expect(failed['note'], 'Gate locked');

    // Finish: queued GPS goes up first, then tracking stops.
    await tapText(tester, 'Finish trip');
    expect(find.text('Trip finished: 1 delivered, 1 not delivered.'), findsOneWidget);
    expect(app.backend.locations, hasLength(1));
    expect(app.tracker.runId, isNull);
  });

  testWidgets('location refused: the trip screen asks for it', (tester) async {
    final app = await startApp(tester, setup: (b) => b.addRun(date: kigaliToday(), status: 'on_trip'));
    app.gps.access = LocationAccess.denied;
    await tapText(tester, 'Today');
    expect(find.text('Allow location so dispatch and customers can follow the delivery.'), findsOneWidget);

    app.gps.access = LocationAccess.granted;
    await tapText(tester, 'Allow location');
    expect(find.text('Waiting for GPS…'), findsOneWidget);
    await stopTracking(tester, app.tracker);
  });

  testWidgets('no signal: fixes wait on the phone', (tester) async {
    final app = await startApp(tester, setup: (b) => b.addRun(date: kigaliToday(), status: 'on_trip'));
    await tapText(tester, 'Today');
    app.backend.offline = true;
    app.gps.emit(-1.95, 30.06);
    await tester.pumpAndSettle();
    await app.tracker.flush();
    await tester.pumpAndSettle();
    expect(find.text("No signal. 1 location will be sent when you're back online."), findsOneWidget);
    app.backend.offline = false;
    await stopTracking(tester, app.tracker);
    expect(app.backend.locations, hasLength(1));
  });
}
