import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'models.dart';
import 'phone_verifier.dart';
import 'session.dart';

/// Base URL of the ORELAXER API. Set with --dart-define=ORX_API_URL=...
/// (the Android emulator reaches the host computer at http://10.0.2.2:4000).
const apiUrlFromEnvironment = String.fromEnvironment('ORX_API_URL', defaultValue: 'http://localhost:4000');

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

/// The session is missing or over; the app shows sign-in.
class SignedOutException implements Exception {
  const SignedOutException();
}

/// Talks to the ORELAXER API for a driver. Signed-in calls carry the access
/// token; when it has run out, one refresh is shared by every waiting call,
/// and a refused refresh ends the session. The transport matches the
/// customer app's client.
class ApiClient {
  ApiClient({required this.session, String baseUrl = apiUrlFromEnvironment, http.Client? client, this.phoneVerifier})
      : baseUrl = baseUrl.replaceFirst(RegExp(r'/$'), ''),
        _http = client ?? http.Client();

  final Session session;

  /// Firebase phone sign-in, used when the API says SIGN_IN=firebase.
  final PhoneVerifier? phoneVerifier;
  String? _signIn;
  final String baseUrl;
  final http.Client _http;
  Future<bool>? _refreshing;

  static const _timeout = Duration(seconds: 15);

  /* ── Sign-in ────────────────────────────────────────────────────────── */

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
      await _verifier.send(e164);
      return (phone: e164, resendInSeconds: firebaseResendSeconds);
    }
    final j = await _send('POST', '/v1/auth/otp/request', body: {'phone': phone}) as Json;
    return (phone: j['phone'] as String, resendInSeconds: j['resendInSeconds'] as int);
  }

  Future<void> verifyCode(String phone, String code) async {
    final Json j;
    if (await signInMethod() == 'firebase') {
      final idToken = await _verifier.confirm(code);
      j = await _send('POST', '/v1/auth/firebase', body: {'idToken': idToken}) as Json;
    } else {
      j = await _send('POST', '/v1/auth/otp/verify', body: {'phone': phone, 'code': code}) as Json;
    }
    await session.saveTokens(j);
    session.signedInAs(DriverUser.fromJson(j['user'] as Json));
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
      session.signedInAs(DriverUser.fromJson(await _authed('GET', '/v1/me') as Json));
    } on ApiException {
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

  /* ── Trips and stops ────────────────────────────────────────────────── */

  /// Trips on the road now and those planned for the next 7 days.
  Future<List<Run>> runs() async => [for (final r in await _authed('GET', '/v1/driver/runs') as List) Run.fromJson(r as Json)];

  Future<Run> run(String id) async => Run.fromJson(await _authed('GET', '/v1/driver/runs/${_id(id)}') as Json);

  /// Texts each customer their delivery code. Safe to repeat.
  Future<Run> startRun(String id) async => Run.fromJson(await _authed('POST', '/v1/driver/runs/${_id(id)}/start') as Json);

  Future<Run> finishRun(String id) async => Run.fromJson(await _authed('POST', '/v1/driver/runs/${_id(id)}/finish') as Json);

  Future<Run> arrive(String stopId) async => Run.fromJson(await _authed('POST', '/v1/driver/stops/${_id(stopId)}/arrive') as Json);

  /// The customer's 4-digit code is the proof of delivery.
  Future<Run> deliver(String stopId, String code) async =>
      Run.fromJson(await _authed('POST', '/v1/driver/stops/${_id(stopId)}/deliver', body: {'code': code}) as Json);

  Future<Run> fail(String stopId, FailReason reason, {String? note}) async => Run.fromJson(
        await _authed('POST', '/v1/driver/stops/${_id(stopId)}/fail', body: {'reason': reason.wire, if (note != null && note.trim().isNotEmpty) 'note': note.trim()}) as Json,
      );

  /// Up to 120 points per call. Points outside the trip are dropped by the API.
  Future<({int accepted, int dropped})> sendLocations(String runId, List<GpsFix> points) async {
    final j = await _authed('POST', '/v1/driver/locations', body: {'runId': runId, 'points': [for (final p in points) p.toJson()]}) as Json;
    return (accepted: j['accepted'] as int, dropped: j['dropped'] as int);
  }

  static String _id(String id) => Uri.encodeComponent(id);

  /* ── Transport ──────────────────────────────────────────────────────── */

  Future<Object?> _authed(String method, String path, {Object? body}) async {
    if (!session.hasFreshAccess && !await _refresh()) throw const SignedOutException();
    try {
      return await _send(method, path, body: body, headers: {'authorization': 'Bearer ${session.accessToken}'});
    } on ApiException catch (e) {
      if (e.status != 401) rethrow;
      if (!await _refresh()) throw const SignedOutException();
      try {
        return await _send(method, path, body: body, headers: {'authorization': 'Bearer ${session.accessToken}'});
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
      rethrow;
    }
  }

  Future<Object?> _send(String method, String path, {Object? body, Map<String, String> headers = const {}}) async {
    final request = http.Request(method, Uri.parse('$baseUrl$path'))
      ..headers.addAll({'accept': 'application/json', if (body != null) 'content-type': 'application/json', ...headers});
    if (body != null) request.body = jsonEncode(body);

    final http.Response res;
    try {
      res = await http.Response.fromStream(await _http.send(request).timeout(_timeout));
    } on Exception {
      throw const ApiException(0, "We couldn't reach Smart Market. Check your connection and try again.");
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
