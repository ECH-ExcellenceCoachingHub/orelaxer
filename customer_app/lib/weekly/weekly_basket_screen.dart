import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../mall/common.dart';
import '../mall/order_screen.dart';
import 'items_editor.dart';
import 'schedule.dart';
import 'weekly_form_screen.dart';
import '../mall/status_labels.dart';

/// WB-007 to WB-014: one weekly basket. The next delivery can be changed or
/// skipped until its deadline; the basket can be changed, paused, resumed or
/// cancelled; past deliveries link to their orders, which are paid one by one.
class WeeklyBasketScreen extends StatefulWidget {
  const WeeklyBasketScreen({super.key, required this.basketId, this.initial, this.justCreated = false});
  final String basketId;
  final RecurringBasket? initial;
  final bool justCreated;

  @override
  State<WeeklyBasketScreen> createState() => _WeeklyBasketScreenState();
}

class _WeeklyBasketScreenState extends State<WeeklyBasketScreen> {
  RecurringBasket? _basket;
  Object? _error;
  bool _notFound = false;
  bool _loading = false;

  /// Which action is running, so only its button spins.
  String? _busy;

  @override
  void initState() {
    super.initState();
    _basket = widget.initial;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_basket == null && !_loading) _reload();
  }

  Future<void> _reload() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final b = await AppScope.of(context).api.recurringBasket(widget.basketId);
      if (!mounted) return;
      setState(() {
        _basket = b;
        _notFound = b == null;
      });
    } catch (e) {
      if (mounted) setState(() => _error = e);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  /// Runs one change; the API answers with the whole basket. A refused change
  /// (deadline passed, basket cancelled elsewhere) reloads the basket.
  Future<void> _run(String key, Future<RecurringBasket> Function() action, {String? done}) async {
    setState(() => _busy = key);
    try {
      final b = await action();
      if (!mounted) return;
      setState(() => _basket = b);
      if (done != null) {
        ScaffoldMessenger.of(context)
          ..hideCurrentSnackBar()
          ..showSnackBar(SnackBar(content: Text(done)));
      }
    } catch (e) {
      if (!mounted) return;
      showError(context, e);
      if (e is ApiException && e.status == 409) _reload();
    } finally {
      if (mounted) setState(() => _busy = null);
    }
  }

  Future<bool> _confirm({required String message, required String yes, required String no}) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        content: Text(message),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: Text(no)),
          FilledButton(onPressed: () => Navigator.of(context).pop(true), child: Text(yes)),
        ],
      ),
    );
    return ok ?? false;
  }

  Future<void> _skip(RecurringDelivery next) async {
    final l = L.of(context);
    final api = AppScope.of(context).api;
    if (!await _confirm(message: l.weeklySkipConfirm(formatDay(next.deliveryDate)), yes: l.weeklySkipYes, no: l.weeklyKeep)) return;
    await _run('skip', () => api.skipDelivery(next.id));
  }

  Future<void> _changeThis(RecurringDelivery next) async {
    final api = AppScope.of(context).api;
    final updated = await Navigator.of(context).push<RecurringBasket>(
      MaterialPageRoute(builder: (_) => DeliveryItemsScreen(delivery: next, save: (items) => api.setDeliveryItems(next.id, items))),
    );
    if (updated != null && mounted) setState(() => _basket = updated);
  }

  Future<void> _edit(RecurringBasket b) async {
    final l = L.of(context);
    final updated = await Navigator.of(context).push<RecurringBasket>(MaterialPageRoute(builder: (_) => WeeklyFormScreen(basket: b)));
    if (updated == null || !mounted) return;
    setState(() => _basket = updated);
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(l.weeklySaved)));
  }

  Future<void> _pause(RecurringBasket b) async {
    final l = L.of(context);
    final api = AppScope.of(context).api;
    final today = kigaliToday(weeklyClock());
    final picked = await showDatePicker(
      context: context,
      helpText: l.weeklyPauseUntil,
      firstDate: today.add(const Duration(days: 1)),
      lastDate: today.add(const Duration(days: 180)),
      initialDate: today.add(const Duration(days: 14)),
    );
    if (picked == null) return;
    await _run('pause', () => api.pauseRecurringBasket(b.id, dayString(DateTime.utc(picked.year, picked.month, picked.day))));
  }

  Future<void> _cancel(RecurringBasket b) async {
    final api = AppScope.of(context).api;
    // null when they keep the basket; otherwise the reason, possibly empty.
    final reason = await showDialog<String>(context: context, builder: (_) => const _CancelDialog());
    if (reason != null) await _run('cancel', () => api.cancelRecurringBasket(b.id, reason: reason));
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final b = _basket;
    return Scaffold(
      appBar: AppBar(title: Text(b?.name ?? l.weeklyTitle)),
      body: Builder(
        builder: (context) {
          if (_notFound) return OrxEmptyState(icon: Icons.search_off, title: l.weeklyNotFound);
          if (_error != null) return ErrorView(error: _error!, onRetry: _reload);
          if (b == null) return const Center(child: CircularProgressIndicator());
          return RefreshIndicator(onRefresh: _reload, child: _body(context, b));
        },
      ),
    );
  }

  Widget _body(BuildContext context, RecurringBasket b) {
    final l = L.of(context);
    final theme = Theme.of(context);
    const gap = SizedBox(height: OrxSpace.s4);
    final cancelled = b.status == RecurringStatus.cancelled;
    final paused = b.status == RecurringStatus.paused;
    return ListView(
      padding: const EdgeInsets.all(OrxSpace.s4),
      children: [
        if (widget.justCreated && !cancelled) ...[OrxBanner(tone: OrxBannerTone.success, message: l.weeklyCreated), gap],
        if (cancelled) ...[OrxBanner(tone: OrxBannerTone.info, message: l.weeklyCancelled), gap],
        if (paused && b.pausedUntil != null) ...[
          OrxBanner(
            tone: OrxBannerTone.warning,
            title: l.weeklyPaused(formatDay(b.pausedUntil!)),
            message: l.weeklyPausedBody,
            action: OrxButton(label: l.weeklyResume, variant: OrxButtonVariant.secondary, loading: _busy == 'resume', onPressed: _busy != null ? null : () => _run('resume', () => AppScope.of(context).api.resumeRecurringBasket(b.id))),
          ),
          gap,
        ],
        Align(alignment: AlignmentDirectional.centerStart, child: OrxStatusChip(status: b.status, label: statusLabel(l, b.status), kindLabel: l.weeklyStatusLabel)),
        const SizedBox(height: OrxSpace.s3),
        _Fact(label: l.weeklySchedule, value: scheduleText(l, b.frequency, b.deliveryDay)),
        _Fact(label: l.deliverTo, value: '${b.address}\n${b.zone.name}'),
        _Fact(label: l.driverWillCall, value: localPhone(b.contactPhone)),
        if (!cancelled) ...[
          const SizedBox(height: OrxSpace.s6),
          Text(l.weeklyNext, style: theme.textTheme.titleLarge),
          const SizedBox(height: OrxSpace.s2),
          if (b.next == null) Text(l.weeklyNoNext, style: theme.textTheme.bodyMedium) else _NextDelivery(
            delivery: b.next!,
            busy: _busy,
            onChange: () => _changeThis(b.next!),
            onSkip: () => _skip(b.next!),
          ),
          const SizedBox(height: OrxSpace.s6),
          Wrap(
            spacing: OrxSpace.s2,
            runSpacing: OrxSpace.s2,
            children: [
              OrxButton(label: l.weeklyEdit, icon: Icons.edit_outlined, variant: OrxButtonVariant.secondary, onPressed: _busy != null ? null : () => _edit(b)),
              if (!paused)
                OrxButton(label: l.weeklyPause, icon: Icons.pause, variant: OrxButtonVariant.secondary, loading: _busy == 'pause', onPressed: _busy != null ? null : () => _pause(b)),
              OrxButton(label: l.weeklyCancel, icon: Icons.close, variant: OrxButtonVariant.tertiary, loading: _busy == 'cancel', onPressed: _busy != null ? null : () => _cancel(b)),
            ],
          ),
        ],
        const SizedBox(height: OrxSpace.s6),
        Text(l.weeklyHistory, style: theme.textTheme.titleLarge),
        const SizedBox(height: OrxSpace.s2),
        if (b.past.isEmpty) Text(l.weeklyNoHistory, style: theme.textTheme.bodyMedium),
        for (final d in b.past) ...[_PastDelivery(delivery: d, onBack: _reload), const SizedBox(height: OrxSpace.s3)],
      ],
    );
  }
}

class _CancelDialog extends StatefulWidget {
  const _CancelDialog();

  @override
  State<_CancelDialog> createState() => _CancelDialogState();
}

class _CancelDialogState extends State<_CancelDialog> {
  final _reason = TextEditingController();

  @override
  void dispose() {
    _reason.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return AlertDialog(
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(l.weeklyCancelConfirm),
          const SizedBox(height: OrxSpace.s4),
          OrxTextField(label: l.weeklyCancelReason, controller: _reason),
        ],
      ),
      actions: [
        TextButton(onPressed: () => Navigator.of(context).pop(), child: Text(l.back)),
        FilledButton(onPressed: () => Navigator.of(context).pop(_reason.text.trim()), child: Text(l.weeklyCancelYes)),
      ],
    );
  }
}

class _Fact extends StatelessWidget {
  const _Fact({required this.label, required this.value});
  final String label, value;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: OrxSpace.s2),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: t.bodySmall),
          Text(value, style: t.bodyLarge),
        ],
      ),
    );
  }
}

class _NextDelivery extends StatelessWidget {
  const _NextDelivery({required this.delivery, required this.busy, required this.onChange, required this.onSkip});
  final RecurringDelivery delivery;
  final String? busy;
  final VoidCallback onChange, onSkip;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final d = delivery;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(formatDay(d.deliveryDate), style: theme.textTheme.titleMedium),
            if (d.editable)
              Text(l.weeklyDeadline(formatDateTime(d.cutoffAt)), style: theme.textTheme.bodySmall)
            else
              Padding(
                padding: const EdgeInsets.only(top: OrxSpace.s2),
                child: OrxBanner(tone: OrxBannerTone.info, title: l.weeklyLocked, message: l.weeklyLockedBody),
              ),
            if (d.customised) ...[
              const SizedBox(height: OrxSpace.s2),
              OrxTag(tone: OrxTone.recurring, icon: OrxStatusIcon.edit, label: l.weeklyOnlyThis),
            ],
            const SizedBox(height: OrxSpace.s2),
            for (final line in d.items)
              OrxBasketLine(
                name: line.name,
                size: line.available ? line.unit : '${line.unit} · ${l.weeklyUnavailableItem}',
                unitPrice: line.priceRwf,
                quantity: line.quantity,
                image: productImage(line.imageUrl),
                eachLabel: l.each,
                estimate: true,
              ),
            const SizedBox(height: OrxSpace.s2),
            AmountRow(label: l.weeklySubtotal, value: formatRwf(d.subtotalRwf)),
            AmountRow(label: l.deliveryFee, value: formatRwf(d.deliveryFeeRwf)),
            const Divider(),
            AmountRow(label: l.weeklyTotal, value: formatRwf(d.totalRwf), strong: true),
            Text(l.weeklyEstimateNote, style: theme.textTheme.bodySmall),
            if (d.editable) ...[
              const SizedBox(height: OrxSpace.s4),
              Wrap(
                spacing: OrxSpace.s2,
                runSpacing: OrxSpace.s2,
                children: [
                  OrxButton(label: l.weeklyChangeThis, icon: Icons.edit_outlined, onPressed: busy != null ? null : onChange),
                  OrxButton(label: l.weeklySkip, icon: Icons.skip_next_outlined, variant: OrxButtonVariant.secondary, loading: busy == 'skip', onPressed: busy != null ? null : onSkip),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _PastDelivery extends StatelessWidget {
  const _PastDelivery({required this.delivery, required this.onBack});
  final RecurringDelivery delivery;
  final VoidCallback onBack;

  String? _reason(L l) => switch (delivery.reason) {
        'customer' => l.weeklyReasonCustomer,
        'paused' => l.weeklyReasonPaused,
        'cancelled' => l.weeklyReasonCancelled,
        'zone_unavailable' => l.weeklyReasonZone,
        'nothing_available' => l.weeklyReasonNothing,
        _ => null,
      };

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final d = delivery;
    final order = d.order;
    final reason = _reason(l);
    Future<void> openOrder() async {
      await Navigator.of(context).push(MaterialPageRoute(builder: (_) => OrderScreen(orderId: order!.id)));
      onBack();
    }

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(child: Text(formatDay(d.deliveryDate), style: theme.textTheme.titleMedium)),
                if (order != null) OrxPrice(amount: order.totalRwf),
              ],
            ),
            const SizedBox(height: OrxSpace.s2),
            Wrap(
              spacing: OrxSpace.s2,
              runSpacing: OrxSpace.s2,
              children: [
                OrxStatusChip(status: d.status, label: statusLabel(l, d.status), kindLabel: l.deliveryLabel),
                if (order != null) OrxStatusChip(status: order.paymentStatus, label: statusLabel(l, order.paymentStatus), kindLabel: l.paymentLabel),
              ],
            ),
            if (reason != null) ...[const SizedBox(height: OrxSpace.s2), Text(reason, style: theme.textTheme.bodyMedium)],
            if (d.leftOut.isNotEmpty) ...[const SizedBox(height: OrxSpace.s2), Text(l.weeklyLeftOut(d.leftOut.join(', ')), style: theme.textTheme.bodySmall)],
            if (order != null) ...[
              const SizedBox(height: OrxSpace.s3),
              Wrap(
                spacing: OrxSpace.s2,
                runSpacing: OrxSpace.s2,
                children: [
                  if (order.canPay) OrxButton(label: l.weeklyPayNow, onPressed: openOrder),
                  OrxButton(label: l.weeklyViewOrder(order.number), variant: OrxButtonVariant.secondary, onPressed: openOrder),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// WB-008: change the items of one delivery only.
class DeliveryItemsScreen extends StatefulWidget {
  const DeliveryItemsScreen({super.key, required this.delivery, required this.save});
  final RecurringDelivery delivery;
  final Future<RecurringBasket> Function(Map<String, int> items) save;

  @override
  State<DeliveryItemsScreen> createState() => _DeliveryItemsScreenState();
}

class _DeliveryItemsScreenState extends State<DeliveryItemsScreen> {
  late List<WeeklyItem> _items = [for (final l in widget.delivery.items) WeeklyItem.fromLine(l)];
  bool _saving = false;
  String? _error, _itemsError;

  Future<void> _save() async {
    final l = L.of(context);
    if (_items.isEmpty) {
      setState(() => _itemsError = l.weeklyNoItems);
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      final b = await widget.save(itemsToMap(_items));
      if (mounted) Navigator.of(context).pop(b);
    } catch (e) {
      if (mounted) setState(() => _error = errorMessage(context, e));
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final d = widget.delivery;
    final subtotal = itemsSubtotal(_items);
    return Scaffold(
      appBar: AppBar(title: Text(l.weeklyChangeThisTitle(formatDay(d.deliveryDate)))),
      body: ListView(
        padding: const EdgeInsets.all(OrxSpace.s4),
        children: [
          Text(l.weeklyChangeThisIntro, style: theme.textTheme.bodyMedium),
          Text(l.weeklyDeadline(formatDateTime(d.cutoffAt)), style: theme.textTheme.bodySmall),
          const SizedBox(height: OrxSpace.s4),
          if (_error != null) ...[OrxBanner(tone: OrxBannerTone.error, message: _error), const SizedBox(height: OrxSpace.s4)],
          WeeklyItemsEditor(
            items: _items,
            error: _itemsError,
            onChanged: (items) => setState(() {
              _items = items;
              if (items.isNotEmpty) _itemsError = null;
            }),
          ),
          const SizedBox(height: OrxSpace.s4),
          AmountRow(label: l.weeklySubtotal, value: formatRwf(subtotal)),
          AmountRow(label: l.deliveryFee, value: formatRwf(d.deliveryFeeRwf)),
          const Divider(),
          AmountRow(label: l.weeklyTotal, value: formatRwf(subtotal + d.deliveryFeeRwf), strong: true),
          const SizedBox(height: OrxSpace.s4),
          OrxButton(label: l.weeklySaveThis, expand: true, loading: _saving, onPressed: _save),
        ],
      ),
    );
  }
}
