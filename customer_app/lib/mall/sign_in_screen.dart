import 'dart:async';

import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';

enum _Step { phone, code, name }

/// Phone → SMS code → name (first time only). Pops with true once signed in.
/// The website's /sign-in is the same flow.
class SignInScreen extends StatefulWidget {
  const SignInScreen({super.key});

  @override
  State<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends State<SignInScreen> {
  _Step _step = _Step.phone;
  final _phoneInput = TextEditingController();
  final _name = TextEditingController();
  String _phone = '';
  bool _busy = false;
  String? _error;
  int _attempt = 0;
  DateTime _resendAt = DateTime.now();
  Timer? _tick;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Signed in already but never gave a name: go straight to that step.
    if (_step == _Step.phone && AppScope.of(context).session.needsName) _step = _Step.name;
  }

  @override
  void dispose() {
    _phoneInput.dispose();
    _name.dispose();
    _tick?.cancel();
    super.dispose();
  }

  Future<void> _run(Future<void> Function() action) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await action();
    } catch (e) {
      if (mounted) setState(() => _error = errorMessage(context, e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _sendCode(String phone) => _run(() async {
        final res = await AppScope.of(context).api.requestCode(phone);
        setState(() {
          _phone = res.phone;
          _step = _Step.code;
          _attempt++;
          _resendAt = DateTime.now().add(Duration(seconds: res.resendInSeconds));
        });
        _tick?.cancel();
        _tick = Timer.periodic(const Duration(seconds: 1), (t) {
          if (!mounted || DateTime.now().isAfter(_resendAt)) t.cancel();
          if (mounted) setState(() {});
        });
      });

  Future<void> _verify(String code) => _run(() async {
        final scope = AppScope.of(context);
        try {
          await scope.api.verifyCode(_phone, code);
        } catch (_) {
          setState(() => _attempt++); // clears the boxes
          rethrow;
        }
        if (!mounted) return;
        if (scope.session.needsName) {
          setState(() => _step = _Step.name);
        } else {
          Navigator.of(context).pop(true);
        }
      });

  Future<void> _saveName() {
    final l = L.of(context);
    if (_name.text.trim().length < 2) {
      setState(() => _error = l.nameRequired);
      return Future.value();
    }
    return _run(() async {
      await AppScope.of(context).api.saveName(_name.text);
      if (mounted) Navigator.of(context).pop(true);
    });
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final ended = AppScope.of(context).session.ended;
    final wait = _resendAt.difference(DateTime.now()).inSeconds + 1;
    return Scaffold(
      appBar: AppBar(title: Text(l.signIn)),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(OrxSpace.s4),
          children: [
            Text(_step == _Step.name ? l.nameTitle : l.signInTitle, style: theme.textTheme.titleLarge),
            const SizedBox(height: OrxSpace.s1),
            Text(_step == _Step.name ? l.nameIntro : l.signInIntro, style: theme.textTheme.bodyLarge?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            const SizedBox(height: OrxSpace.s6),
            if (ended && _step == _Step.phone) ...[OrxBanner(tone: OrxBannerTone.warning, message: l.sessionEnded), const SizedBox(height: OrxSpace.s4)],
            if (_error != null) ...[OrxBanner(tone: OrxBannerTone.error, message: _error), const SizedBox(height: OrxSpace.s4)],
            ...switch (_step) {
              _Step.phone => [
                  OrxTextField(label: l.phone, hint: l.phoneHint, controller: _phoneInput, keyboardType: TextInputType.phone, autofillHints: const [AutofillHints.telephoneNumber]),
                  const SizedBox(height: OrxSpace.s6),
                  OrxButton(label: l.sendCode, expand: true, loading: _busy, onPressed: () => _sendCode(_phoneInput.text)),
                ],
              _Step.code => [
                  Text(l.codeSentTo(localPhone(_phone)), style: theme.textTheme.bodyLarge),
                  const SizedBox(height: OrxSpace.s4),
                  OrxOtpInput(key: ValueKey(_attempt), label: l.codeLabel, onCompleted: _busy ? null : _verify),
                  if (_busy) const Padding(padding: EdgeInsets.only(top: OrxSpace.s4), child: LinearProgressIndicator()),
                  const SizedBox(height: OrxSpace.s4),
                  Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    children: [
                      TextButton(onPressed: _busy ? null : () => setState(() => _step = _Step.phone), child: Text(l.changeNumber)),
                      TextButton(
                        onPressed: _busy || wait > 0 ? null : () => _sendCode(_phone),
                        child: Text(wait > 0 ? l.resendIn(wait) : l.resendCode),
                      ),
                    ],
                  ),
                ],
              _Step.name => [
                  OrxTextField(label: l.yourName, controller: _name, autofillHints: const [AutofillHints.name]),
                  const SizedBox(height: OrxSpace.s6),
                  OrxButton(label: l.saveContinue, expand: true, loading: _busy, onPressed: _saveName),
                ],
            },
          ],
        ),
      ),
    );
  }
}
