import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'checkout_screen.dart';
import 'common.dart';

/// SH-013 basket and SH-014 edit basket (remove with undo). SY-004 when empty,
/// SY-006 when an item has sold out since it was added.
class BasketScreen extends StatelessWidget {
  const BasketScreen({super.key, this.onStartShopping});

  /// Switches the home shell to the Shop tab.
  final VoidCallback? onStartShopping;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scope = AppScope.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(l.basketTitle)),
      body: ListenableBuilder(
        listenable: Listenable.merge([scope.session, scope.basket]),
        builder: (context, _) {
          if (!scope.session.signedIn) return SignInPrompt(title: l.basketSignedOutTitle);
          final c = scope.basket;
          if (c.error != null && c.basket.lines.isEmpty) return ErrorView(error: c.error!, onRetry: c.load);
          if (c.loading && c.basket.lines.isEmpty) return const Center(child: CircularProgressIndicator());

          final lines = [
            for (final line in c.basket.lines)
              if (c.quantityOf(line.productId) > 0) line,
          ];
          if (lines.isEmpty) {
            return OrxEmptyState(
              title: l.basketEmpty,
              message: l.basketEmptyHint,
              action: onStartShopping == null ? null : OrxButton(label: l.startShopping, onPressed: onStartShopping),
            );
          }
          final unavailable = lines.any((x) => !x.available);
          return Column(
            children: [
              Expanded(
                child: RefreshIndicator(
                  onRefresh: c.load,
                  child: ListView(
                    padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4, vertical: OrxSpace.s2),
                    children: [
                      if (unavailable)
                        Padding(
                          padding: const EdgeInsets.only(bottom: OrxSpace.s3),
                          child: OrxBanner(tone: OrxBannerTone.error, title: l.unavailableItemsTitle, message: l.unavailableItemsHint),
                        ),
                      for (final line in lines) _Line(line: line),
                    ],
                  ),
                ),
              ),
              _Footer(subtotal: c.basket.subtotalRwf, ready: c.basket.readyForCheckout && !unavailable),
            ],
          );
        },
      ),
    );
  }
}

class _Line extends StatelessWidget {
  const _Line({required this.line});
  final BasketLine line;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final basket = AppScope.of(context).basket;
    final quantity = basket.quantityOf(line.productId);

    Future<void> set(int q) async {
      try {
        await basket.setQuantity(line.productId, q);
      } catch (e) {
        if (context.mounted) showError(context, e);
      }
    }

    Future<void> remove() async {
      final messenger = ScaffoldMessenger.of(context);
      final before = quantity;
      await set(0);
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(
          content: Text(l.removed(line.name)),
          action: SnackBarAction(label: l.undo, onPressed: () => basket.setQuantity(line.productId, before).catchError((_) {})),
        ));
    }

    return OrxBasketLine(
      name: line.name,
      size: line.unit,
      image: productImage(line.imageUrl),
      unitPrice: line.unitPriceRwf,
      quantity: quantity,
      eachLabel: l.each,
      removeLabel: l.remove,
      onRemove: remove,
      stepper: line.available
          ? OrxQuantityStepper(value: quantity, min: 1, onChanged: set, itemName: line.name)
          : OrxTag(tone: OrxTone.error, icon: OrxStatusIcon.cross, label: l.noLongerAvailable),
    );
  }
}

class _Footer extends StatelessWidget {
  const _Footer({required this.subtotal, required this.ready});
  final int subtotal;
  final bool ready;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    return Material(
      color: theme.colorScheme.surface,
      child: SafeArea(
        top: false,
        child: Container(
          decoration: BoxDecoration(border: Border(top: BorderSide(color: theme.colorScheme.outlineVariant))),
          padding: const EdgeInsets.all(OrxSpace.s4),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              AmountRow(label: l.subtotal, value: formatRwf(subtotal), strong: true),
              Text(l.deliveryNote, style: theme.textTheme.bodySmall),
              const SizedBox(height: OrxSpace.s3),
              OrxButton(
                label: l.goToCheckout,
                expand: true,
                onPressed: ready ? () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const CheckoutScreen())) : null,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
