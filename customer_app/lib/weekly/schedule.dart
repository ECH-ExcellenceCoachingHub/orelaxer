/// Dates for weekly baskets. Delivery dates are Kigali calendar days
/// ("2026-12-25"); Kigali is UTC+2 all year. The API decides every date;
/// [previewFirstDelivery] only shows one before the basket is saved.
library;

import 'package:intl/intl.dart';

import '../api/models.dart';
import '../l10n/app_localizations.dart';

/// The clock the weekly screens read. Tests may replace it.
DateTime Function() weeklyClock = DateTime.now;

const _kigali = Duration(hours: 2);

/// "2026-12-25" → that day at UTC midnight.
DateTime parseDay(String s) {
  final p = s.split('-').map(int.parse).toList();
  return DateTime.utc(p[0], p[1], p[2]);
}

/// A UTC-midnight day → "2026-12-25".
String dayString(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

/// Today in Kigali, at UTC midnight.
DateTime kigaliToday(DateTime now) {
  final local = now.toUtc().add(_kigali);
  return DateTime.utc(local.year, local.month, local.day);
}

/// "Friday 25 December".
String formatDay(String day) => DateFormat('EEEE d MMMM').format(parseDay(day));

/// ISO weekday 1 (Monday) … 7 (Sunday) → "Friday".
String weekdayName(int isoDay) => DateFormat('EEEE').format(DateTime.utc(2026, 12, 20 + isoDay)); // 21 Dec 2026 is a Monday

String frequencyName(L l, Frequency f) => switch (f) {
      Frequency.weekly => l.frequencyWeekly,
      Frequency.fortnightly => l.frequencyFortnightly,
      Frequency.fourWeekly => l.frequencyFourWeekly,
    };

/// "Weekly on Friday".
String scheduleText(L l, Frequency f, int isoDay) => l.weeklyEvery(frequencyName(l, f), weekdayName(isoDay));

/// The first delivery on [weekday] whose edit deadline ([cutoffHours] before
/// the day starts in Kigali) is still ahead. Mirrors the API's rule.
({String date, DateTime cutoffAt}) previewFirstDelivery(DateTime now, int weekday, int cutoffHours) {
  var day = kigaliToday(now);
  day = day.add(Duration(days: (weekday - day.weekday + 7) % 7));
  DateTime cutoff(DateTime d) => d.subtract(_kigali).subtract(Duration(hours: cutoffHours));
  while (!cutoff(day).isAfter(now.toUtc())) {
    day = day.add(const Duration(days: 7));
  }
  return (date: dayString(day), cutoffAt: cutoff(day));
}
