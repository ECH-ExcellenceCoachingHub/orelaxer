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
    _p('p1', 'rice-5kg', 'Rice', '5 kg', 7500, 'pantry', nameRw: 'Umuceri'),
    _p('p2', 'cooking-oil', 'Cooking oil', '3 L', 8000, 'pantry'),
    _p('p3', 'eggs', 'Eggs', 'tray of 30', 4500, 'dairy-eggs'),
    _p('p4', 'fresh-milk', 'Fresh milk', '1 L', 800, 'dairy-eggs', inStock: false),
    // Other sizes of Cooking oil (p2).
    _p('p5', 'cooking-oil-1l', 'Cooking oil', '1 L', 3000, 'pantry', parentId: 'p2', inStock: false),
    _p('p6', 'cooking-oil-5l', 'Cooking oil', '5 L', 12500, 'pantry', parentId: 'p2'),
  ];
  final zones = [
    {'id': 'z1', 'name': 'Kigali: Gasabo', 'feeRwf': 1500, 'deliveryDays': [2, 5]},
    {'id': 'z2', 'name': 'Kigali: Kicukiro', 'feeRwf': 2000, 'deliveryDays': <int>[]},
  ];
  final settings = <String, Object?>{'weeklyBasketsEnabled': true, 'recurringCutoffHours': 48, 'supportPhone': null, 'supportWhatsapp': null, 'supportEmail': null};

  /// Weekly baskets, in the API's response shape (with `next` and `past`).
  final recurring = <Map<String, Object?>>[];

  String? lastCode;
  String? userName;
  final basket = <String, int>{};
  final orders = <Map<String, Object?>>[];

  /// GET /v1/auth/methods: "sms" (codes from this API) or "firebase".
  String signIn = 'sms';
  bool accountDeleted = false;

  /// GET /v1/stores, in the API's shape. Products name theirs under 'store'.
  final stores = <Map<String, Object?>>[];

  /// Extra photos and video by product slug, as GET /v1/products/{slug} sends them.
  final media = <String, List<Map<String, Object?>>>{};

  /// Announcements everyone sees in the inbox, newest first.
  final announcements = <Map<String, Object?>>[];

  /// Order updates for the signed-in customer, newest first.
  final orderUpdates = <Map<String, Object?>>[];

  /// Each POST to /v1/devices or /v1/me/devices: the body, plus 'signedIn'.
  final devices = <Map<String, Object?>>[];

  /// What GET /v1/orders/{id}/tracking answers, by order id; a missing entry is 404.
  final tracking = <String, Map<String, Object?>>{};
  final _refresh = <String, bool>{}; // token -> still valid
  final _access = <String>{};
  int _n = 0;

  static Map<String, Object?> _p(String id, String slug, String name, String unit, int price, String cat, {bool inStock = true, String? nameRw, String? parentId}) => {
    'id': id,
    'parentId': ?parentId,
    'slug': slug,
    'name': name,
    'nameRw': ?nameRw,
    'description': null,
    'unit': unit,
    'priceRwf': price,
    'imageUrl': null,
    'inStock': inStock,
    'categorySlug': cat,
  };

  /// Accept-Language of the most recent request.
  String? lastLanguage;

  /// A product as the API sends it: the Kinyarwanda name when asked for and set.
  /// With every size of its family, cheapest first, like the API.
  Map<String, Object?> _shown(Map<String, Object?> p, String? language) {
    final main = p['parentId'] ?? p['id'];
    final family = products.where((o) => o['id'] == main || o['parentId'] == main).toList()
      ..sort((a, b) => (a['priceRwf'] as int).compareTo(b['priceRwf'] as int));
    return {
      ...p,
      'name': language == 'rw' && p['nameRw'] != null ? p['nameRw'] : p['name'],
      'sizes': [
        for (final s in family) {'id': s['id'], 'slug': s['slug'], 'unit': s['unit'], 'priceRwf': s['priceRwf'], 'inStock': s['inStock']},
      ],
    }
      ..remove('nameRw')
      ..remove('parentId');
  }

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
    lastLanguage = r.headers['accept-language'];
    final body = r.body.isEmpty ? const <String, Object?>{} : jsonDecode(r.body) as Map<String, Object?>;
    final authed = _access.contains(r.headers['authorization']?.replaceFirst('Bearer ', ''));

    http.Response json(Object? data, [int status = 200]) => http.Response(jsonEncode(data), status, headers: {'content-type': 'application/json'});
    http.Response error(int status, String message) => json({'statusCode': status, 'message': message}, status);

    // Public
    if (r.method == 'GET' && path == '/v1/categories') return json(categories);
    if (r.method == 'GET' && path == '/v1/delivery-zones') return json(zones);
    if (r.method == 'GET' && path == '/v1/settings') return json(settings);
    if (r.method == 'GET' && path == '/v1/stores') return json(stores);
    if (r.method == 'GET' && path.startsWith('/v1/stores/')) {
      final found = stores.where((x) => x['slug'] == path.split('/').last);
      return found.isEmpty ? error(404, 'Store not found') : json(found.first);
    }
    if (r.method == 'POST' && (path == '/v1/devices' || path == '/v1/me/devices')) {
      if (path == '/v1/me/devices' && !authed) return error(401, 'Sign in');
      devices.add({...body, 'signedIn': path == '/v1/me/devices'});
      return http.Response('', 204);
    }
    if (r.method == 'GET' && path == '/v1/notifications') return json(announcements);
    if (r.method == 'GET' && path == '/v1/me/notifications') {
      if (!authed) return error(401, 'Sign in');
      final all = [...announcements, ...orderUpdates]..sort((a, b) => (b['createdAt'] as String).compareTo(a['createdAt'] as String));
      return json(all);
    }
    if (r.method == 'GET' && path == '/v1/products') {
      final q = r.url.queryParameters;
      // One entry per product: sizes come inside their main product.
      var items = products.where(
        (p) =>
            p['parentId'] == null &&
            (q['category'] == null || p['categorySlug'] == q['category']) &&
            (q['store'] == null || (p['store'] as Map?)?['slug'] == q['store']),
      );
      // Newest first: the fixtures list oldest first.
      if (q['sort'] == 'new') items = items.toList().reversed;
      // Like the API: search matches the English and the Kinyarwanda name.
      if (q['q'] != null) {
        final term = q['q']!.toLowerCase();
        items = items.where((p) => [p['name'], p['nameRw']].any((n) => n is String && n.toLowerCase().contains(term)));
      }
      final list = [for (final p in items) _shown(p, lastLanguage)];
      return json({'items': list, 'total': list.length, 'page': 1, 'pageSize': 24});
    }
    if (r.method == 'GET' && path.startsWith('/v1/products/')) {
      final slug = path.split('/').last;
      final p = products.where((p) => p['slug'] == slug);
      return p.isEmpty ? error(404, 'Not found') : json({..._shown(p.first, lastLanguage), 'media': media[slug] ?? const []});
    }

    // Auth
    if (path == '/v1/auth/methods') return json({'signIn': signIn, 'firebaseProjectId': signIn == 'firebase' ? 'orelaxer' : null});
    if (path == '/v1/auth/firebase') {
      if (signIn != 'firebase') return error(404, 'This way of signing in is turned off.');
      if (body['idToken'] != 'firebase:+250788123456') return error(401, 'That sign-in has expired or could not be checked.');
      return json({..._issue(), 'user': _user(), 'needsOnboarding': userName == null});
    }
    if (path == '/v1/auth/otp/request') {
      if (signIn != 'sms') return error(404, 'This way of signing in is turned off.');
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
    if (path == '/v1/me' && r.method == 'DELETE') {
      if (orders.any((o) => o['paymentStatus'] == 'paid' && o['deliveryStatus'] != 'delivered')) {
        return error(409, 'You have a payment in progress or an order on its way. You can delete your account once it has been delivered.');
      }
      accountDeleted = true;
      userName = null;
      return http.Response('', 204);
    }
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
    final weekly = _weekly(r.method, path, body);
    if (weekly != null) return json(weekly.$1, weekly.$2);
    if (path.contains('recurring')) return error(404, 'Repeating basket not found.');
    if (path == '/v1/orders') return json(orders);
    final track = RegExp(r'^/v1/orders/([^/]+)/tracking$').firstMatch(path);
    if (track != null) {
      final t = tracking[track.group(1)];
      return t == null ? error(404, 'Not found') : json(t);
    }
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

  /* ── Weekly baskets: a simple schedule; the next delivery is always 2027-01-01 or later. ── */

  List<Map<String, Object?>> recurringLines(Map<String, int> items) => [
        for (final e in items.entries)
          () {
            final p = products.firstWhere((p) => p['id'] == e.key);
            return {
              'productId': e.key,
              'slug': p['slug'],
              'name': p['name'],
              'unit': p['unit'],
              'priceRwf': p['priceRwf'],
              'imageUrl': null,
              'available': p['inStock'],
              'quantity': e.value,
              'lineTotalRwf': (p['priceRwf'] as int) * e.value,
            };
          }(),
      ];

  Map<String, Object?> recurringDelivery(String id, String date, Map<String, int> items, int fee,
      {String status = 'upcoming', bool editable = true, bool customised = false, String? reason, Map<String, Object?>? order}) {
    final lines = recurringLines(items);
    final subtotal = lines.where((l) => l['available'] == true).fold<int>(0, (n, l) => n + (l['lineTotalRwf'] as int));
    return {
      'id': id,
      'deliveryDate': date,
      'cutoffAt': DateTime.parse('${date}T00:00:00Z').subtract(const Duration(hours: 50)).toIso8601String(),
      'editable': editable,
      'status': status,
      'customised': customised,
      'reason': reason,
      'leftOut': <String>[],
      'items': lines,
      'estimate': {'subtotalRwf': subtotal, 'deliveryFeeRwf': fee, 'totalRwf': subtotal + fee},
      'order': order,
    };
  }

  /// Adds a basket as the API would return it.
  Map<String, Object?> addRecurring({required String name, required int day, required Map<String, int> items, String zoneId = 'z1', List<Map<String, Object?>> past = const []}) {
    final zone = zones.firstWhere((z) => z['id'] == zoneId);
    final id = 'rb${recurring.length + 1}';
    final b = <String, Object?>{
      'id': id,
      'name': name,
      'frequency': 'weekly',
      'deliveryDay': day,
      'zone': zone,
      'address': 'KG 11 Ave, house 24',
      'contactPhone': '+250788123456',
      'note': null,
      'status': 'active',
      'pausedUntil': null,
      'cancelledAt': null,
      'createdAt': '2026-12-22T09:00:00.000Z',
      'items': recurringLines(items),
      '_items': items,
      'next': recurringDelivery('${id}d${++_n}', '2027-01-01', items, zone['feeRwf'] as int),
      'past': past,
    };
    recurring.add(b);
    return b;
  }

  Map<String, Object?> _rb(Map<String, Object?> b) => {...b}..remove('_items');

  (Object?, int)? _weekly(String method, String path, Map<String, Object?> body) {
    if (path == '/v1/recurring-baskets' && method == 'GET') return ([for (final b in recurring) _rb(b)], 200);
    Map<String, int> items(Object? list) => {for (final i in (list as List).cast<Map<String, Object?>>()) i['productId'] as String: i['quantity'] as int};
    if (path == '/v1/recurring-baskets' && method == 'POST') {
      final b = addRecurring(name: body['name'] as String, day: body['deliveryDay'] as int, items: items(body['items']), zoneId: body['zoneId'] as String);
      b['frequency'] = body['frequency'];
      b['address'] = body['address'];
      return (_rb(b), 201);
    }
    final m = RegExp(r'^/v1/recurring-baskets/([^/]+)(/pause|/resume|/cancel)?$').firstMatch(path);
    if (m != null) {
      final found = recurring.where((b) => b['id'] == m.group(1));
      if (found.isEmpty) return null;
      final b = found.first;
      final fee = (b['zone'] as Map)['feeRwf'] as int;
      switch ((method, m.group(2))) {
        case ('PATCH', null):
          for (final k in ['name', 'frequency', 'deliveryDay', 'address', 'note']) {
            if (body.containsKey(k)) b[k] = body[k];
          }
          if (body['items'] != null) {
            b['_items'] = items(body['items']);
            b['items'] = recurringLines(b['_items'] as Map<String, int>);
            final next = b['next'] as Map<String, Object?>;
            b['next'] = recurringDelivery(next['id'] as String, next['deliveryDate'] as String, b['_items'] as Map<String, int>, fee);
          }
        case ('POST', '/pause'):
          b['status'] = 'paused';
          b['pausedUntil'] = body['until'];
          b['next'] = recurringDelivery('${b['id']}d${++_n}', '2027-02-05', b['_items'] as Map<String, int>, fee);
        case ('POST', '/resume'):
          b['status'] = 'active';
          b['pausedUntil'] = null;
          b['next'] = recurringDelivery('${b['id']}d${++_n}', '2027-01-01', b['_items'] as Map<String, int>, fee);
        case ('POST', '/cancel'):
          b['status'] = 'cancelled';
          b['cancelledAt'] = '2026-12-22T10:00:00.000Z';
          b['next'] = null;
      }
      return (_rb(b), 200);
    }
    final d = RegExp(r'^/v1/recurring-deliveries/([^/]+)/(items|skip)$').firstMatch(path);
    if (d != null) {
      final found = recurring.where((b) => (b['next'] as Map?)?['id'] == d.group(1));
      if (found.isEmpty) return null;
      final b = found.first;
      final fee = (b['zone'] as Map)['feeRwf'] as int;
      final next = b['next'] as Map<String, Object?>;
      if (d.group(2) == 'items') {
        b['next'] = recurringDelivery(next['id'] as String, next['deliveryDate'] as String, items(body['items']), fee, customised: true);
      } else {
        b['past'] = [
          {...next, 'status': 'skipped', 'reason': 'customer', 'editable': false},
          ...b['past'] as List,
        ];
        b['next'] = recurringDelivery('${b['id']}d${++_n}', '2027-01-08', b['_items'] as Map<String, int>, fee);
      }
      return (_rb(b), 200);
    }
    return null;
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
