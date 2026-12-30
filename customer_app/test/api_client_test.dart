import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:orelaxer_customer/api/api_client.dart';
import 'package:orelaxer_customer/api/models.dart';
import 'package:orelaxer_customer/api/phone_verifier.dart';
import 'package:orelaxer_customer/api/session.dart';
import 'package:orx_ui/orx_ui.dart';

import 'fake_backend.dart';

Future<(FakeBackend, ApiClient)> signedIn() async {
  final backend = FakeBackend();
  final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: backend.client);
  await api.requestCode('0788123456');
  await api.verifyCode('+250788123456', backend.lastCode!);
  return (backend, api);
}

void main() {
  test('sign-in keeps the refresh token in the store, the access token in memory', () async {
    final (_, api) = await signedIn();
    expect(api.session.signedIn, isTrue);
    expect(await api.session.store.read(), startsWith('rt'));
    expect(api.session.accessToken, startsWith('at'));
  });

  test('an expired access token is refreshed once for calls made together', () async {
    final (backend, api) = await signedIn();
    backend.expireAccessTokens();
    api.session.accessExpiresAt = DateTime.now().subtract(const Duration(minutes: 1));

    await Future.wait([api.basket(), api.orders(), api.basket()]);
    expect(backend.requests.where((r) => r == 'POST /v1/auth/refresh'), hasLength(1));
    expect(api.session.signedIn, isTrue);
  });

  test('a refused access token is refreshed and the call retried', () async {
    final (backend, api) = await signedIn();
    backend.expireAccessTokens(); // the app still thinks its token is fresh
    expect((await api.basket()).lines, isEmpty);
    expect(backend.requests.where((r) => r == 'POST /v1/auth/refresh'), hasLength(1));
  });

  test('a session the API ended signs out and is marked as ended', () async {
    final (backend, api) = await signedIn();
    backend.revokeAll();
    await expectLater(api.basket(), throwsA(isA<SignedOutException>()));
    expect(api.session.signedIn, isFalse);
    expect(api.session.ended, isTrue);
    expect(await api.session.store.read(), isNull);
  });

  test('restore picks up a stored session at launch', () async {
    final (backend, first) = await signedIn();
    final api = ApiClient(session: Session(MemoryTokenStore(await first.session.store.read())), baseUrl: 'http://api.test', client: backend.client);
    await api.restore();
    expect(api.session.signedIn, isTrue);
    expect(api.session.user?.phone, '+250788123456');
  });

  test('restore without a stored token is simply signed out', () async {
    final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: FakeBackend().client);
    await api.restore();
    expect(api.session.state, SessionState.signedOut);
    expect(api.session.ended, isFalse);
  });

  test('statuses arrive as the shared enums, kept separate', () async {
    final (_, api) = await signedIn();
    await api.setQuantity('p1', 2);
    final order = await api.checkout(zoneId: 'z1', address: 'KG 11 Ave, house 24', idempotencyKey: newIdempotencyKey());
    expect(order.status, OrderStatus.placed);
    expect(order.paymentStatus, PaymentStatus.unpaid);
    expect(order.deliveryStatus, DeliveryStatus.notScheduled);
    expect(order.totalRwf, 2 * 7500 + 1500);
  });

  test('helpers', () {
    expect(newIdempotencyKey(), matches(RegExp(r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')));
    expect(PaymentMethod.guess('0788 123 456'), PaymentMethod.mtnMomo);
    expect(PaymentMethod.guess('+250 732 000 111'), PaymentMethod.airtelMoney);
    expect(PaymentMethod.guess('0612'), isNull);
    expect(localPhone('+250788123456'), '0788 123 456');
  });

  group('while the API wakes up', () {
    (ApiClient, List<String>) sleepy(int failures, {int status = 503}) {
      final seen = <String>[];
      final client = MockClient((req) async {
        if (req.url.path == '/v1/auth/methods') return http.Response('{"signIn":"sms"}', 200);
        seen.add('${req.method} ${req.url.path} ${req.headers['Idempotency-Key'] ?? ''}'.trim());
        if (seen.length <= failures) return http.Response('', status);
        return http.Response(req.url.path == '/v1/categories' ? '[]' : '{}', 200);
      });
      final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: client, retryDelays: const [Duration.zero, Duration.zero]);
      return (api, seen);
    }

    test('a read is tried again and succeeds once the API answers', () async {
      final (api, seen) = sleepy(2);
      expect(await api.categories(), isEmpty);
      expect(seen, hasLength(3));
    });

    test('a read gives up after two retries', () async {
      final (api, seen) = sleepy(5, status: 502);
      await expectLater(api.categories(), throwsA(isA<ApiException>().having((e) => e.status, 'status', 502)));
      expect(seen, hasLength(3));
    });

    test('a client error is not retried', () async {
      final (api, seen) = sleepy(5, status: 404);
      await expectLater(api.categories(), throwsA(isA<ApiException>()));
      expect(seen, hasLength(1));
    });

    test('a request that is not safe to repeat is sent once', () async {
      final (api, seen) = sleepy(5);
      await expectLater(api.requestCode('0788123456'), throwsA(isA<ApiException>()));
      expect(seen, hasLength(1));
    });

    test('checkout with an idempotency key is retried with the same key', () async {
      final (api, seen) = sleepy(1);
      await api.session.saveTokens({'accessToken': 'a', 'accessTokenExpiresIn': 900, 'refreshToken': 'r'});
      try {
        await api.checkout(zoneId: 'z', address: 'Kigali', idempotencyKey: 'key-1');
      } on Object {
        // The fake answer is not a full order; only the requests matter here.
      }
      expect(seen, ['POST /v1/checkout key-1', 'POST /v1/checkout key-1']);
    });
  });

  group('Firebase sign-in reports', () {
    (ApiClient, List<Map<String, dynamic>>) firebaseApi(PhoneVerifier verifier) {
      final reports = <Map<String, dynamic>>[];
      final client = MockClient((r) async {
        if (r.url.path == '/v1/auth/methods') return http.Response('{"signIn":"firebase"}', 200);
        if (r.url.path == '/v1/auth/report') {
          reports.add(jsonDecode(r.body) as Map<String, dynamic>);
          return http.Response('', 204);
        }
        return http.Response('{}', 404);
      });
      return (ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: client, phoneVerifier: verifier, retryDelays: const []), reports);
    }

    test('a code that was sent is reported', () async {
      final (api, reports) = firebaseApi(_Verifier());
      await api.requestCode('0731234567');
      await pumpEventQueue();
      expect([for (final r in reports) r['step']], ['send-start', 'code-sent']);
      expect(reports.last['phone'], '+250731234567');
    });

    test("Firebase's own error code reaches the API", () async {
      final (api, reports) = firebaseApi(_Verifier(fail: const PhoneSignInException(PhoneSignInError.failed, code: 'invalid-app-credential', detail: 'The app is not authorized.')));
      await expectLater(api.requestCode('0788123456'), throwsA(isA<PhoneSignInException>()));
      await pumpEventQueue();
      expect(reports.last, containsPair('step', 'send-failed'));
      expect(reports.last, containsPair('code', 'invalid-app-credential'));
      expect(reports.last, containsPair('message', 'The app is not authorized.'));
    });

    test('a report the API refuses does not stop sign-in', () async {
      final client = MockClient((r) async => r.url.path == '/v1/auth/methods' ? http.Response('{"signIn":"firebase"}', 200) : http.Response('down', 503));
      final api = ApiClient(session: Session(MemoryTokenStore()), baseUrl: 'http://api.test', client: client, phoneVerifier: _Verifier(), retryDelays: const []);
      expect((await api.requestCode('0788123456')).phone, '+250788123456');
    });
  });
}

class _Verifier implements PhoneVerifier {
  _Verifier({this.fail});
  final PhoneSignInException? fail;

  @override
  Future<void> send(String e164) async {
    if (fail != null) throw fail!;
  }

  @override
  Future<String> confirm(String code) async => 'token';
}
