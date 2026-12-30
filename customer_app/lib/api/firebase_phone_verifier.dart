import 'dart:async';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';

import 'phone_verifier.dart';

/// Phone sign-in through Firebase Authentication. Firebase starts on first
/// use, so the app opens normally where it isn't set up (no config file).
/// Only Firebase's ID token is kept; its own session is signed out at once.
class FirebasePhoneVerifier implements PhoneVerifier {
  String? _phone;
  String? _verificationId;
  int? _resendToken;
  PhoneAuthCredential? _instant;

  Future<FirebaseAuth> _auth() async {
    try {
      if (Firebase.apps.isEmpty) await Firebase.initializeApp();
      return FirebaseAuth.instance;
    } catch (e) {
      throw PhoneSignInException(PhoneSignInError.unavailable, code: 'firebase-not-started', detail: '$e');
    }
  }

  @override
  Future<void> send(String e164) async {
    final auth = await _auth();
    final sent = Completer<void>();
    _instant = null;
    await auth.verifyPhoneNumber(
      phoneNumber: e164,
      forceResendingToken: e164 == _phone ? _resendToken : null,
      timeout: const Duration(seconds: 60),
      codeSent: (id, token) {
        _phone = e164;
        _verificationId = id;
        _resendToken = token;
        if (!sent.isCompleted) sent.complete();
      },
      // Android can confirm the number without the customer typing the code.
      verificationCompleted: (credential) {
        _phone = e164;
        _instant = credential;
        if (!sent.isCompleted) sent.complete();
      },
      verificationFailed: (e) {
        if (!sent.isCompleted) sent.completeError(_mapped(e));
      },
      codeAutoRetrievalTimeout: (id) => _verificationId ??= id,
    );
    return sent.future;
  }

  @override
  Future<String> confirm(String code) async {
    final auth = await _auth();
    final id = _verificationId;
    final credential = _instant ?? (id == null ? null : PhoneAuthProvider.credential(verificationId: id, smsCode: code));
    if (credential == null) throw const PhoneSignInException(PhoneSignInError.codeExpired);
    try {
      final result = await auth.signInWithCredential(credential);
      final token = await result.user?.getIdToken();
      await auth.signOut();
      if (token == null) throw const PhoneSignInException(PhoneSignInError.failed);
      return token;
    } on FirebaseAuthException catch (e) {
      throw _mapped(e);
    }
  }

  static PhoneSignInException _mapped(FirebaseAuthException e) => PhoneSignInException(code: e.code, detail: e.message, switch (e.code) {
        'invalid-phone-number' || 'missing-phone-number' => PhoneSignInError.badPhone,
        'invalid-verification-code' || 'missing-verification-code' => PhoneSignInError.wrongCode,
        'session-expired' || 'code-expired' || 'invalid-verification-id' => PhoneSignInError.codeExpired,
        'too-many-requests' => PhoneSignInError.tooMany,
        'quota-exceeded' => PhoneSignInError.smsLimit,
        _ => PhoneSignInError.failed,
      });
}
