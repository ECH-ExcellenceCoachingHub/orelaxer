import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

/// An in-memory ORELAXER API for the driver app's tests. It follows the real
/// API's rules where the screens depend on them: start before stops, the
/// customer's code on delivery, every stop settled before finishing, and GPS
/// points only for a trip on the road.
class FakeBackend {
  final requests = <String>[];
  final users = <String, Map<String, Object?>>{
    '+250788654321': {'id': 'u-driver', 'phone': '+250788654321', 'name': 'Jean Driver', 'role': 'driver'},
    '+250788123456': {'id': 'u-customer', 'phone': '+250788123456', 'name': 'Aline', 'role': 'customer'},
  };
  final runs = <Map<String, Object?>>[];

  /// Every GPS point the app sent, in order.
  final locations = <Map<String, Object?>>[];

  /// Delivery codes by order id.
  final codes = <String, String>{};

  /// Calls to /v1/driver/locations fail as if there were no signal.
  bool offline = false;

  String? lastCode;

  /// GET /v1/auth/methods: "sms" (codes from this API) or "firebase".
  String signIn = 'sms';
  String? _phone;
  final _refresh = <String, String>{}; // token -> phone
  final _access = <String, String>{}; // token -> phone
  int _n = 0;

  http.Client get client => MockClient(_handle);

  /// Adds a trip for [date] with one stop per address.
  Map<String, Object?> addRun({required String date, String status = 'planned', List<String> addresses = const ['KG 11 Ave, house 24', 'KN 5 Rd, house 3']}) {
    final id = 'run${runs.length + 1}';
    final stops = <Map<String, Object?>>[];
    for (var i = 0; i < addresses.length; i++) {
      final orderId = '$id-o${i + 1}';
      codes[orderId] = '${1234 + i}';
      stops.add({
        'id': '$id-s${i + 1}',
        'position': i + 1,
        'arrivedAt': null,
        'completedAt': null,
        'outcome': null,
        'failReason': null,
        'note': null,
        'codeChecked': false,
        'order': {
          'id': orderId,
          'number': 'ORX-00000${i + 1}',
          'status': 'packed',
          'paymentStatus': 'paid',
          'deliveryStatus': status == 'planned' ? 'assigned' : 'out_for_delivery',
          'zoneName': 'Kigali: Gasabo',
          'address': addresses[i],
          'note': i == 0 ? 'Blue gate' : null,
          'customerName': i == 0 ? 'Aline Uwase' : 'Eric M.',
          'contactPhone': '+25078811122$i',
          'itemCount': 3,
          'totalRwf': 12500,
          'deliveryDate': date,
        },
      });
    }
    final run = <String, Object?>{
      'id': id,
      'date': date,
      'status': status,
      'startedAt': status == 'planned' ? null : DateTime.now().toUtc().toIso8601String(),
      'finishedAt': null,
      'driver': {'id': 'u-driver', 'name': 'Jean Driver', 'phone': '+250788654321'},
      'stops': stops,
      'lastLocation': null,
    };
    runs.add(run);
    return run;
  }

  Map<String, Object?>? _run(String id) => runs.where((r) => r['id'] == id).firstOrNull;

  (Map<String, Object?>, Map<String, Object?>)? _stop(String id) {
    for (final r in runs) {
      for (final s in (r['stops'] as List).cast<Map<String, Object?>>()) {
        if (s['id'] == id) return (r, s);
      }
    }
    return null;
  }

  Future<http.Response> _handle(http.Request r) async {
    final path = r.url.path;
    requests.add('${r.method} $path');
    final body = r.body.isEmpty ? const <String, Object?>{} : jsonDecode(r.body) as Map<String, Object?>;
    final phone = _access[r.headers['authorization']?.replaceFirst('Bearer ', '')];
    final now = DateTime.now().toUtc().toIso8601String();

    http.Response json(Object? data, [int status = 200]) => http.Response(jsonEncode(data), status, headers: {'content-type': 'application/json'});
    http.Response error(int status, String message) => json({'statusCode': status, 'message': message}, status);
    Map<String, Object?> tokens(String phone) {
      final access = 'a${++_n}', refresh = 'r$_n';
      _access[access] = phone;
      _refresh[refresh] = phone;
      return {'accessToken': access, 'accessTokenExpiresIn': 900, 'refreshToken': refresh, 'refreshTokenExpiresAt': now};
    }

    if (r.method == 'GET' && path == '/v1/auth/methods') return json({'signIn': signIn, 'firebaseProjectId': signIn == 'firebase' ? 'orelaxer' : null});
    if (r.method == 'POST' && path == '/v1/auth/firebase') {
      final token = body['idToken'] as String;
      if (signIn != 'firebase') return error(404, 'This way of signing in is turned off.');
      if (!token.startsWith('firebase:+250')) return error(401, 'That sign-in has expired or could not be checked.');
      _phone = token.substring('firebase:'.length);
      final user = users[_phone] ?? {'id': 'u-new', 'phone': _phone, 'name': null, 'role': 'customer'};
      return json({...tokens(_phone!), 'user': user, 'needsOnboarding': false});
    }
    if (r.method == 'POST' && path == '/v1/auth/otp/request') {
      if (signIn != 'sms') return error(404, 'This way of signing in is turned off.');
      final raw = (body['phone'] as String).replaceAll(' ', '');
      _phone = raw.startsWith('0') ? '+250${raw.substring(1)}' : raw;
      lastCode = '123456';
      return json({'phone': _phone, 'expiresInSeconds': 300, 'resendInSeconds': 30});
    }
    if (r.method == 'POST' && path == '/v1/auth/otp/verify') {
      if (body['code'] != lastCode || body['phone'] != _phone) return error(400, 'That code is wrong or has expired.');
      final user = users[_phone] ?? {'id': 'u-new', 'phone': _phone, 'name': null, 'role': 'customer'};
      return json({...tokens(_phone!), 'user': user, 'needsOnboarding': false});
    }
    if (r.method == 'POST' && path == '/v1/auth/refresh') {
      final who = _refresh.remove(body['refreshToken']);
      return who == null ? error(401, 'Session ended') : json(tokens(who));
    }
    if (r.method == 'POST' && path == '/v1/auth/logout') return http.Response('', 204);

    if (phone == null) return error(401, 'Unauthorized');
    if (r.method == 'GET' && path == '/v1/me') return json(users[phone]);
    if (users[phone]?['role'] != 'driver') return error(403, 'Forbidden');

    final parts = path.split('/'); // ['', 'v1', 'driver', kind, id, action]
    if (r.method == 'GET' && path == '/v1/driver/runs') return json(runs.where((r) => r['status'] != 'finished').toList());
    if (parts.length >= 5 && parts[3] == 'runs') {
      final run = _run(parts[4]);
      if (run == null) return error(404, 'Trip not found.');
      final action = parts.length > 5 ? parts[5] : null;
      if (r.method == 'GET' && action == null) return json(run);
      if (action == 'start') {
        if (run['status'] == 'finished') return error(409, 'This trip has finished.');
        if (run['status'] == 'planned') {
          run['status'] = 'on_trip';
          run['startedAt'] = now;
          for (final s in (run['stops'] as List).cast<Map<String, Object?>>()) {
            (s['order'] as Map<String, Object?>)['deliveryStatus'] = 'out_for_delivery';
          }
        }
        return json(run);
      }
      if (action == 'finish') {
        if (run['status'] == 'planned') return error(409, "This trip hasn't started.");
        if ((run['stops'] as List).cast<Map<String, Object?>>().any((s) => s['outcome'] == null)) return error(409, 'Mark every stop as delivered or failed first.');
        run['status'] = 'finished';
        run['finishedAt'] = now;
        return json(run);
      }
    }
    if (parts.length == 6 && parts[3] == 'stops') {
      final hit = _stop(parts[4]);
      if (hit == null) return error(404, 'Stop not found.');
      final (run, stop) = hit;
      final order = stop['order'] as Map<String, Object?>;
      if (run['status'] != 'on_trip') return error(409, 'Start the trip first.');
      switch (parts[5]) {
        case 'arrive':
          stop['arrivedAt'] ??= now;
        case 'deliver':
          if (stop['outcome'] == 'delivered') break;
          if (body['code'] != codes[order['id']]) return error(400, "That code doesn't match. Ask the customer to check the SMS from ORELAXER.");
          stop
            ..['outcome'] = 'delivered'
            ..['completedAt'] = now
            ..['codeChecked'] = true;
          stop['arrivedAt'] ??= now;
          order['deliveryStatus'] = 'delivered';
        case 'fail':
          stop
            ..['outcome'] = 'failed'
            ..['completedAt'] = now
            ..['failReason'] = body['reason']
            ..['note'] = body['note'];
          order['deliveryStatus'] = 'failed_attempt';
      }
      return json(run);
    }
    if (r.method == 'POST' && path == '/v1/driver/locations') {
      if (offline) throw http.ClientException('no signal');
      final run = _run(body['runId'] as String);
      if (run == null) return error(404, 'Trip not found.');
      if (run['status'] == 'planned') return error(409, 'Start the trip first.');
      final points = (body['points'] as List).cast<Map<String, Object?>>();
      if (points.length > 120) return error(400, 'points must contain no more than 120 elements');
      if (run['status'] == 'finished') return json({'accepted': 0, 'dropped': points.length});
      locations.addAll(points);
      return json({'accepted': points.length, 'dropped': 0});
    }
    return error(404, 'No route for ${r.method} $path');
  }
}
