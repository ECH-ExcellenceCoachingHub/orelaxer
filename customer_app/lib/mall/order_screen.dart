import 'dart:async';

import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../weekly/schedule.dart';
import '../notifications/inbox_screen.dart';
import 'common.dart';
import 'order_tracking.dart';

/// SH-024 order confirmation, SH-025 order details, the payment steps
/// (SH-019 method, SH-020/022 waiting, SH-021 paid, SH-023 failed) and
/// SH-027 cancellation.
class OrderScreen extends StatefulWidget {
  const OrderScreen({super.key, required this.orderId, this.initial, this.justPlaced = false});
  final String orderId;
  final Order? initial;
  final bool justPlaced;

  @override
  State<OrderScreen> createState() => _OrderScreenState();
}

class _OrderScreenState extends State<OrderScreen> with WidgetsBindingObserver {
  static const _pollEvery = Duration(seconds: 5);
  static const _trackEvery = Duration(seconds: 30);

  Order? _order;
  Object? _error;
  bool _loading = false;
  Timer? _poll;
  bool _checking = false;
  Tracking? _tracking;
  Timer? _trackPoll;
  bool _trackLoading = false;

  @override
  void initState() {
    super.initState();
    _order = widget.initial;
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_order == null && !_loading) {
      _reload();
    } else if (_tracked && _tracking == null) {
      _loadTracking();
    }
    _syncPolling();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _poll?.cancel();
    _trackPoll?.cancel();
    super.dispose();
  }

  /// Back from approving on the phone's mobile money prompt: check at once.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed && _pending != null) _check();
    if (state == AppLifecycleState.resumed) {
      _syncPolling();
    } else {
      _poll?.cancel();
      _poll = null;
      _trackPoll?.cancel();
      _trackPoll = null;
    }
  }

  /// Tracking shows once the order is paid and not cancelled, as on the website.
  bool get _tracked {
    final o = _order;
    return o != null && !o.cancelled && o.paymentStatus == PaymentStatus.paid;
  }

  Payment? get _pending {
    final o = _order;
    if (o == null || o.paymentStatus != PaymentStatus.pending || o.payments.isEmpty) return null;
    return o.payments.first.status == PaymentStatus.pending ? o.payments.first : null;
  }

  void _syncPolling() {
    if (_pending != null) {
      _poll ??= Timer.periodic(_pollEvery, (_) => _check());
    } else {
      _poll?.cancel();
      _poll = null;
    }
    // WEB-008: refresh every 30 seconds while the delivery is still moving.
    if (_tracked && (_tracking?.live ?? false)) {
      _trackPoll ??= Timer.periodic(_trackEvery, (_) => _loadTracking());
    } else {
      _trackPoll?.cancel();
      _trackPoll = null;
    }
  }

  void _set(Order o) {
    if (!mounted) return;
    final justPaid = _order?.paymentStatus != PaymentStatus.paid && o.paymentStatus == PaymentStatus.paid;
    setState(() => _order = o);
    // The payment went through: the moment to offer "tell me when it's on its way" (once).
    if (justPaid) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? offerNotifications(context) : null);
    _syncPolling();
    if (_tracked) _loadTracking();
  }

  Future<void> _loadTracking() async {
    if (_trackLoading || !_tracked) return;
    _trackLoading = true;
    try {
      final t = await AppScope.of(context).api.tracking(widget.orderId);
      if (!mounted) return;
      setState(() => _tracking = t);
      _syncPolling();
    } catch (e) {
      // Keep what is shown; the next refresh tries again.
    } finally {
      _trackLoading = false;
    }
  }

  Future<void> _reload() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final o = await AppScope.of(context).api.order(widget.orderId);
      if (!mounted) return;
      if (o == null) {
        setState(() => _error = const ApiException(404, ''));
      } else {
        _set(o);
      }
    } catch (e) {
      if (mounted) setState(() => _error = e);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _check() async {
    final p = _pending;
    if (p == null || _checking) return;
    _checking = true;
    try {
      final next = await AppScope.of(context).api.checkPayment(p.id);
      if (next.status != PaymentStatus.pending) await _reload();
    } catch (e) {
      // Keep waiting; the next tick tries again. A manual check shows the error.
    } finally {
      _checking = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final o = _order;
    return Scaffold(
      appBar: AppBar(title: Text(o?.number ?? l.ordersTitle)),
      body: () {
        if (o == null) {
          if (_error is ApiException && (_error as ApiException).status == 404) return OrxEmptyState(icon: Icons.search_off, title: l.orderNotFound);
          if (_error != null) return ErrorView(error: _error!, onRetry: _reload);
          return const LoadingView();
        }
        return RefreshIndicator(onRefresh: _reload, child: _body(context, o));
      }(),
    );
  }

  Widget _body(BuildContext context, Order o) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final gap = const SizedBox(height: OrxSpace.s4);
    return ListView(
      padding: const EdgeInsets.all(OrxSpace.s4),
      children: [
        Text([l.placedOn(formatDateTime(o.createdAt)), if (o.deliveryDate != null) l.deliveryOn(formatDay(o.deliveryDate!))].join(' · '), style: theme.textTheme.bodySmall),
        const SizedBox(height: OrxSpace.s2),
        OrderChips(order: o),
        gap,
        if (widget.justPlaced && o.paymentStatus == PaymentStatus.unpaid) ...[
          OrxBanner(tone: OrxBannerTone.success, title: l.orderPlaced, message: l.orderPlacedHint),
          gap,
        ],
        if (o.cancelled) ...[OrxBanner(message: l.orderCancelled), gap],
        if (o.paymentStatus == PaymentStatus.paid) ...[OrxBanner(tone: OrxBannerTone.success, title: l.paidTitle, message: l.paidBody), gap],
        if (o.paymentStatus == PaymentStatus.refunded || o.paymentStatus == PaymentStatus.partiallyRefunded) ...[OrxBanner(message: l.refundedTitle), gap],
        if (o.canPay) ...[
          Card(
            child: Padding(
              padding: const EdgeInsets.all(OrxSpace.s4),
              child: _pending != null
                  ? _Pending(payment: _pending!, onCheck: () async {
                      try {
                        final next = await AppScope.of(context).api.checkPayment(_pending!.id);
                        if (next.status != PaymentStatus.pending) await _reload();
                      } catch (e) {
                        if (context.mounted) showError(context, e);
                      }
                    })
                  : _PayForm(order: o, onStarted: _reload),
            ),
          ),
          gap,
        ],
        if (_tracked && _tracking != null) ...[OrderTracking(tracking: _tracking!), gap],
        Text(l.items, style: theme.textTheme.titleMedium),
        const Divider(),
        for (final line in o.lines)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: OrxSpace.s2),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(line.productName, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
                      Text('${line.unit} · ${line.quantity} × ${formatRwf(line.unitPriceRwf)}', style: theme.textTheme.bodySmall),
                    ],
                  ),
                ),
                Text(formatRwf(line.lineTotalRwf), style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
              ],
            ),
          ),
        const Divider(),
        AmountRow(label: l.subtotal, value: formatRwf(o.subtotalRwf)),
        AmountRow(label: l.deliveryFeeZone(o.zoneName), value: formatRwf(o.deliveryFeeRwf)),
        AmountRow(label: l.total, value: formatRwf(o.totalRwf), strong: true),
        gap,
        Text(l.deliverTo, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
        Text('${o.address}\n${o.zoneName}', style: theme.textTheme.bodyMedium),
        const SizedBox(height: OrxSpace.s3),
        Text(l.driverWillCall, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
        Text(localPhone(o.contactPhone), style: theme.textTheme.bodyMedium),
        if (o.canCancel) ...[gap, _CancelButton(order: o, onCancelled: _set)],
      ],
    );
  }
}

/// SH-019 method and number, SH-023 failed / expired with retry.
class _PayForm extends StatefulWidget {
  const _PayForm({required this.order, required this.onStarted});
  final Order order;
  final Future<void> Function() onStarted;

  @override
  State<_PayForm> createState() => _PayFormState();
}

class _PayFormState extends State<_PayForm> {
  final _phone = TextEditingController();
  PaymentMethod _method = PaymentMethod.mtnMomo;
  bool _starting = false;
  String? _error;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_phone.text.isEmpty) {
      final phone = AppScope.of(context).session.user?.phone ?? '';
      _phone.text = localPhone(phone);
      _method = PaymentMethod.guess(phone) ?? PaymentMethod.mtnMomo;
    }
  }

  @override
  void dispose() {
    _phone.dispose();
    super.dispose();
  }

  Future<void> _start() async {
    final l = L.of(context);
    if (_phone.text.trim().isEmpty) {
      setState(() => _error = l.payerPhoneRequired);
      return;
    }
    setState(() {
      _starting = true;
      _error = null;
    });
    try {
      await AppScope.of(context).api.startPayment(widget.order.id, method: _method, phone: _phone.text.trim());
      await widget.onStarted();
    } catch (e) {
      if (mounted) setState(() => _error = errorMessage(context, e));
    } finally {
      if (mounted) setState(() => _starting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final o = widget.order;
    final latest = o.payments.isEmpty ? null : o.payments.first;
    final retry = o.paymentStatus != PaymentStatus.unpaid;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(child: Text(l.payTitle, style: theme.textTheme.titleMedium)),
            OrxPrice(amount: o.totalRwf),
          ],
        ),
        const SizedBox(height: OrxSpace.s3),
        if (o.paymentStatus == PaymentStatus.failed)
          OrxBanner(tone: OrxBannerTone.error, title: l.failedTitle, message: latest?.failureReason ?? l.failedBody),
        if (o.paymentStatus == PaymentStatus.expired) OrxBanner(tone: OrxBannerTone.warning, title: l.expiredTitle, message: l.expiredBody),
        if (_error != null) OrxBanner(tone: OrxBannerTone.error, message: _error),
        if (retry || _error != null) const SizedBox(height: OrxSpace.s3),
        SegmentedButton<PaymentMethod>(
          segments: [
            ButtonSegment(value: PaymentMethod.mtnMomo, label: Text(l.mtn)),
            ButtonSegment(value: PaymentMethod.airtelMoney, label: Text(l.airtel)),
          ],
          selected: {_method},
          onSelectionChanged: (s) => setState(() => _method = s.first),
        ),
        const SizedBox(height: OrxSpace.s3),
        OrxTextField(
          label: l.payerPhone,
          helper: l.payerPhoneHint,
          controller: _phone,
          keyboardType: TextInputType.phone,
          autofillHints: const [AutofillHints.telephoneNumber],
          onChanged: (v) {
            final m = PaymentMethod.guess(v);
            if (m != null && m != _method) setState(() => _method = m);
          },
        ),
        const SizedBox(height: OrxSpace.s4),
        OrxButton(
          label: retry ? l.tryAgainAmount(formatRwf(o.totalRwf)) : l.payAmount(formatRwf(o.totalRwf)),
          expand: true,
          loading: _starting,
          onPressed: _start,
        ),
      ],
    );
  }
}

/// SH-020 / SH-022: waiting for approval on the phone.
class _Pending extends StatefulWidget {
  const _Pending({required this.payment, required this.onCheck});
  final Payment payment;
  final Future<void> Function() onCheck;

  @override
  State<_Pending> createState() => _PendingState();
}

class _PendingState extends State<_Pending> {
  bool _checking = false;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return OrxBanner(
      tone: OrxBannerTone.warning,
      title: l.pendingTitle,
      message: l.pendingBody(formatRwf(widget.payment.amountRwf), widget.payment.payerPhone),
      action: OrxButton(
        label: l.checkNow,
        variant: OrxButtonVariant.secondary,
        loading: _checking,
        onPressed: () async {
          setState(() => _checking = true);
          await widget.onCheck();
          if (mounted) setState(() => _checking = false);
        },
      ),
    );
  }
}

class _CancelButton extends StatefulWidget {
  const _CancelButton({required this.order, required this.onCancelled});
  final Order order;
  final ValueChanged<Order> onCancelled;

  @override
  State<_CancelButton> createState() => _CancelButtonState();
}

class _CancelButtonState extends State<_CancelButton> {
  bool _busy = false;

  Future<void> _cancel() async {
    final l = L.of(context);
    final sure = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        content: Text(l.cancelConfirm),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: Text(l.keepOrder)),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Theme.of(context).colorScheme.error, foregroundColor: Theme.of(context).colorScheme.onError),
            onPressed: () => Navigator.pop(context, true),
            child: Text(l.cancelOrder),
          ),
        ],
      ),
    );
    if (sure != true || !mounted) return;
    setState(() => _busy = true);
    try {
      widget.onCancelled(await AppScope.of(context).api.cancelOrder(widget.order.id));
    } catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => OrxButton(label: L.of(context).cancelOrder, variant: OrxButtonVariant.tertiary, loading: _busy, onPressed: _cancel);
}
