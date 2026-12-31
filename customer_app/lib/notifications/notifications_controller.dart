import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import 'push_service.dart';

/// What the customer chose, kept between launches.
class NotificationPrefs {
  const NotificationPrefs({this.newProducts = true, this.orderUpdates = true, this.asked = false, this.seenUntil});

  final bool newProducts, orderUpdates;

  /// We showed our own "turn on notifications?" step (asked once, after the first order).
  final bool asked;

  /// Inbox items up to here have been seen; newer ones count as unread.
  final DateTime? seenUntil;

  NotificationPrefs copyWith({bool? newProducts, bool? orderUpdates, bool? asked, DateTime? seenUntil}) => NotificationPrefs(
    newProducts: newProducts ?? this.newProducts,
    orderUpdates: orderUpdates ?? this.orderUpdates,
    asked: asked ?? this.asked,
    seenUntil: seenUntil ?? this.seenUntil,
  );

  Map<String, Object?> toJson() => {'newProducts': newProducts, 'orderUpdates': orderUpdates, 'asked': asked, 'seenUntil': seenUntil?.toIso8601String()};

  factory NotificationPrefs.fromJson(Map<String, dynamic> j) => NotificationPrefs(
    newProducts: j['newProducts'] as bool? ?? true,
    orderUpdates: j['orderUpdates'] as bool? ?? true,
    asked: j['asked'] as bool? ?? false,
    seenUntil: DateTime.tryParse(j['seenUntil'] as String? ?? ''),
  );
}

abstract class NotificationPrefsStore {
  Future<NotificationPrefs> read();
  Future<void> write(NotificationPrefs prefs);
}

class SecureNotificationPrefsStore implements NotificationPrefsStore {
  SecureNotificationPrefsStore([FlutterSecureStorage? storage]) : _storage = storage ?? const FlutterSecureStorage();
  final FlutterSecureStorage _storage;
  static const _key = 'orx_notifications';

  @override
  Future<NotificationPrefs> read() async {
    try {
      final raw = await _storage.read(key: _key);
      return raw == null ? const NotificationPrefs() : NotificationPrefs.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return const NotificationPrefs();
    }
  }

  @override
  Future<void> write(NotificationPrefs prefs) => _storage.write(key: _key, value: jsonEncode(prefs.toJson()));
}

class MemoryNotificationPrefsStore implements NotificationPrefsStore {
  MemoryNotificationPrefsStore([this.prefs = const NotificationPrefs()]);
  NotificationPrefs prefs;
  @override
  Future<NotificationPrefs> read() async => prefs;
  @override
  Future<void> write(NotificationPrefs p) async => prefs = p;
}

/// Topic for new-product announcements in one language; matches the API's productsTopic().
String productsTopic(String language) => 'new-products-${language == 'rw' ? 'rw' : 'en'}';

/// Keeps the phone's notification setup in step with the account, the language and
/// the customer's choices, and counts unread inbox items. Never throws: notifications
/// are a bonus, so a failure here must not get in the way of shopping.
class NotificationsController extends ChangeNotifier {
  NotificationsController({required this.api, required this.push, required NotificationPrefsStore store}) : _store = store;

  final ApiClient api;
  final PushService push;
  final NotificationPrefsStore _store;

  NotificationPrefs _prefs = const NotificationPrefs();
  NotificationPrefs get prefs => _prefs;

  PushPermission _permission = PushPermission.unavailable;
  PushPermission get permission => _permission;

  List<InboxItem>? _inbox;
  List<InboxItem>? get inbox => _inbox;

  /// Inbox items newer than the last visit.
  int get unread => (_inbox ?? const []).where((i) => _prefs.seenUntil == null || i.createdAt.isAfter(_prefs.seenUntil!)).length;

  /// Called when a notification is tapped; the app opens what it points to.
  void Function(PushMessage message)? onOpen;

  /// Called when one arrives while the app is open, to show it in the app.
  void Function(PushMessage message)? onForeground;

  final _subs = <StreamSubscription<Object?>>[];
  String? _synced;
  bool _started = false;
  bool? _wasSignedIn;

  Future<void> start() async {
    if (_started) return;
    _started = true;
    _prefs = await _store.read();
    _permission = await _safe(push.permission, PushPermission.unavailable);
    notifyListeners();
    api.session.addListener(_sessionChanged);
    _wasSignedIn = api.session.signedIn;
    _subs
      ..add(push.tokenRefresh.listen((_) => sync(force: true)))
      ..add(push.foreground.listen((m) {
        onForeground?.call(m);
        unawaited(refreshInbox());
      }))
      ..add(push.opened.listen((m) => onOpen?.call(m)));
    final first = await _safe(push.initial, null);
    if (first != null) onOpen?.call(first);
    await sync();
    unawaited(refreshInbox());
  }

  void _sessionChanged() {
    final signedIn = api.session.signedIn;
    if (signedIn == _wasSignedIn) return;
    _wasSignedIn = signedIn;
    // Signed in: link this phone to the account. Signed out: unlink it.
    unawaited(sync());
    _inbox = null;
    unawaited(refreshInbox());
  }

  /// Registers the phone and its topics with the current choices. Cheap to call often.
  Future<void> sync({bool force = false}) async {
    if (_permission != PushPermission.granted) return;
    final token = await push.token();
    if (token == null) return;
    final language = api.language;
    final key = [token, language, api.session.signedIn, _prefs.orderUpdates, _prefs.newProducts].join('|');
    if (!force && key == _synced) return;
    try {
      await api.registerDevice(token: token, language: language, orderUpdates: _prefs.orderUpdates);
      for (final lang in const ['en', 'rw']) {
        if (_prefs.newProducts && lang == (language == 'rw' ? 'rw' : 'en')) {
          await push.subscribe(productsTopic(lang));
        } else {
          await push.unsubscribe(productsTopic(lang));
        }
      }
      _synced = key;
    } catch (_) {
      // Offline, or the shop is waking up: the next launch or change tries again.
    }
  }

  /// Whether to offer our own "turn on notifications?" step now (once, after the first order).
  bool get shouldAsk => !_prefs.asked && _permission == PushPermission.notAsked;

  /// The customer said not now: don't ask again unprompted.
  Future<void> declineAsk() => _save(_prefs.copyWith(asked: true));

  /// Asks the phone for permission, then registers.
  Future<PushPermission> enable() async {
    await _save(_prefs.copyWith(asked: true));
    _permission = await _safe(push.requestPermission, PushPermission.unavailable);
    notifyListeners();
    await sync(force: true);
    return _permission;
  }

  Future<void> setNewProducts(bool on) async {
    await _save(_prefs.copyWith(newProducts: on));
    await sync();
  }

  Future<void> setOrderUpdates(bool on) async {
    await _save(_prefs.copyWith(orderUpdates: on));
    await sync();
  }

  /// Checks the phone's setting again (the customer may have changed it there).
  Future<void> recheckPermission() async {
    final p = await _safe(push.permission, _permission);
    if (p == _permission) return;
    _permission = p;
    notifyListeners();
    await sync(force: true);
  }

  Future<void> refreshInbox() async {
    try {
      _inbox = await api.inbox();
      notifyListeners();
    } catch (_) {
      // The bell just shows no count.
    }
  }

  /// The inbox was opened: everything in it now counts as seen.
  Future<void> markSeen() async {
    final newest = _inbox?.firstOrNull?.createdAt;
    if (newest == null || (_prefs.seenUntil != null && !newest.isAfter(_prefs.seenUntil!))) return;
    await _save(_prefs.copyWith(seenUntil: newest));
  }

  Future<void> _save(NotificationPrefs p) async {
    _prefs = p;
    notifyListeners();
    try {
      await _store.write(p);
    } catch (_) {}
  }

  static Future<T> _safe<T>(Future<T> Function() f, T fallback) async {
    try {
      return await f();
    } catch (_) {
      return fallback;
    }
  }

  @override
  void dispose() {
    api.session.removeListener(_sessionChanged);
    for (final s in _subs) {
      s.cancel();
    }
    super.dispose();
  }
}
