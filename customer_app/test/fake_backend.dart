import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

/// An in-memory ORELAXER API for widget tests. It follows the real API's
/// rules where screens depend on them: rotating refresh tokens, a basket per
/// user, checkout that empties the basket, payments that stay pending until
/// checked (a payer number ending in 0 is declined, as with the dev gateway).
class FakeBackend {
  FakeBackend({this.accessTtlSeconds = 900});

  final int accessTtlSeconds;
  final requests = <String>[];

  final categories = [
    {'id': 'c1', 'slug': 'pantry', 'name': 'Pantry', 'sortOrder': 1},
    {'id': 'c2', 'slug': 'dairy-eggs', 'name': 'Dairy & eggs', 'sortOrder': 2},
  ];
  final products = <Map<String, Object?>>[
    _p('p1', 'rice-5kg', 'Rice', '5 kg', 7500, 'pantry'),
    _p('p2', 'cooking-oil', 'Cooking oil', '3 L', 8000, 'pantry'),
    _p('p3', 'eggs', 'Eggs', 'tray of 30', 4500, 'dairy-eggs'),
    _p('p4', 'fresh-milk', 'Fresh milk', '1 L', 800, 'dairy-eggs', inStock: false),
  ];
  final zones = [
    {'id': 'z1', 'name': 'Kigali: Gasabo', 'feeRwf': 1500},
    {'id': 'z2', 'name': 'Kigali: Kicukiro', 'feeRwf': 2000},
  ];

  String? lastCode;
  String? userName;
  final basket = <String, int>{};
  final orders = <Map<String, Object?>>[];
  final _refresh = <String, bool>{}; // token -> still valid
  final _access = <String>{};
  int _n = 0;

  static Map<String, Object?> _p(String id, String slug, String name, String unit, int price, String cat, {bool inStock = true}) =>
      {'id': id, 'slug': slug, 'name': name, 'description': null, 'unit': unit, 'priceRwf': price, 'imageUrl': null, 'inStock': inStock, 'categorySlug': cat};

  /// Forget every access token, as if they had all expired.
  void expireAccessTokens() => _access.clear();

  /// End every session, as an admin or a reuse detection would.
  void revokeAll() {
    _access.clear();
    _refresh.updateAll((_, _) => false);
  }

  http.Client get client => MockClient(_handle);

  Future<http.Response> _handle(http.Request r) async {
    final path = r.url.path;
    requests.add('${r.method} $path');
    final body = r.body.isEmpty ? const <String, Object?>{} : jsonDecode(r.body) as Map<String, Object?>;
    final authed = _access.contains(r.headers['authorization']?.replaceFirst('Bearer ', ''));

    http.Response json(Object? data, [int status = 200]) => http.Response(jsonEncode(data), status, headers: {'content-type': 'application/json'});
    http.Response error(int status, String message) => json({'statusCode': status, 'message': message}, status);

    // Public
    if (r.method == 'GET' && path == '/v1/categories') return json(categories);
    if (r.method == 'GET' && path == '/v1/delivery-zones') return json(zones);
    if (r.method == 'GET' && path == '/v1/products') {
      final q = r.url.queryParameters;
      var items = products.where((p) => q['category'] == null || p['categorySlug'] == q['category']);
      if (q['q'] != null) items = items.where((p) => (p['name'] as String).toLowerCase().contains(q['q']!.toLowerCase()));
      final list = items.toList();
      return json({'items': list, 'total': list.length, 'page': 1, 'pageSize': 24});
    }
    if (r.method == 'GET' && path.startsWith('/v1/products/')) {
      final slug = path.split('/').last;
      final p = products.where((p) => p['slug'] == slug);
      return p.isEmpty ? error(404, 'Not found') : json(p.first);
    }

    // Auth
    if (path == '/v1/auth/otp/request') {
      lastCode = '123456';
      return json({'phone': '+250788123456', 'expiresInSeconds': 300, 'resendInSeconds': 60});
    }
    if (path == '/v1/auth/otp/verify') {
      if (body['code'] != lastCode) return error(401, 'That code is not right. Check the SMS and try again.');
      return json({..._issue(), 'user': _user(), 'needsOnboarding': userName == null});
    }
    if (path == '/v1/auth/refresh') {
      final t = body['refreshToken'] as String?;
      if (_refresh[t] != true) return error(401, 'Your session has ended. Sign in again.');
      _refresh[t!] = false;
      return json(_issue());
    }
    if (path == '/v1/auth/logout') {
      _refresh[body['refreshToken'] as String] = false;
      return http.Response('', 204);
    }

    if (!authed) return error(401, 'Sign in to continue.');

    if (path == '/v1/me' && r.method == 'GET') return json(_user());
    if (path == '/v1/me' && r.method == 'PATCH') {
      userName = body['name'] as String?;
      return json(_user());
    }
    if (path == '/v1/basket' && r.method == 'GET') return json(_basket());
    if (path.startsWith('/v1/basket/items/')) {
      final id = path.split('/').last;
      final q = body['quantity'] as int;
      if (q == 0) {
        basket.remove(id);
      } else {
        basket[id] = q;
      }
      return json(_basket());
    }
    if (path == '/v1/checkout') {
      if (basket.isEmpty) return error(400, 'Your basket is empty.');
      final zone = zones.firstWhere((z) => z['id'] == body['zoneId']);
      final lines = [
        for (final e in basket.entries)
          () {
            final p = products.firstWhere((p) => p['id'] == e.key);
            return {'productId': e.key, 'productName': p['name'], 'unit': p['unit'], 'unitPriceRwf': p['priceRwf'], 'quantity': e.value, 'lineTotalRwf': (p['priceRwf'] as int) * e.value};
          }(),
      ];
      final subtotal = lines.fold<int>(0, (n, l) => n + (l['lineTotalRwf'] as int));
      final order = <String, Object?>{
        'id': 'o${orders.length + 1}',
        'number': 'ORX-00000${orders.length + 1}',
        'status': 'placed',
        'paymentStatus': 'unpaid',
        'deliveryStatus': 'not_scheduled',
        'subtotalRwf': subtotal,
        'deliveryFeeRwf': zone['feeRwf'],
        'totalRwf': subtotal + (zone['feeRwf'] as int),
        'zoneName': zone['name'],
        'address': body['address'],
        'contactPhone': '+250788123456',
        'note': null,
        'createdAt': DateTime.utc(2026, 12, 22, 9, 30).toIso8601String(),
        'lines': lines,
        'payments': <Map<String, Object?>>[],
      };
      orders.insert(0, order);
      basket.clear();
      return json(order, 201);
    }
    if (path == '/v1/orders') return json(orders);
    final orderMatch = RegExp(r'^/v1/orders/([^/]+)(/cancel|/payments)?$').firstMatch(path);
    if (orderMatch != null) {
      final found = orders.where((o) => o['id'] == orderMatch.group(1));
      if (found.isEmpty) return error(404, 'Not found');
      final o = found.first;
      switch (orderMatch.group(2)) {
        case '/cancel':
          o['status'] = 'cancelled';
          o['deliveryStatus'] = 'cancelled';
          return json(o);
        case '/payments':
          final payment = {
            'id': 'pay${++_n}',
            'method': body['method'],
            'amountRwf': o['totalRwf'],
            'status': 'pending',
            'payerPhone': '+250 78* *** ${(body['phone'] as String).substring((body['phone'] as String).length - 3)}',
            'failureReason': null,
            'createdAt': DateTime.utc(2026, 12, 22, 9, 31).toIso8601String(),
            'paidAt': null,
            '_phone': body['phone'],
          };
          (o['payments'] as List).insert(0, payment);
          o['paymentStatus'] = 'pending';
          return json(_public(payment), 201);
      }
      return json({...o, 'payments': [for (final p in o['payments'] as List) _public(p as Map<String, Object?>)]});
    }
    final pay = RegExp(r'^/v1/payments/([^/]+)/refresh$').firstMatch(path);
    if (pay != null) {
      for (final o in orders) {
        for (final p in (o['payments'] as List).cast<Map<String, Object?>>()) {
          if (p['id'] != pay.group(1)) continue;
          if (p['status'] == 'pending') {
            final declined = (p['_phone'] as String).endsWith('0');
            p['status'] = declined ? 'failed' : 'paid';
            p['failureReason'] = declined ? 'The payment was not approved.' : null;
            o['paymentStatus'] = p['status'];
          }
          return json(_public(p));
        }
      }
      return error(404, 'Not found');
    }
    return error(404, 'No route ${r.method} $path');
  }

  Map<String, Object?> _public(Map<String, Object?> p) => {...p}..remove('_phone');

  Map<String, Object?> _issue() {
    final access = 'at${++_n}';
    final refresh = 'rt${++_n}';
    _access.add(access);
    _refresh[refresh] = true;
    return {'accessToken': access, 'accessTokenExpiresIn': accessTtlSeconds, 'refreshToken': refresh, 'refreshTokenExpiresAt': '2027-01-21T00:00:00.000Z'};
  }

  Map<String, Object?> _user() => {'id': 'u1', 'phone': '+250788123456', 'name': userName, 'email': null, 'role': 'customer', 'preferredLanguage': 'en', 'createdAt': '2026-12-22T00:00:00.000Z'};

  Map<String, Object?> _basket() {
    final lines = [
      for (final e in basket.entries)
        () {
          final p = products.firstWhere((p) => p['id'] == e.key);
          return {
            'productId': e.key,
            'slug': p['slug'],
            'name': p['name'],
            'unit': p['unit'],
            'imageUrl': null,
            'unitPriceRwf': p['priceRwf'],
            'quantity': e.value,
            'lineTotalRwf': (p['priceRwf'] as int) * e.value,
            'available': p['inStock'],
          };
        }(),
    ];
    return {
      'lines': lines,
      'subtotalRwf': lines.fold<int>(0, (n, l) => n + (l['lineTotalRwf'] as int)),
      'itemCount': lines.fold<int>(0, (n, l) => n + (l['quantity'] as int)),
      'readyForCheckout': lines.isNotEmpty && lines.every((l) => l['available'] == true),
    };
  }
}
