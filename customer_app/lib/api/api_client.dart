import 'dart:async';
import 'dart:convert';
import 'dart:io' show Platform;
import 'dart:math';

import 'package:http/http.dart' as http;

import 'models.dart';
import 'phone_verifier.dart';
import 'session.dart';

/// The live ORELAXER API, used by release builds (the Play Store app).
const productionApiUrl = 'https://api.orelaxer.com';

/// Base URL of the ORELAXER API. Set with --dart-define=ORX_API_URL=...
/// (the Android emulator reaches the host computer at http://10.0.2.2:4000).
/// Without it: the live API in release builds, http://localhost:4000 otherwise.
const apiUrlFromEnvironment = String.fromEnvironment('ORX_API_URL', defaultValue: bool.fromEnvironment('dart.vm.product') ? productionApiUrl : 'http://localhost:4000');

class ApiException implements Exception {
  const ApiException(this.status, this.message, [this.body]);

  /// 0 when the API could not be reached.
  final int status;
  final String message;
  final Object? body;

  bool get isNetwork => status == 0;

  @override
  String toString() => 'ApiException($status): $message';
}

/// The session is missing or over; the screen should offer sign-in.
class SignedOutException implements Exception {
  const SignedOutException();
}

/// Talks to the ORELAXER API. Signed-in calls carry the access token; when it
/// has run out, one refresh is shared by every waiting call, and a refused
/// refresh ends the session.
class ApiClient {
  ApiClient({
    required this.session,
    String baseUrl = apiUrlFromEnvironment,
    http.Client? client,
    this.phoneVerifier,
    this.retryDelays = const [Duration(seconds: 2), Duration(seconds: 4)],
  })  : baseUrl = baseUrl.replaceFirst(RegExp(r'/$'), ''),
        _http = client ?? http.Client();

  final Session session;

  /// Firebase phone sign-in, used when the API says SIGN_IN=firebase.
  final PhoneVerifier? phoneVerifier;
  String? _signIn;
  final String baseUrl;
  final http.Client _http;
  Future<bool>? _refreshing;

  /// Language code for product and category names ('en' or 'rw'), sent as
  /// Accept-Language. The app sets it from the language the customer chose.
  String language = 'en';

  /// How long one attempt may take. The API's free hosting sleeps when idle
  /// and takes about 30 seconds to wake, so this is longer than that.
  static const _timeout = Duration(seconds: 45);

  /// Pauses before retrying a request that is safe to repeat (GET, or one
  /// with an Idempotency-Key) when the API can't be reached or answers
  /// 502/503/504 while it wakes up. Other requests are never repeated.
  final List<Duration> retryDelays;

  /* ── Catalogue (public) ─────────────────────────────────────────────── */

  Future<List<Category>> categories() async => [for (final c in await _get('/v1/categories') as List) Category.fromJson(c as Json)];

  /// [newest] lists the most recently added first ("New arrivals").
  Future<ProductPage> products({String? category, String? query, String? store, bool newest = false, int page = 1, int pageSize = 24}) async {
    final qs = {
      'category': ?category,
      'store': ?store,
      if (query != null && query.isNotEmpty) 'q': query,
      if (newest) 'sort': 'new',
      'page': '$page',
      'pageSize': '$pageSize',
    };
    return ProductPage.fromJson(await _get('/v1/products?${Uri(queryParameters: qs).query}') as Json);
  }

  /// null when there is no such product.
  Future<Product?> product(String slug) async {
    try {
      return Product.fromJson(await _get('/v1/products/${Uri.encodeComponent(slug)}') as Json);
    } on ApiException catch (e) {
      if (e.status == 404) return null;
      rethrow;
    }
  }

  /// The stores customers can see, each with at least one product on sale.
  Future<List<Store>> stores() async => [for (final x in await _get('/v1/stores') as List) Store.fromJson(x as Json)];

  /// null when there is no such store (or it's hidden).
  Future<Store?> store(String slug) async {
    try {
      return Store.fromJson(await _get('/v1/stores/${Uri.encodeComponent(slug)}') as Json);
    } on ApiException catch (e) {
      if (e.status == 404) return null;
      rethrow;
    }
  }

  /// Tells the shop where to send notifications. Signed in, the phone is linked to the account
  /// for order updates; signed out (also right after signing out) it is unlinked.
  Future<void> registerDevice({required String token, required String language, required bool orderUpdates, String platform = 'android'}) async {
    final body = {'token': token, 'platform': platform, 'language': language, 'orderUpdates': orderUpdates};
    if (session.signedIn) {
      await _authed('POST', '/v1/me/devices', body: body);
    } else {
      await _send('POST', '/v1/devices', body: body);
    }
  }

  /// New products, and when signed in this customer's order updates. Newest first.
  Future<List<InboxItem>> inbox() async {
    final raw = session.signedIn ? await _authed('GET', '/v1/me/notifications') : await _get('/v1/notifications');
    return [for (final x in raw as List) InboxItem.fromJson(x as Json)];
  }

  Future<List<DeliveryZone>> deliveryZones() async => [for (final z in await _get('/v1/delivery-zones') as List) DeliveryZone.fromJson(z as Json)];

  Future<PublicSettings> settings() async => PublicSettings.fromJson(await _get('/v1/settings') as Json);

  /* ── Sign-in ────────────────────────────────────────────────────────── */

  /// Returns the normalised phone and how long until a new code may be sent.
  /// "sms" (the API sends codes) or "firebase". Asked once per launch.
  Future<String> signInMethod() async {
    if (_signIn != null) return _signIn!;
    try {
      return _signIn = (await _send('GET', '/v1/auth/methods') as Json)['signIn'] as String? ?? 'sms';
    } on ApiException catch (e) {
      if (e.status == 404) return _signIn = 'sms'; // an API from before Firebase sign-in
      rethrow;
    }
  }

  PhoneVerifier get _verifier => phoneVerifier ?? (throw const PhoneSignInException(PhoneSignInError.unavailable));

  /// Firebase allows a new code after this long.
  static const firebaseResendSeconds = 60;

  Future<({String phone, int resendInSeconds})> requestCode(String phone) async {
    if (await signInMethod() == 'firebase') {
      final e164 = toRwandaE164(phone);
      if (e164 == null) throw const PhoneSignInException(PhoneSignInError.badPhone);
      _report('send-start', phone: e164);
      try {
        await _verifier.send(e164);
      } on PhoneSignInException catch (e) {
        _report('send-failed', phone: e164, error: e);
        rethrow;
      }
      _report('code-sent', phone: e164);
      return (phone: e164, resendInSeconds: firebaseResendSeconds);
    }
    final j = await _send('POST', '/v1/auth/otp/request', body: {'phone': phone}) as Json;
    return (phone: j['phone'] as String, resendInSeconds: j['resendInSeconds'] as int);
  }

  Future<void> verifyCode(String phone, String code) async {
    final Json j;
    if (await signInMethod() == 'firebase') {
      final String idToken;
      try {
        idToken = await _verifier.confirm(code);
      } on PhoneSignInException catch (e) {
        _report('confirm-failed', phone: phone, error: e);
        rethrow;
      }
      j = await _send('POST', '/v1/auth/firebase', body: {'idToken': idToken}) as Json;
    } else {
      j = await _send('POST', '/v1/auth/otp/verify', body: {'phone': phone, 'code': code}) as Json;
    }
    await session.saveTokens(j);
    session.signedInAs(User.fromJson(j['user'] as Json));
  }

  /// Tells the API how a Firebase sign-in step went, so failures on
  /// customers' phones appear in its logs. Never waits and never fails.
  void _report(String step, {String? phone, PhoneSignInException? error}) {
    final code = error?.code;
    final detail = error?.detail;
    final message = detail == null || detail.isEmpty ? null : (detail.length > 300 ? detail.substring(0, 300) : detail);
    final body = {
      'step': step,
      'phone': ?phone,
      'code': ?(code != null && RegExp(r'^[\w.-]{1,80}$').hasMatch(code) ? code : null),
      'message': ?message,
      'platform': Platform.operatingSystem,
    };
    unawaited(
      _http
          .post(Uri.parse('$baseUrl/v1/auth/report'), headers: {'content-type': 'application/json'}, body: jsonEncode(body))
          .then<void>((_) {}, onError: (_) {}),
    );
  }

  Future<void> saveName(String name) async {
    final j = await _authed('PATCH', '/v1/me', body: {'name': name.trim()}) as Json;
    session.signedInAs(User.fromJson(j));
  }

  /// At launch: swap a stored refresh token for a session, if there is one.
  Future<void> restore() async {
    final stored = await session.store.read();
    if (stored == null) {
      await session.signOut();
      return;
    }
    try {
      if (!await _refresh()) return;
      session.signedInAs(User.fromJson(await _authed('GET', '/v1/me') as Json));
    } on ApiException {
      // Offline at launch: keep the stored token and try again on the next call.
      session.offline();
    } on SignedOutException {
      // _refresh already ended the session.
    }
  }

  Future<void> signOut() async {
    final refresh = await session.store.read();
    if (refresh != null) {
      try {
        await _send('POST', '/v1/auth/logout', body: {'refreshToken': refresh});
      } on ApiException {
        // Signing out locally is what matters; the server session expires on its own.
      }
    }
    await session.signOut();
  }

  /// Deletes the account on the server, then forgets the session here.
  Future<void> deleteAccount() async {
    await _authed('DELETE', '/v1/me');
    await session.signOut();
  }

  /* ── Basket, checkout, orders, payments ─────────────────────────────── */

  Future<Basket> basket() async => Basket.fromJson(await _authed('GET', '/v1/basket') as Json);

  Future<Basket> setQuantity(String productId, int quantity) async =>
      Basket.fromJson(await _authed('PUT', '/v1/basket/items/${Uri.encodeComponent(productId)}', body: {'quantity': quantity}) as Json);

  /// The same [idempotencyKey] for retries of one checkout places one order.
  Future<Order> checkout({required String zoneId, required String address, String? contactPhone, String? note, required String idempotencyKey}) async {
    final body = {
      'zoneId': zoneId,
      'address': address,
      if (contactPhone != null && contactPhone.isNotEmpty) 'contactPhone': contactPhone,
      if (note != null && note.isNotEmpty) 'note': note,
    };
    return Order.fromJson(await _authed('POST', '/v1/checkout', body: body, headers: {'Idempotency-Key': idempotencyKey}) as Json);
  }

  Future<List<Order>> orders() async => [for (final o in await _authed('GET', '/v1/orders') as List) Order.fromJson(o as Json)];

  /// null when the order isn't theirs or doesn't exist.
  /// A paid order's delivery; null when it isn't theirs or there is nothing to track.
  Future<Tracking?> tracking(String orderId) async {
    try {
      return Tracking.fromJson(await _authed('GET', '/v1/orders/${Uri.encodeComponent(orderId)}/tracking') as Json);
    } on ApiException catch (e) {
      if (e.status == 404 || e.status == 400 || e.status == 409) return null;
      rethrow;
    }
  }

  Future<Order?> order(String id) async {
    try {
      return Order.fromJson(await _authed('GET', '/v1/orders/${Uri.encodeComponent(id)}') as Json);
    } on ApiException catch (e) {
      if (e.status == 404 || e.status == 400) return null;
      rethrow;
    }
  }

  Future<Order> cancelOrder(String id) async => Order.fromJson(await _authed('POST', '/v1/orders/${Uri.encodeComponent(id)}/cancel') as Json);

  Future<Payment> startPayment(String orderId, {required PaymentMethod method, required String phone}) async =>
      Payment.fromJson(await _authed('POST', '/v1/orders/${Uri.encodeComponent(orderId)}/payments', body: {'method': method.wire, 'phone': phone}) as Json);

  /// Asks the provider for news on a payment.
  Future<Payment> checkPayment(String paymentId) async => Payment.fromJson(await _authed('POST', '/v1/payments/${Uri.encodeComponent(paymentId)}/refresh') as Json);

  /* ── Weekly baskets ─────────────────────────────────────────────────── */

  Future<List<RecurringBasket>> recurringBaskets() async =>
      [for (final b in await _authed('GET', '/v1/recurring-baskets') as List) RecurringBasket.fromJson(b as Json)];

  /// null when the basket isn't theirs or doesn't exist.
  Future<RecurringBasket?> recurringBasket(String id) async {
    try {
      return RecurringBasket.fromJson(await _authed('GET', '/v1/recurring-baskets/${Uri.encodeComponent(id)}') as Json);
    } on ApiException catch (e) {
      if (e.status == 404 || e.status == 400) return null;
      rethrow;
    }
  }

  Future<RecurringBasket> createRecurringBasket(RecurringBasketInput input) async =>
      RecurringBasket.fromJson(await _authed('POST', '/v1/recurring-baskets', body: input.toJson()) as Json);

  Future<RecurringBasket> updateRecurringBasket(String id, RecurringBasketInput input) async =>
      RecurringBasket.fromJson(await _authed('PATCH', '/v1/recurring-baskets/${Uri.encodeComponent(id)}', body: input.toJson()) as Json);

  /// No delivery before [until] ("2027-01-15", Kigali).
  Future<RecurringBasket> pauseRecurringBasket(String id, String until) async =>
      RecurringBasket.fromJson(await _authed('POST', '/v1/recurring-baskets/${Uri.encodeComponent(id)}/pause', body: {'until': until}) as Json);

  Future<RecurringBasket> resumeRecurringBasket(String id) async =>
      RecurringBasket.fromJson(await _authed('POST', '/v1/recurring-baskets/${Uri.encodeComponent(id)}/resume') as Json);

  Future<RecurringBasket> cancelRecurringBasket(String id, {String? reason}) async => RecurringBasket.fromJson(
        await _authed('POST', '/v1/recurring-baskets/${Uri.encodeComponent(id)}/cancel', body: {if (reason != null && reason.isNotEmpty) 'reason': reason}) as Json,
      );

  /// Changes the items of one upcoming delivery only.
  Future<RecurringBasket> setDeliveryItems(String deliveryId, Map<String, int> items) async => RecurringBasket.fromJson(
        await _authed('PUT', '/v1/recurring-deliveries/${Uri.encodeComponent(deliveryId)}/items', body: {'items': RecurringBasketInput.itemsJson(items)}) as Json,
      );

  Future<RecurringBasket> skipDelivery(String deliveryId) async =>
      RecurringBasket.fromJson(await _authed('POST', '/v1/recurring-deliveries/${Uri.encodeComponent(deliveryId)}/skip') as Json);

  /* ── Plumbing ───────────────────────────────────────────────────────── */

  Future<Object?> _get(String path) => _send('GET', path);

  Future<Object?> _authed(String method, String path, {Object? body, Map<String, String> headers = const {}}) async {
    if (!session.hasFreshAccess && !await _refresh()) throw const SignedOutException();
    try {
      return await _send(method, path, body: body, headers: {...headers, 'authorization': 'Bearer ${session.accessToken}'});
    } on ApiException catch (e) {
      if (e.status != 401) rethrow;
      // The token was refused (revoked, or the clock is off): refresh once and retry.
      if (!await _refresh()) throw const SignedOutException();
      try {
        return await _send(method, path, body: body, headers: {...headers, 'authorization': 'Bearer ${session.accessToken}'});
      } on ApiException catch (e) {
        if (e.status == 401) {
          await session.signOut(ended: true);
          throw const SignedOutException();
        }
        rethrow;
      }
    }
  }

  /// One refresh at a time. false when there is no session (or it just ended).
  Future<bool> _refresh() => _refreshing ??= _doRefresh().whenComplete(() => _refreshing = null);

  Future<bool> _doRefresh() async {
    final stored = await session.store.read();
    if (stored == null) return false;
    try {
      await session.saveTokens(await _send('POST', '/v1/auth/refresh', body: {'refreshToken': stored}) as Json);
      return true;
    } on ApiException catch (e) {
      if (e.status == 401) {
        await session.signOut(ended: session.signedIn || session.state == SessionState.restoring);
        return false;
      }
      rethrow; // offline, or 409 from a refresh racing in another process: let the caller retry later
    }
  }

  Future<Object?> _send(String method, String path, {Object? body, Map<String, String> headers = const {}}) async {
    final repeatable = method == 'GET' || headers.keys.any((k) => k.toLowerCase() == 'idempotency-key');
    for (var attempt = 0; ; attempt++) {
      try {
        return await _sendOnce(method, path, body: body, headers: headers);
      } on ApiException catch (e) {
        final waking = e.isNetwork || e.status == 502 || e.status == 503 || e.status == 504;
        if (!repeatable || !waking || attempt >= retryDelays.length) rethrow;
        await Future<void>.delayed(retryDelays[attempt]);
      }
    }
  }

  Future<Object?> _sendOnce(String method, String path, {Object? body, Map<String, String> headers = const {}}) async {
    final request = http.Request(method, Uri.parse('$baseUrl$path'))
      ..headers.addAll({
        'accept': 'application/json',
        'accept-language': language,
        if (body != null) 'content-type': 'application/json',
        ...headers,
      });
    if (body != null) request.body = jsonEncode(body);

    final http.Response res;
    try {
      res = await http.Response.fromStream(await _http.send(request).timeout(_timeout));
    } on Exception {
      throw const ApiException(0, "We couldn't reach the shop. Check your connection and try again.");
    }
    final decoded = res.body.isEmpty ? null : _tryDecode(res.body);
    if (res.statusCode >= 200 && res.statusCode < 300) return decoded;
    throw ApiException(res.statusCode, _messageOf(decoded), decoded);
  }

  static Object? _tryDecode(String s) {
    try {
      return jsonDecode(s);
    } on FormatException {
      return null;
    }
  }

  static String _messageOf(Object? body) {
    if (body is Map && body['message'] != null) {
      final m = body['message'];
      if (m is String) return m;
      if (m is List && m.isNotEmpty && m.first is String) return m.first as String;
    }
    return 'Something went wrong. Please try again.';
  }
}

/// Random v4 UUID for Idempotency-Key headers.
String newIdempotencyKey([Random? random]) {
  final r = random ?? Random.secure();
  final b = List<int>.generate(16, (_) => r.nextInt(256));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  final h = b.map((x) => x.toRadixString(16).padLeft(2, '0')).join();
  return '${h.substring(0, 8)}-${h.substring(8, 12)}-${h.substring(12, 16)}-${h.substring(16, 20)}-${h.substring(20)}';
}
