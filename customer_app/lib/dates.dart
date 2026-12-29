import 'package:intl/intl.dart';

import 'l10n/app_localizations.dart';

/// Day and month names for dates shown in the app.
///
/// English uses intl's formats. Other languages use the names and layouts of
/// the "Dates" sheet (dateWeekday1…, dateMonth1…, dateDay, dateWithYear,
/// dateTime), since intl has no data for Kinyarwanda. A name not yet approved
/// shows in English.
class AppDates {
  static L? _l;

  /// Called by the app whenever its language is set.
  static void use(L l) => _l = l;

  static L? get _other => _l == null || _l!.localeName == 'en' ? null : _l;

  static String _weekday(L l, int isoDay) => switch (isoDay) {
    1 => l.dateWeekday1,
    2 => l.dateWeekday2,
    3 => l.dateWeekday3,
    4 => l.dateWeekday4,
    5 => l.dateWeekday5,
    6 => l.dateWeekday6,
    _ => l.dateWeekday7,
  };

  static String _month(L l, int month) => switch (month) {
    1 => l.dateMonth1,
    2 => l.dateMonth2,
    3 => l.dateMonth3,
    4 => l.dateMonth4,
    5 => l.dateMonth5,
    6 => l.dateMonth6,
    7 => l.dateMonth7,
    8 => l.dateMonth8,
    9 => l.dateMonth9,
    10 => l.dateMonth10,
    11 => l.dateMonth11,
    _ => l.dateMonth12,
  };

  /// "Friday 25 December".
  static String day(DateTime d) {
    final l = _other;
    if (l == null) return DateFormat('EEEE d MMMM').format(d);
    return l.dateDay(_weekday(l, d.weekday), '${d.day}', _month(l, d.month));
  }

  /// "Tue, 12 Jan 2027".
  static String dayWithYear(DateTime d) {
    final l = _other;
    if (l == null) return DateFormat('EEE, d MMM yyyy').format(d);
    return l.dateWithYear(_weekday(l, d.weekday), '${d.day}', _month(l, d.month), '${d.year}');
  }

  /// "22 Dec 2026, 14:05". [d] is already in Kigali time.
  static String dateTime(DateTime d) {
    final l = _other;
    if (l == null) return DateFormat('d MMM yyyy, HH:mm').format(d);
    return l.dateTime('${d.day}', _month(l, d.month), '${d.year}', DateFormat('HH:mm').format(d));
  }

  /// ISO weekday 1 (Monday) … 7 (Sunday) → "Friday".
  static String weekday(int isoDay) {
    final l = _other;
    if (l == null) return DateFormat('EEEE').format(DateTime.utc(2026, 12, 20 + isoDay)); // 21 Dec 2026 is a Monday
    return _weekday(l, isoDay);
  }
}
