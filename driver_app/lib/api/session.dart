import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'models.dart';

/// Where the refresh token lives between launches. The access token is only
/// ever held in memory.
abstract interface class TokenStore {
  Future<String?> read();
  Future<void> write(String refreshToken);
  Future<void> clear();
}

/// Keychain on iOS, Keystore-backed storage on Android.
class SecureTokenStore implements TokenStore {
  SecureTokenStore([FlutterSecureStorage? storage]) : _storage = storage ?? const FlutterSecureStorage();
  final FlutterSecureStorage _storage;
  static const _key = 'orx_driver_refresh_token';

  @override
  Future<String?> read() => _storage.read(key: _key);
  @override
  Future<void> write(String refreshToken) => _storage.write(key: _key, value: refreshToken);
  @override
  Future<void> clear() => _storage.delete(key: _key);
}

class MemoryTokenStore implements TokenStore {
  MemoryTokenStore([this._token]);
  String? _token;
  @override
  Future<String?> read() async => _token;
  @override
  Future<void> write(String refreshToken) async => _token = refreshToken;
  @override
  Future<void> clear() async => _token = null;
}

enum SessionState { restoring, signedOut, signedIn }

/// Who is signed in. Screens listen to this; ApiClient keeps it up to date.
class Session extends ChangeNotifier {
  Session(this.store);
  final TokenStore store;

  SessionState state = SessionState.restoring;
  DriverUser? user;

  /// True after the API ended the session, until the next sign-in.
  bool ended = false;

  String? accessToken;
  DateTime? accessExpiresAt;

  bool get signedIn => state == SessionState.signedIn;

  /// Usable for at least another 30 s.
  bool get hasFreshAccess => accessToken != null && accessExpiresAt != null && DateTime.now().isBefore(accessExpiresAt!.subtract(const Duration(seconds: 30)));

  Future<void> saveTokens(Json tokens) async {
    accessToken = tokens['accessToken'] as String;
    accessExpiresAt = DateTime.now().add(Duration(seconds: tokens['accessTokenExpiresIn'] as int));
    await store.write(tokens['refreshToken'] as String);
  }

  void signedInAs(DriverUser u) {
    user = u;
    ended = false;
    state = SessionState.signedIn;
    notifyListeners();
  }

  /// Couldn't reach the API at launch: keep the stored token for a later retry.
  void offline() {
    state = SessionState.signedOut;
    notifyListeners();
  }

  Future<void> signOut({bool ended = false}) async {
    accessToken = null;
    accessExpiresAt = null;
    user = null;
    this.ended = ended;
    state = SessionState.signedOut;
    await store.clear();
    notifyListeners();
  }
}
