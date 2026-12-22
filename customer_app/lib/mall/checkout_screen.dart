import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';
import 'order_screen.dart';

/// SH-017 order summary and SH-018 checkout (delivery details).
/// Payment follows on the order screen.
class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});

  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  Future<List<DeliveryZone>>? _zones;
  DeliveryZone? _zone;
  final _address = TextEditingController();
  final _phone = TextEditingController();
  final _note = TextEditingController();

  /// One key per visit: a double tap or a retry after a lost response places one order.
  final _idempotencyKey = newIdempotencyKey();
  bool _placing = false;
  String? _error;
  bool _unavailable = false;
  String? _zoneError, _addressError;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_zones == null) {
      final scope = AppScope.of(context);
      _zones = scope.api.deliveryZones();
      _phone.text = localPhone(scope.session.user?.phone ?? '');
    }
  }

  @override
  void dispose() {
    _address.dispose();
    _phone.dispose();
    _note.dispose();
    super.dispose();
  }

  Future<void> _place() async {
    final l = L.of(context);
    setState(() {
      _zoneError = _zone == null ? l.zoneRequired : null;
      _addressError = _address.text.trim().length < 5 ? l.addressRequired : null;
      _error = null;
    });
    if (_zoneError != null || _addressError != null) return;

    final scope = AppScope.of(context);
    setState(() => _placing = true);
    try {
      final order = await scope.api.checkout(
        zoneId: _zone!.id,
        address: _address.text.trim(),
        contactPhone: _phone.text.trim(),
        note: _note.text.trim(),
        idempotencyKey: _idempotencyKey,
      );
      scope.basket.clearLocal();
      if (!mounted) return;
      // SH-024: the order screen confirms the order and takes the payment.
      Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => OrderScreen(orderId: order.id, initial: order, justPlaced: true)));
    } on ApiException catch (e) {
      setState(() {
        _error = errorMessage(context, e);
        _unavailable = e.status == 409;
      });
      if (e.status == 409) scope.basket.load();
    } catch (e) {
      setState(() => _error = errorMessage(context, e));
    } finally {
      if (mounted) setState(() => _placing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final basket = AppScope.of(context).basket.basket;
    return Scaffold(
      appBar: AppBar(title: Text(l.checkoutTitle)),
      body: Loader<List<DeliveryZone>>(
        future: _zones,
        onRetry: () => setState(() {
          _zones = AppScope.of(context).api.deliveryZones();
        }),
        builder: (context, zones) {
          if (zones.isEmpty) return OrxEmptyState(icon: Icons.local_shipping_outlined, title: l.noZones, message: l.noZonesHint);
          return ListView(
            padding: const EdgeInsets.all(OrxSpace.s4),
            children: [
              if (_error != null)
                Padding(
                  padding: const EdgeInsets.only(bottom: OrxSpace.s4),
                  child: OrxBanner(
                    tone: OrxBannerTone.error,
                    message: _error,
                    action: _unavailable ? OrxButton(label: l.reviewBasket, variant: OrxButtonVariant.secondary, onPressed: () => Navigator.of(context).pop()) : null,
                  ),
                ),
              Text(l.delivery, style: theme.textTheme.titleLarge),
              const SizedBox(height: OrxSpace.s3),
              Text(l.deliveryZone, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
              const SizedBox(height: OrxSpace.s2),
              DropdownButtonFormField<DeliveryZone>(
                initialValue: _zone,
                isExpanded: true,
                hint: Text(l.chooseZone),
                decoration: InputDecoration(helperText: l.deliveryZoneHint, errorText: _zoneError),
                items: [
                  for (final z in zones) DropdownMenuItem(value: z, child: Text('${z.name} · ${formatRwf(z.feeRwf)}')),
                ],
                onChanged: (z) => setState(() {
                  _zone = z;
                  _zoneError = null;
                }),
              ),
              const SizedBox(height: OrxSpace.s4),
              OrxTextField(label: l.address, helper: l.addressHint, error: _addressError, controller: _address, autofillHints: const [AutofillHints.fullStreetAddress]),
              const SizedBox(height: OrxSpace.s4),
              OrxTextField(label: l.contactPhone, helper: l.contactPhoneHint, controller: _phone, keyboardType: TextInputType.phone, autofillHints: const [AutofillHints.telephoneNumber]),
              const SizedBox(height: OrxSpace.s4),
              OrxTextField(label: l.note, controller: _note),
              const SizedBox(height: OrxSpace.s6),
              Text(l.orderSummary, style: theme.textTheme.titleLarge),
              Text(l.itemCount(basket.itemCount), style: theme.textTheme.bodySmall),
              const SizedBox(height: OrxSpace.s2),
              for (final line in basket.lines)
                OrxBasketLine(name: line.name, size: line.unit, unitPrice: line.unitPriceRwf, quantity: line.quantity, image: productImage(line.imageUrl), eachLabel: l.each),
              const SizedBox(height: OrxSpace.s3),
              AmountRow(label: l.subtotal, value: formatRwf(basket.subtotalRwf)),
              AmountRow(label: l.deliveryFee, value: _zone == null ? l.chooseZone : formatRwf(_zone!.feeRwf)),
              const Divider(),
              AmountRow(label: l.total, value: formatRwf(basket.subtotalRwf + (_zone?.feeRwf ?? 0)), strong: true),
              const SizedBox(height: OrxSpace.s4),
              OrxButton(label: l.placeOrder, expand: true, loading: _placing, onPressed: basket.lines.isEmpty ? null : _place),
              const SizedBox(height: OrxSpace.s2),
              Text(l.payNext, style: theme.textTheme.bodySmall, textAlign: TextAlign.center),
            ],
          );
        },
      ),
    );
  }
}
