import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';

/// SH-006 product details (SY-006 when out of stock). Shows what the list
/// already knew straight away, then the fresh copy from the API.
class ProductScreen extends StatefulWidget {
  const ProductScreen({super.key, required this.slug, this.initial});
  final String slug;
  final Product? initial;

  @override
  State<ProductScreen> createState() => _ProductScreenState();
}

class _ProductScreenState extends State<ProductScreen> {
  Future<Product?>? _future;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _future ??= AppScope.of(context).api.product(widget.slug);
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(widget.initial?.name ?? '')),
      body: FutureBuilder<Product?>(
        future: _future,
        initialData: widget.initial,
        builder: (context, snap) {
          if (snap.hasError && snap.data == null) {
            return ErrorView(error: snap.error!, onRetry: () => setState(() => _future = AppScope.of(context).api.product(widget.slug)));
          }
          final p = snap.data;
          if (p == null) {
            if (snap.connectionState != ConnectionState.done) return const Center(child: CircularProgressIndicator());
            return OrxEmptyState(icon: Icons.search_off, title: l.productNotFound, message: l.productNotFoundHint);
          }
          return _Details(product: p);
        },
      ),
    );
  }
}

class _Details extends StatelessWidget {
  const _Details({required this.product});
  final Product product;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final scope = AppScope.of(context);
    final image = productImage(product.imageUrl);
    return ListView(
      padding: const EdgeInsets.all(OrxSpace.s4),
      children: [
        AspectRatio(
          aspectRatio: 4 / 3,
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: theme.colorScheme.surface,
              borderRadius: BorderRadius.circular(OrxRadius.md),
              border: Border.all(color: theme.colorScheme.outlineVariant),
            ),
            child: image != null
                ? Padding(padding: const EdgeInsets.all(OrxSpace.s6), child: Image(image: image, fit: BoxFit.contain))
                : Icon(Icons.shopping_basket_outlined, size: OrxSpace.s16, color: theme.colorScheme.outlineVariant),
          ),
        ),
        const SizedBox(height: OrxSpace.s4),
        if (!product.inStock) ...[
          Align(alignment: Alignment.centerLeft, child: OrxTag(tone: OrxTone.error, icon: OrxStatusIcon.cross, label: l.outOfStock)),
          const SizedBox(height: OrxSpace.s2),
        ],
        Text(product.name, style: theme.textTheme.titleLarge),
        Text(product.unit, style: theme.textTheme.bodyLarge?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
        const SizedBox(height: OrxSpace.s3),
        OrxPrice(amount: product.priceRwf),
        if (product.description != null) ...[
          const SizedBox(height: OrxSpace.s3),
          Text(product.description!, style: theme.textTheme.bodyLarge),
        ],
        const SizedBox(height: OrxSpace.s6),
        if (product.inStock)
          ListenableBuilder(
            listenable: Listenable.merge([scope.basket, scope.session]),
            builder: (context, _) => Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (scope.basket.quantityOf(product.id) > 0)
                  Padding(
                    padding: const EdgeInsets.only(bottom: OrxSpace.s2),
                    child: Text(l.inBasket, style: theme.textTheme.bodyMedium?.copyWith(color: OrxStatusColors.of(context).success, fontWeight: FontWeight.w600)),
                  ),
                Align(alignment: Alignment.centerLeft, child: AddToBasket(product: product, expand: scope.basket.quantityOf(product.id) == 0)),
                if (!scope.session.signedIn)
                  Padding(padding: const EdgeInsets.only(top: OrxSpace.s2), child: Text(l.signInToBuy, style: theme.textTheme.bodySmall)),
              ],
            ),
          )
        else
          OrxBanner(tone: OrxBannerTone.warning, message: l.outOfStockHint),
      ],
    );
  }
}
