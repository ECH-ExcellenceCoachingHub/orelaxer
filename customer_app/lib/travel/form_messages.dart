import '../l10n/app_localizations.dart';

// The form checks (messages.dart, stays and transport) give the website's
// English message; this shows it in the customer's language.
// Made from the "Form messages" sheet of translations/ORELAXER-app-Kinyarwanda.xlsx.

String formMessage(L l, String english) => switch (english) {
  "Choose at least one interest." => l.formPlannerInterests,
  "Choose a destination, or tell us where you'd like to go." => l.formPlannerDestinations,
  "Add your arrival date." => l.formPlannerArrival,
  "Arrival can't be in the past." => l.formPlannerArrival2,
  "Add your departure date." => l.formPlannerDeparture,
  "Departure must be after arrival." => l.formPlannerDeparture2,
  "At least one adult is required." => l.formPlannerAdults,
  "Enter 0 or more children." => l.formPlannerChildren,
  "For groups above 60, please contact us directly." => l.formPlannerAdults2,
  "Choose a travel style, or let us advise." => l.formPlannerStyle,
  "Please enter your full name." => l.formPlannerName,
  "Please enter your country of residence." => l.formPlannerCountry,
  "This email address doesn't look right." => l.formPlannerEmail,
  "Enter your WhatsApp number with country code, e.g. +44 7700 900123." => l.formPlannerWhatsapp,
  "Please tell us your name so we know who we're helping." => l.formStaysName,
  "Check-in can't be in the past." => l.formStaysCheckIn,
  "Check-out must be after check-in." => l.formStaysCheckOut,
  "Add a check-in date, or clear the check-out date." => l.formStaysCheckIn2,
  "Choose the kind of transport you need." => l.formTransportService,
  "Where should we pick you up? A hotel, the airport or an address is fine." => l.formTransportPickup,
  "Where are you going?" => l.formTransportDestination,
  "Choose a date." => l.formTransportDate,
  "The date can't be in the past." => l.formTransportDate2,
  "Choose an approximate time." => l.formTransportTime,
  "Please tell us your name." => l.formTransportName,
  _ => english,
};

Map<String, String> formMessages(L l, Map<String, String> errors) => errors.map((k, v) => MapEntry(k, formMessage(l, v)));
