/// Firebase phone sign-in, behind an interface so tests can stand in for it.
/// The API decides which sign-in runs (GET /v1/auth/methods).
abstract class PhoneVerifier {
  /// Sends a code by SMS to [e164]. Throws [PhoneSignInException].
  Future<void> send(String e164);

  /// Checks [code] and returns the ID token for POST /v1/auth/firebase.
  Future<String> confirm(String code);
}

enum PhoneSignInError { badPhone, wrongCode, codeExpired, tooMany, smsLimit, unavailable, failed }

class PhoneSignInException implements Exception {
  const PhoneSignInException(this.error, {this.code, this.detail});
  final PhoneSignInError error;

  /// Firebase's own error code and message, for the API's logs.
  final String? code;
  final String? detail;

  @override
  String toString() => 'PhoneSignInException(${error.name})';
}

/// Rwandan mobile numbers as the API reads them (07…, 7…, 2507…, +2507…,
/// with spaces, dashes, dots or brackets). E.164, or null for anything else.
String? toRwandaE164(String input) {
  final digits = input.replaceAll(RegExp(r'[\s\-().]'), '');
  final m = RegExp(r'^(?:\+?250|0)?(7[2389]\d{7})$').firstMatch(digits);
  return m == null ? null : '+250${m.group(1)}';
}
