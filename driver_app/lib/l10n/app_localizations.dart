import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of L
/// returned by `L.of(context)`.
///
/// Applications need to include `L.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: L.localizationsDelegates,
///   supportedLocales: L.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the L.supportedLocales
/// property.
abstract class L {
  L(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static L of(BuildContext context) {
    return Localizations.of<L>(context, L)!;
  }

  static const LocalizationsDelegate<L> delegate = _LDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[Locale('en')];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'Smart Market Driver'**
  String get appTitle;

  /// No description provided for @signIn.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get signIn;

  /// No description provided for @signInTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to start your trips'**
  String get signInTitle;

  /// No description provided for @signInIntro.
  ///
  /// In en, this message translates to:
  /// **'Use the mobile number the dispatch team registered for you. We\'ll text you a code.'**
  String get signInIntro;

  /// No description provided for @phone.
  ///
  /// In en, this message translates to:
  /// **'Mobile number'**
  String get phone;

  /// No description provided for @phoneHint.
  ///
  /// In en, this message translates to:
  /// **'0788 123 456'**
  String get phoneHint;

  /// No description provided for @sendCode.
  ///
  /// In en, this message translates to:
  /// **'Send code'**
  String get sendCode;

  /// No description provided for @codeSentTo.
  ///
  /// In en, this message translates to:
  /// **'We sent a 6-digit code to {phone}.'**
  String codeSentTo(String phone);

  /// No description provided for @codeLabel.
  ///
  /// In en, this message translates to:
  /// **'Sign-in code'**
  String get codeLabel;

  /// No description provided for @changeNumber.
  ///
  /// In en, this message translates to:
  /// **'Change number'**
  String get changeNumber;

  /// No description provided for @resendCode.
  ///
  /// In en, this message translates to:
  /// **'Send a new code'**
  String get resendCode;

  /// No description provided for @resendIn.
  ///
  /// In en, this message translates to:
  /// **'New code in {seconds} s'**
  String resendIn(int seconds);

  /// No description provided for @sessionEnded.
  ///
  /// In en, this message translates to:
  /// **'You were signed out. Sign in again to continue.'**
  String get sessionEnded;

  /// No description provided for @notDriverTitle.
  ///
  /// In en, this message translates to:
  /// **'This app is for Smart Market drivers'**
  String get notDriverTitle;

  /// No description provided for @notDriverBody.
  ///
  /// In en, this message translates to:
  /// **'{phone} isn\'t set up as a driver. Ask the dispatch team to add you, or use the Smart Market app to shop.'**
  String notDriverBody(String phone);

  /// No description provided for @signOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get signOut;

  /// No description provided for @networkError.
  ///
  /// In en, this message translates to:
  /// **'No connection. Check your signal and try again.'**
  String get networkError;

  /// No description provided for @genericError.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get genericError;

  /// No description provided for @retry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get retry;

  /// No description provided for @unavailableTitle.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t load this'**
  String get unavailableTitle;

  /// No description provided for @tripsTitle.
  ///
  /// In en, this message translates to:
  /// **'My trips'**
  String get tripsTitle;

  /// No description provided for @tripsEmpty.
  ///
  /// In en, this message translates to:
  /// **'No trips planned'**
  String get tripsEmpty;

  /// No description provided for @tripsEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'Trips for today and the next 7 days show here once dispatch plans them. Pull down to check again.'**
  String get tripsEmptyHint;

  /// No description provided for @today.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get today;

  /// No description provided for @tomorrow.
  ///
  /// In en, this message translates to:
  /// **'Tomorrow'**
  String get tomorrow;

  /// No description provided for @stopCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 stop} other{{count} stops}}'**
  String stopCount(int count);

  /// No description provided for @stopsDone.
  ///
  /// In en, this message translates to:
  /// **'{done} of {total} done'**
  String stopsDone(int done, int total);

  /// No description provided for @tripTitle.
  ///
  /// In en, this message translates to:
  /// **'Trip for {day}'**
  String tripTitle(String day);

  /// No description provided for @startTrip.
  ///
  /// In en, this message translates to:
  /// **'Start trip'**
  String get startTrip;

  /// No description provided for @startHint.
  ///
  /// In en, this message translates to:
  /// **'Starting the trip texts each customer their delivery code and starts sharing your location.'**
  String get startHint;

  /// No description provided for @laterDay.
  ///
  /// In en, this message translates to:
  /// **'You can start this trip on {day}.'**
  String laterDay(String day);

  /// No description provided for @nextStop.
  ///
  /// In en, this message translates to:
  /// **'Next stop'**
  String get nextStop;

  /// No description provided for @stopNumber.
  ///
  /// In en, this message translates to:
  /// **'Stop {position}'**
  String stopNumber(int position);

  /// No description provided for @items.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 item} other{{count} items}}'**
  String items(int count);

  /// No description provided for @customerNote.
  ///
  /// In en, this message translates to:
  /// **'Note: {note}'**
  String customerNote(String note);

  /// No description provided for @call.
  ///
  /// In en, this message translates to:
  /// **'Call'**
  String get call;

  /// No description provided for @directions.
  ///
  /// In en, this message translates to:
  /// **'Directions'**
  String get directions;

  /// No description provided for @arrived.
  ///
  /// In en, this message translates to:
  /// **'I\'ve arrived'**
  String get arrived;

  /// No description provided for @arrivedAt.
  ///
  /// In en, this message translates to:
  /// **'Arrived {time}'**
  String arrivedAt(String time);

  /// No description provided for @delivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get delivered;

  /// No description provided for @notDelivered.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t deliver'**
  String get notDelivered;

  /// No description provided for @allStops.
  ///
  /// In en, this message translates to:
  /// **'All stops'**
  String get allStops;

  /// No description provided for @deliveredAt.
  ///
  /// In en, this message translates to:
  /// **'Delivered {time}'**
  String deliveredAt(String time);

  /// No description provided for @failedBecause.
  ///
  /// In en, this message translates to:
  /// **'Not delivered: {reason}'**
  String failedBecause(String reason);

  /// No description provided for @finishTrip.
  ///
  /// In en, this message translates to:
  /// **'Finish trip'**
  String get finishTrip;

  /// No description provided for @finishHint.
  ///
  /// In en, this message translates to:
  /// **'Every stop has a result. Orders that weren\'t delivered go back to dispatch.'**
  String get finishHint;

  /// No description provided for @finished.
  ///
  /// In en, this message translates to:
  /// **'Trip finished: {delivered} delivered, {failed} not delivered.'**
  String finished(int delivered, int failed);

  /// No description provided for @codeTitle.
  ///
  /// In en, this message translates to:
  /// **'Delivery code'**
  String get codeTitle;

  /// No description provided for @codeIntro.
  ///
  /// In en, this message translates to:
  /// **'Ask the customer for the 4-digit code from their ORELAXER text message, then hand over the order.'**
  String get codeIntro;

  /// No description provided for @codeInput.
  ///
  /// In en, this message translates to:
  /// **'4-digit delivery code'**
  String get codeInput;

  /// No description provided for @checking.
  ///
  /// In en, this message translates to:
  /// **'Checking…'**
  String get checking;

  /// No description provided for @failTitle.
  ///
  /// In en, this message translates to:
  /// **'Why couldn\'t you deliver?'**
  String get failTitle;

  /// No description provided for @failNote.
  ///
  /// In en, this message translates to:
  /// **'Note for dispatch'**
  String get failNote;

  /// No description provided for @failNoteHint.
  ///
  /// In en, this message translates to:
  /// **'What happened, e.g. \"Gate locked, no answer on the phone\".'**
  String get failNoteHint;

  /// No description provided for @failNoteRequired.
  ///
  /// In en, this message translates to:
  /// **'Add a short note when the reason is \"Other\".'**
  String get failNoteRequired;

  /// No description provided for @failSubmit.
  ///
  /// In en, this message translates to:
  /// **'Mark as not delivered'**
  String get failSubmit;

  /// No description provided for @reasonCustomerAbsent.
  ///
  /// In en, this message translates to:
  /// **'Customer not there'**
  String get reasonCustomerAbsent;

  /// No description provided for @reasonWrongAddress.
  ///
  /// In en, this message translates to:
  /// **'Wrong address'**
  String get reasonWrongAddress;

  /// No description provided for @reasonRefused.
  ///
  /// In en, this message translates to:
  /// **'Customer refused the order'**
  String get reasonRefused;

  /// No description provided for @reasonUnreachable.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t reach the customer'**
  String get reasonUnreachable;

  /// No description provided for @reasonUnsafe.
  ///
  /// In en, this message translates to:
  /// **'Unsafe to deliver'**
  String get reasonUnsafe;

  /// No description provided for @reasonOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get reasonOther;

  /// No description provided for @gpsSharing.
  ///
  /// In en, this message translates to:
  /// **'Sharing your location with dispatch and the next customer.'**
  String get gpsSharing;

  /// No description provided for @gpsWaiting.
  ///
  /// In en, this message translates to:
  /// **'Waiting for GPS…'**
  String get gpsWaiting;

  /// No description provided for @gpsOffline.
  ///
  /// In en, this message translates to:
  /// **'No signal. {count, plural, =1{1 location} other{{count} locations}} will be sent when you\'re back online.'**
  String gpsOffline(int count);

  /// No description provided for @gpsDenied.
  ///
  /// In en, this message translates to:
  /// **'Allow location so dispatch and customers can follow the delivery.'**
  String get gpsDenied;

  /// No description provided for @gpsServiceOff.
  ///
  /// In en, this message translates to:
  /// **'Location is switched off on this phone. Turn it on to share your position.'**
  String get gpsServiceOff;

  /// No description provided for @gpsAllow.
  ///
  /// In en, this message translates to:
  /// **'Allow location'**
  String get gpsAllow;

  /// No description provided for @gpsSettings.
  ///
  /// In en, this message translates to:
  /// **'Open settings'**
  String get gpsSettings;

  /// No description provided for @trackingNoticeTitle.
  ///
  /// In en, this message translates to:
  /// **'Smart Market delivery in progress'**
  String get trackingNoticeTitle;

  /// No description provided for @trackingNoticeText.
  ///
  /// In en, this message translates to:
  /// **'Sharing your location until you finish the trip.'**
  String get trackingNoticeText;

  /// No description provided for @signInBadPhone.
  ///
  /// In en, this message translates to:
  /// **'Enter a Rwandan mobile number, for example 078 812 3456.'**
  String get signInBadPhone;

  /// No description provided for @signInWrongCode.
  ///
  /// In en, this message translates to:
  /// **'That code is wrong. Check the SMS and try again.'**
  String get signInWrongCode;

  /// No description provided for @signInCodeExpired.
  ///
  /// In en, this message translates to:
  /// **'That code has expired. Send a new code.'**
  String get signInCodeExpired;

  /// No description provided for @signInTooMany.
  ///
  /// In en, this message translates to:
  /// **'Too many tries. Wait a few minutes, then try again.'**
  String get signInTooMany;

  /// No description provided for @signInSmsLimit.
  ///
  /// In en, this message translates to:
  /// **'We can\'t send more codes right now. Please try again later.'**
  String get signInSmsLimit;

  /// No description provided for @signInUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Sign-in isn\'t available in this version of the app. Please update it.'**
  String get signInUnavailable;

  /// No description provided for @signInFailed.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t send or check the code. Check your connection and try again.'**
  String get signInFailed;
}

class _LDelegate extends LocalizationsDelegate<L> {
  const _LDelegate();

  @override
  Future<L> load(Locale locale) {
    return SynchronousFuture<L>(lookupL(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en'].contains(locale.languageCode);

  @override
  bool shouldReload(_LDelegate old) => false;
}

L lookupL(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return LEn();
  }

  throw FlutterError(
    'L.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
