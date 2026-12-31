import 'dart:async';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';

/// Whether the phone lets the app show notifications.
enum PushPermission {
  /// Not asked yet (Android 13 and later ask once).
  notAsked,
  granted,

  /// Refused; only the phone's settings can turn them back on.
  denied,

  /// Firebase isn't set up in this build, so there are no notifications.
  unavailable,
}

/// A notification as the app sees it: its text and what it opens.
class PushMessage {
  const PushMessage({this.title, this.body, this.data = const {}});
  final String? title, body;
  final Map<String, String> data;

  /// A product announcement opens the product.
  String? get productSlug => data['type'] == 'product' ? data['slug'] : null;

  /// An order update opens the order.
  String? get orderId => data['type'] == 'order' ? data['orderId'] : null;
}

/// Push notifications (Firebase Cloud Messaging), behind an interface so tests can fake them.
abstract class PushService {
  Future<PushPermission> permission();
  Future<PushPermission> requestPermission();
  Future<String?> token();
  Stream<String> get tokenRefresh;
  Future<void> subscribe(String topic);
  Future<void> unsubscribe(String topic);

  /// Arrives while the app is open; phones don't show these themselves.
  Stream<PushMessage> get foreground;

  /// Tapped in the notification shade while the app was in the background.
  Stream<PushMessage> get opened;

  /// Tapped while the app was closed, so it started the app.
  Future<PushMessage?> initial();
}

/// The real thing. Firebase starts on first use; where it isn't set up the app
/// works as before, just without notifications.
class FirebasePushService implements PushService {
  FirebaseMessaging? _messaging;
  bool _failed = false;

  Future<FirebaseMessaging?> _fm() async {
    if (_messaging != null || _failed) return _messaging;
    try {
      if (Firebase.apps.isEmpty) await Firebase.initializeApp();
      return _messaging = FirebaseMessaging.instance;
    } catch (_) {
      _failed = true;
      return null;
    }
  }

  static PushPermission _of(AuthorizationStatus s) => switch (s) {
    AuthorizationStatus.authorized || AuthorizationStatus.provisional => PushPermission.granted,
    AuthorizationStatus.denied || AuthorizationStatus.deniedPermanently => PushPermission.denied,
    AuthorizationStatus.notDetermined => PushPermission.notAsked,
  };

  static PushMessage _message(RemoteMessage m) =>
      PushMessage(title: m.notification?.title, body: m.notification?.body, data: {for (final e in m.data.entries) e.key: '${e.value}'});

  @override
  Future<PushPermission> permission() async {
    final fm = await _fm();
    if (fm == null) return PushPermission.unavailable;
    return _of((await fm.getNotificationSettings()).authorizationStatus);
  }

  @override
  Future<PushPermission> requestPermission() async {
    final fm = await _fm();
    if (fm == null) return PushPermission.unavailable;
    return _of((await fm.requestPermission()).authorizationStatus);
  }

  // Registration tokens, which the API sends to through the Firebase Admin SDK.
  // firebase_messaging 17 deprecates them in favour of register()/onRegistered
  // (installation IDs, a different send path); move both sides together.
  @override
  Future<String?> token() async {
    try {
      // ignore: deprecated_member_use
      return await (await _fm())?.getToken();
    } catch (_) {
      return null; // no network or no Play services: try again next launch
    }
  }

  @override
  // ignore: deprecated_member_use
  Stream<String> get tokenRefresh => _later((fm) => fm.onTokenRefresh);

  @override
  Future<void> subscribe(String topic) async => (await _fm())?.subscribeToTopic(topic);

  @override
  Future<void> unsubscribe(String topic) async => (await _fm())?.unsubscribeFromTopic(topic);

  @override
  Stream<PushMessage> get foreground => _later((_) => FirebaseMessaging.onMessage.map(_message));

  @override
  Stream<PushMessage> get opened => _later((_) => FirebaseMessaging.onMessageOpenedApp.map(_message));

  @override
  Future<PushMessage?> initial() async {
    final m = await (await _fm())?.getInitialMessage();
    return m == null ? null : _message(m);
  }

  /// A stream that starts once Firebase has, and stays empty where it can't.
  Stream<T> _later<T>(Stream<T> Function(FirebaseMessaging fm) of) async* {
    final fm = await _fm();
    if (fm != null) yield* of(fm);
  }
}

/// No notifications at all: for tests and builds without Firebase.
class NoPushService implements PushService {
  const NoPushService();
  @override
  Future<PushPermission> permission() async => PushPermission.unavailable;
  @override
  Future<PushPermission> requestPermission() async => PushPermission.unavailable;
  @override
  Future<String?> token() async => null;
  @override
  Stream<String> get tokenRefresh => const Stream.empty();
  @override
  Future<void> subscribe(String topic) async {}
  @override
  Future<void> unsubscribe(String topic) async {}
  @override
  Stream<PushMessage> get foreground => const Stream.empty();
  @override
  Stream<PushMessage> get opened => const Stream.empty();
  @override
  Future<PushMessage?> initial() async => null;
}
