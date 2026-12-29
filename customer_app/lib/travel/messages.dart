// The website's WhatsApp messages (web/src/lib/whatsapp.ts), word for word,
// so the travel team gets the same request from the app as from the site.
// Dates are ISO yyyy-mm-dd strings, as on the website.

const _weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const _months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

DateTime? _parse(String iso) {
  final m = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$').firstMatch(iso);
  if (m == null) return null;
  final d = DateTime.utc(int.parse(m[1]!), int.parse(m[2]!), int.parse(m[3]!));
  // Reject dates like 2027-02-31 that would roll over.
  if (d.month != int.parse(m[2]!)) return null;
  return d;
}

/// yyyy-mm-dd for a calendar day.
String isoDate(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

/// Today in Kigali, as yyyy-mm-dd.
String kigaliToday([DateTime? now]) => isoDate((now ?? DateTime.now()).toUtc().add(const Duration(hours: 2)));

/// "Tue, 12 Jan 2027".
String formatDate(String iso) {
  final d = _parse(iso);
  if (d == null) return iso;
  return '${_weekdays[d.weekday - 1]}, ${d.day} ${_months[d.month - 1]} ${d.year}';
}

int? nightsBetween(String arrival, String departure) {
  final a = _parse(arrival);
  final d = _parse(departure);
  if (a == null || d == null || !d.isAfter(a)) return null;
  return d.difference(a).inDays;
}

String _plural(int n, String one, String many) => '$n ${n == 1 ? one : many}';

String travellersLabel(int adults, int children) {
  final parts = [_plural(adults, 'Adult', 'Adults')];
  if (children > 0) parts.add(_plural(children, 'Child', 'Children'));
  return parts.join(', ');
}

class JourneyRequest {
  List<String> interests = [];
  List<String> destinations = [];
  String otherDestination = '';
  String arrival = '';
  String departure = '';
  bool datesFlexible = false;
  int adults = 2;
  int children = 0;
  String style = '';
  List<String> arrangements = [];
  String notes = '';
  String name = '';
  String country = '';
  String email = '';
  String whatsapp = '';
}

/// Field name → problem, for one planner step (indices match the planner).
Map<String, String> validateStep(int step, JourneyRequest r, String today) {
  final e = <String, String>{};
  if (step == 0 && r.interests.isEmpty) e['interests'] = 'Choose at least one interest.';
  if (step == 1 && r.destinations.isEmpty && r.otherDestination.trim().isEmpty) {
    e['destinations'] = "Choose a destination, or tell us where you'd like to go.";
  }
  if (step == 2) {
    if (r.arrival.isEmpty) {
      e['arrival'] = 'Add your arrival date.';
    } else if (r.arrival.compareTo(today) < 0) {
      e['arrival'] = "Arrival can't be in the past.";
    }
    if (r.departure.isEmpty) {
      e['departure'] = 'Add your departure date.';
    } else if (r.arrival.isNotEmpty && r.departure.compareTo(r.arrival) <= 0) {
      e['departure'] = 'Departure must be after arrival.';
    }
  }
  if (step == 3) {
    if (r.adults < 1) e['adults'] = 'At least one adult is required.';
    if (r.children < 0) e['children'] = 'Enter 0 or more children.';
    if (r.adults + r.children > 60) e['adults'] = 'For groups above 60, please contact us directly.';
  }
  if (step == 4 && r.style.isEmpty) e['style'] = 'Choose a travel style, or let us advise.';
  if (step == 7) {
    if (r.name.trim().length < 2) e['name'] = 'Please enter your full name.';
    if (r.country.trim().length < 2) e['country'] = 'Please enter your country of residence.';
    if (r.email.trim().isNotEmpty && !RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$').hasMatch(r.email.trim())) {
      e['email'] = "This email address doesn't look right.";
    }
    final digits = r.whatsapp.replaceAll(RegExp(r'\D'), '');
    if (digits.length < 8 || digits.length > 15) e['whatsapp'] = 'Enter your WhatsApp number with country code, e.g. +44 7700 900123.';
  }
  return e;
}

String _list(List<String> items) => items.isEmpty ? '• Not specified' : items.map((i) => '• $i').join('\n');

String buildJourneyMessage(JourneyRequest r) {
  final destinations = [...r.destinations, if (r.otherDestination.trim().isNotEmpty) r.otherDestination.trim()];
  final nights = nightsBetween(r.arrival, r.departure);
  return [
    'Hello ORELAXER Team!',
    '',
    'I would like assistance planning my Rwanda journey.',
    '',
    '*CUSTOMER DETAILS*',
    'Name: ${r.name.trim()}',
    'Country: ${r.country.trim()}',
    'Email: ${r.email.trim().isEmpty ? 'Not provided' : r.email.trim()}',
    'WhatsApp: ${r.whatsapp.trim()}',
    '',
    '*TRAVEL DETAILS*',
    'Arrival: ${formatDate(r.arrival)}',
    'Departure: ${formatDate(r.departure)}${nights != null && nights > 0 ? ' (${_plural(nights, 'night', 'nights')})' : ''}',
    if (r.datesFlexible) 'Dates: flexible',
    'Travellers: ${travellersLabel(r.adults, r.children)}',
    '',
    '*INTERESTS*',
    _list(r.interests),
    '',
    '*DESTINATIONS*',
    _list(destinations),
    '',
    '*SERVICES REQUIRED*',
    _list(r.arrangements),
    '',
    '*PREFERENCES*',
    'Travel style: ${r.style.isEmpty ? 'Not specified' : r.style}',
    '',
    '*ADDITIONAL INFORMATION*',
    r.notes.trim().isEmpty ? 'None' : r.notes.trim(),
    '',
    'Please help me arrange this journey and share suitable options and a quotation.',
    '',
    'Thank you!',
  ].join('\n');
}

/// A wa.me link with the message filled in; null when no number is set.
Uri? whatsappUrl(String message, String number) {
  final digits = number.replaceAll(RegExp(r'\D'), '');
  if (digits.length < 8) return null;
  return Uri.parse('https://wa.me/$digits?text=${Uri.encodeComponent(message)}');
}

const _greeting = 'Hello ORELAXER Team!';
const _close = '\n\nCould you help me with options and a quotation? Thank you!';

String generalMessage() => "$_greeting\n\nI'd like help planning a trip to Rwanda.$_close";

String destinationMessage(String name) =>
    "$_greeting\n\nI'm interested in visiting *$name* in Rwanda.\n\nTravel dates: \nNumber of travellers: \nWhat I'd love to do there: $_close";

String experienceMessage(String name, [String? destination]) =>
    "$_greeting\n\nI'd like to arrange *$name*${destination != null && destination.isNotEmpty ? ' ($destination)' : ''}.\n\nPreferred dates: \nNumber of travellers: \nAccommodation needed: Yes / No$_close";

String stayContextMessage({String? type, String? destination, String? guests, String? budget}) =>
    [
      _greeting,
      '',
      "I'm looking for accommodation in Rwanda.",
      '',
      'Destination: ${destination ?? ''}',
      'Type of stay: ${type ?? ''}',
      'Guests: ${guests ?? ''}',
      'Budget range: ${budget ?? ''}',
      'Check-in: ',
      'Check-out: ',
    ].join('\n') +
    _close;

String transportContextMessage([String? service]) =>
    '$_greeting\n\nI need ${service != null && service.isNotEmpty ? '*${service.toLowerCase()}*' : 'transport'} in Rwanda.\n\nPickup location: \nDestination: \nDate and time: \nPassengers: \nLuggage: $_close';

String articleMessage(String title) => '$_greeting\n\nI just read "$title" on your website and would like help planning a similar trip.$_close';

class TransportRequest {
  String service = '';
  String pickup = '';
  String destination = '';
  String date = '';
  String time = '';
  int passengers = 2;
  String luggage = '';
  bool returnTrip = false;
  String flightNumber = '';
  String name = '';
  String notes = '';
}

String buildTransportMessage(TransportRequest t) => [
  'Hello ORELAXER Team!',
  '',
  'I would like to request transport in Rwanda.',
  '',
  '*TRANSPORT REQUEST*',
  'Service: ${t.service}',
  'Pickup: ${t.pickup.trim()}',
  'Destination: ${t.destination.trim()}',
  'Date: ${formatDate(t.date)}',
  'Time: ${t.time}',
  'Passengers: ${t.passengers}',
  'Luggage: ${t.luggage.isEmpty ? 'Not specified' : t.luggage}',
  'Return trip: ${t.returnTrip ? 'Yes' : 'No'}',
  if (t.flightNumber.trim().isNotEmpty) 'Flight number: ${t.flightNumber.trim()}',
  '',
  '*NAME*',
  t.name.trim(),
  '',
  '*NOTES*',
  t.notes.trim().isEmpty ? 'None' : t.notes.trim(),
  '',
  'Please confirm availability and share a quotation. Thank you!',
].join('\n');

class StayRequest {
  String destination = '';
  String type = '';
  String budget = '';
  int guests = 2;
  String rooms = '';
  String checkIn = '';
  String checkOut = '';
  String name = '';
  String notes = '';
}

String buildStayMessage(StayRequest s) {
  final nights = (s.checkIn.isNotEmpty && s.checkOut.isNotEmpty ? nightsBetween(s.checkIn, s.checkOut) : 0) ?? 0;
  return [
    'Hello ORELAXER Team!',
    '',
    "I'm looking for accommodation in Rwanda.",
    '',
    '*ACCOMMODATION REQUEST*',
    'Destination: ${s.destination.isEmpty ? 'Open to suggestions' : s.destination}',
    'Type of stay: ${s.type.isEmpty ? 'Open to suggestions' : s.type}',
    'Budget range: ${s.budget.isEmpty ? 'Not specified' : s.budget}',
    'Guests: ${s.guests}',
    if (s.rooms.trim().isNotEmpty) 'Rooms: ${s.rooms.trim()}',
    'Check-in: ${s.checkIn.isNotEmpty ? formatDate(s.checkIn) : 'Flexible'}',
    'Check-out: ${s.checkOut.isNotEmpty ? formatDate(s.checkOut) : 'Flexible'}${nights > 0 ? ' ($nights night${nights == 1 ? '' : 's'})' : ''}',
    if (s.notes.trim().isNotEmpty) ...['', '*NOTES*', s.notes.trim()],
    '',
    'Name: ${s.name.trim()}',
    '',
    'Please share suitable options and a quotation. Thank you!',
  ].join('\n');
}
