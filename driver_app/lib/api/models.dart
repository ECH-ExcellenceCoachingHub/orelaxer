import 'package:orx_ui/orx_ui.dart';

typedef Json = Map<String, dynamic>;

DateTime? _time(Object? v) => v == null ? null : DateTime.parse(v as String);

class DriverUser {
  const DriverUser({required this.id, required this.phone, required this.role, this.name});
  final String id, phone, role;
  final String? name;

  bool get isDriver => role == 'driver';

  factory DriverUser.fromJson(Json j) => DriverUser(id: j['id'] as String, phone: j['phone'] as String, role: j['role'] as String, name: j['name'] as String?);
}

/// Why a stop could not be delivered. Same list as the API's FAIL_REASONS.
enum FailReason {
  customerAbsent('customer_absent'),
  wrongAddress('wrong_address'),
  refused('refused'),
  unreachable('unreachable'),
  unsafe('unsafe'),
  other('other');

  const FailReason(this.wire);
  final String wire;

  static FailReason? fromWire(String? wire) => wire == null ? null : values.firstWhere((r) => r.wire == wire, orElse: () => FailReason.other);
}

/// The order behind a stop: who to call and where to go.
class StopOrder {
  const StopOrder({
    required this.id,
    required this.number,
    required this.deliveryStatus,
    required this.zoneName,
    required this.address,
    required this.contactPhone,
    required this.itemCount,
    required this.totalRwf,
    this.note,
    this.customerName,
  });

  final String id, number, zoneName, address, contactPhone;
  final DeliveryStatus deliveryStatus;
  final String? note, customerName;
  final int itemCount, totalRwf;

  factory StopOrder.fromJson(Json j) => StopOrder(
        id: j['id'] as String,
        number: j['number'] as String,
        deliveryStatus: DeliveryStatus.fromWire(j['deliveryStatus'] as String),
        zoneName: j['zoneName'] as String,
        address: j['address'] as String,
        contactPhone: j['contactPhone'] as String,
        itemCount: j['itemCount'] as int,
        totalRwf: j['totalRwf'] as int,
        note: j['note'] as String?,
        customerName: j['customerName'] as String?,
      );
}

enum StopOutcome { delivered, failed }

class Stop {
  const Stop({required this.id, required this.position, required this.order, this.arrivedAt, this.completedAt, this.outcome, this.failReason, this.note, this.codeChecked = false});

  final String id;
  final int position;
  final StopOrder order;
  final DateTime? arrivedAt, completedAt;
  final StopOutcome? outcome;
  final FailReason? failReason;
  final String? note;
  final bool codeChecked;

  bool get open => outcome == null;

  factory Stop.fromJson(Json j) => Stop(
        id: j['id'] as String,
        position: j['position'] as int,
        order: StopOrder.fromJson(j['order'] as Json),
        arrivedAt: _time(j['arrivedAt']),
        completedAt: _time(j['completedAt']),
        outcome: switch (j['outcome']) { 'delivered' => StopOutcome.delivered, 'failed' => StopOutcome.failed, _ => null },
        failReason: FailReason.fromWire(j['failReason'] as String?),
        note: j['note'] as String?,
        codeChecked: j['codeChecked'] as bool? ?? false,
      );
}

/// One day's trip for this driver.
class Run {
  const Run({required this.id, required this.date, required this.status, required this.stops, this.startedAt, this.finishedAt});

  final String id;

  /// Calendar day, "2026-12-25".
  final String date;
  final TripStatus status;
  final List<Stop> stops;
  final DateTime? startedAt, finishedAt;

  int get done => stops.where((s) => !s.open).length;
  Stop? get next => stops.where((s) => s.open).firstOrNull;
  bool get allDone => stops.every((s) => !s.open);

  factory Run.fromJson(Json j) => Run(
        id: j['id'] as String,
        date: j['date'] as String,
        status: TripStatus.fromWire(j['status'] as String),
        stops: [for (final s in j['stops'] as List) Stop.fromJson(s as Json)]..sort((a, b) => a.position.compareTo(b.position)),
        startedAt: _time(j['startedAt']),
        finishedAt: _time(j['finishedAt']),
      );
}

/// One GPS reading from the phone.
class GpsFix {
  const GpsFix({required this.lat, required this.lng, required this.recordedAt, this.accuracyM});
  final double lat, lng;
  final double? accuracyM;
  final DateTime recordedAt;

  Json toJson() => {
        'lat': lat,
        'lng': lng,
        if (accuracyM != null) 'accuracyM': accuracyM!.clamp(0, 100000).round(),
        'recordedAt': recordedAt.toUtc().toIso8601String(),
      };
}

/// +250788123456 → 0788 123 456, the way people write it.
String localPhone(String e164) {
  final d = e164.replaceFirst(RegExp(r'^\+250'), '0');
  return d.length == 10 ? '${d.substring(0, 4)} ${d.substring(4, 7)} ${d.substring(7)}' : e164;
}
