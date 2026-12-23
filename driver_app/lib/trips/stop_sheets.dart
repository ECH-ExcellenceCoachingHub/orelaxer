import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../common.dart';
import '../l10n/app_localizations.dart';

/// DLV-007: the customer's 4-digit code proves the hand-over. Pops with the updated trip.
class DeliverSheet extends StatefulWidget {
  const DeliverSheet({super.key, required this.stop});
  final Stop stop;

  @override
  State<DeliverSheet> createState() => _DeliverSheetState();
}

class _DeliverSheetState extends State<DeliverSheet> {
  bool _busy = false;
  String? _error;
  int _attempt = 0;

  Future<void> _submit(String code) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final run = await AppScope.of(context).api.deliver(widget.stop.id, code);
      if (mounted) Navigator.of(context).pop(run);
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = errorMessage(context, e);
          _attempt++;
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    return _SheetFrame(
      children: [
        Text(l.codeTitle, style: theme.textTheme.titleLarge),
        const SizedBox(height: OrxSpace.s1),
        Text('${widget.stop.order.number} · ${widget.stop.order.customerName ?? localPhone(widget.stop.order.contactPhone)}', style: theme.textTheme.bodyMedium),
        const SizedBox(height: OrxSpace.s3),
        Text(l.codeIntro, style: theme.textTheme.bodyLarge),
        const SizedBox(height: OrxSpace.s4),
        if (_error != null) ...[OrxBanner(tone: OrxBannerTone.error, message: _error), const SizedBox(height: OrxSpace.s4)],
        OrxOtpInput(key: ValueKey(_attempt), label: l.codeInput, length: 4, onCompleted: _busy ? null : _submit),
        if (_busy) ...[const SizedBox(height: OrxSpace.s4), Semantics(label: l.checking, child: const LinearProgressIndicator())],
      ],
    );
  }
}

/// DLV-008: why the stop failed. Pops with the updated trip.
class FailSheet extends StatefulWidget {
  const FailSheet({super.key, required this.stop});
  final Stop stop;

  @override
  State<FailSheet> createState() => _FailSheetState();
}

class _FailSheetState extends State<FailSheet> {
  FailReason? _reason;
  final _note = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final l = L.of(context);
    final reason = _reason;
    if (reason == null) return;
    if (reason == FailReason.other && _note.text.trim().length < 3) {
      setState(() => _error = l.failNoteRequired);
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final run = await AppScope.of(context).api.fail(widget.stop.id, reason, note: _note.text);
      if (mounted) Navigator.of(context).pop(run);
    } catch (e) {
      if (mounted) setState(() => _error = errorMessage(context, e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    return _SheetFrame(
      children: [
        Text(l.failTitle, style: theme.textTheme.titleLarge),
        const SizedBox(height: OrxSpace.s1),
        Text(widget.stop.order.number, style: theme.textTheme.bodyMedium),
        const SizedBox(height: OrxSpace.s3),
        if (_error != null) ...[OrxBanner(tone: OrxBannerTone.error, message: _error), const SizedBox(height: OrxSpace.s3)],
        RadioGroup<FailReason>(
          groupValue: _reason,
          onChanged: (r) => setState(() => _reason = r),
          child: Column(children: [for (final r in FailReason.values) RadioListTile<FailReason>(value: r, title: Text(reasonLabel(l, r)), contentPadding: EdgeInsets.zero)]),
        ),
        const SizedBox(height: OrxSpace.s2),
        OrxTextField(label: l.failNote, hint: l.failNoteHint, controller: _note),
        const SizedBox(height: OrxSpace.s4),
        OrxButton(label: l.failSubmit, expand: true, variant: OrxButtonVariant.secondary, loading: _busy, onPressed: _reason == null ? null : _submit),
      ],
    );
  }
}

class _SheetFrame extends StatelessWidget {
  const _SheetFrame({required this.children});
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(OrxSpace.s4),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
        ),
      ),
    );
  }
}
