// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class LEn extends L {
  LEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'Smart Market Driver';

  @override
  String get signIn => 'Sign in';

  @override
  String get signInTitle => 'Sign in to start your trips';

  @override
  String get signInIntro =>
      'Use the mobile number the dispatch team registered for you. We\'ll text you a code.';

  @override
  String get phone => 'Mobile number';

  @override
  String get phoneHint => '0788 123 456';

  @override
  String get sendCode => 'Send code';

  @override
  String codeSentTo(String phone) {
    return 'We sent a 6-digit code to $phone.';
  }

  @override
  String get codeLabel => 'Sign-in code';

  @override
  String get changeNumber => 'Change number';

  @override
  String get resendCode => 'Send a new code';

  @override
  String resendIn(int seconds) {
    return 'New code in $seconds s';
  }

  @override
  String get sessionEnded => 'You were signed out. Sign in again to continue.';

  @override
  String get notDriverTitle => 'This app is for Smart Market drivers';

  @override
  String notDriverBody(String phone) {
    return '$phone isn\'t set up as a driver. Ask the dispatch team to add you, or use the Smart Market app to shop.';
  }

  @override
  String get signOut => 'Sign out';

  @override
  String get networkError => 'No connection. Check your signal and try again.';

  @override
  String get genericError => 'Something went wrong. Please try again.';

  @override
  String get retry => 'Try again';

  @override
  String get unavailableTitle => 'We couldn\'t load this';

  @override
  String get tripsTitle => 'My trips';

  @override
  String get tripsEmpty => 'No trips planned';

  @override
  String get tripsEmptyHint =>
      'Trips for today and the next 7 days show here once dispatch plans them. Pull down to check again.';

  @override
  String get today => 'Today';

  @override
  String get tomorrow => 'Tomorrow';

  @override
  String stopCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stops',
      one: '1 stop',
    );
    return '$_temp0';
  }

  @override
  String stopsDone(int done, int total) {
    return '$done of $total done';
  }

  @override
  String tripTitle(String day) {
    return 'Trip for $day';
  }

  @override
  String get startTrip => 'Start trip';

  @override
  String get startHint =>
      'Starting the trip texts each customer their delivery code and starts sharing your location.';

  @override
  String laterDay(String day) {
    return 'You can start this trip on $day.';
  }

  @override
  String get nextStop => 'Next stop';

  @override
  String stopNumber(int position) {
    return 'Stop $position';
  }

  @override
  String items(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
    );
    return '$_temp0';
  }

  @override
  String customerNote(String note) {
    return 'Note: $note';
  }

  @override
  String get call => 'Call';

  @override
  String get directions => 'Directions';

  @override
  String get arrived => 'I\'ve arrived';

  @override
  String arrivedAt(String time) {
    return 'Arrived $time';
  }

  @override
  String get delivered => 'Delivered';

  @override
  String get notDelivered => 'Couldn\'t deliver';

  @override
  String get allStops => 'All stops';

  @override
  String deliveredAt(String time) {
    return 'Delivered $time';
  }

  @override
  String failedBecause(String reason) {
    return 'Not delivered: $reason';
  }

  @override
  String get finishTrip => 'Finish trip';

  @override
  String get finishHint =>
      'Every stop has a result. Orders that weren\'t delivered go back to dispatch.';

  @override
  String finished(int delivered, int failed) {
    return 'Trip finished: $delivered delivered, $failed not delivered.';
  }

  @override
  String get codeTitle => 'Delivery code';

  @override
  String get codeIntro =>
      'Ask the customer for the 4-digit code from their ORELAXER text message, then hand over the order.';

  @override
  String get codeInput => '4-digit delivery code';

  @override
  String get checking => 'Checking…';

  @override
  String get failTitle => 'Why couldn\'t you deliver?';

  @override
  String get failNote => 'Note for dispatch';

  @override
  String get failNoteHint =>
      'What happened, e.g. \"Gate locked, no answer on the phone\".';

  @override
  String get failNoteRequired =>
      'Add a short note when the reason is \"Other\".';

  @override
  String get failSubmit => 'Mark as not delivered';

  @override
  String get reasonCustomerAbsent => 'Customer not there';

  @override
  String get reasonWrongAddress => 'Wrong address';

  @override
  String get reasonRefused => 'Customer refused the order';

  @override
  String get reasonUnreachable => 'Couldn\'t reach the customer';

  @override
  String get reasonUnsafe => 'Unsafe to deliver';

  @override
  String get reasonOther => 'Other';

  @override
  String get gpsSharing =>
      'Sharing your location with dispatch and the next customer.';

  @override
  String get gpsWaiting => 'Waiting for GPS…';

  @override
  String gpsOffline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count locations',
      one: '1 location',
    );
    return 'No signal. $_temp0 will be sent when you\'re back online.';
  }

  @override
  String get gpsDenied =>
      'Allow location so dispatch and customers can follow the delivery.';

  @override
  String get gpsServiceOff =>
      'Location is switched off on this phone. Turn it on to share your position.';

  @override
  String get gpsAllow => 'Allow location';

  @override
  String get gpsSettings => 'Open settings';

  @override
  String get trackingNoticeTitle => 'Smart Market delivery in progress';

  @override
  String get trackingNoticeText =>
      'Sharing your location until you finish the trip.';

  @override
  String get signInBadPhone =>
      'Enter a Rwandan mobile number, for example 078 812 3456.';

  @override
  String get signInWrongCode =>
      'That code is wrong. Check the SMS and try again.';

  @override
  String get signInCodeExpired => 'That code has expired. Send a new code.';

  @override
  String get signInTooMany =>
      'Too many tries. Wait a few minutes, then try again.';

  @override
  String get signInSmsLimit =>
      'We can\'t send more codes right now. Please try again later.';

  @override
  String get signInUnavailable =>
      'Sign-in isn\'t available in this version of the app. Please update it.';

  @override
  String get signInFailed =>
      'We couldn\'t send or check the code. Check your connection and try again.';
}
