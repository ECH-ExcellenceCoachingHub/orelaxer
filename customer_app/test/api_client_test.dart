import 'package:flutter_test/flutter_test.dart';
import 'package:orelaxer_customer/api/api_client.dart';
import 'package:orelaxer_customer/api/models.dart';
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
}
