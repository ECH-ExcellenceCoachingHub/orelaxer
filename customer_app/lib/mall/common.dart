import 'dart:async';

import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import '../api/phone_verifier.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'product_screen.dart';
import 'sign_in_screen.dart';
import 'status_labels.dart';
import '../dates.dart';

/// Sends a signed-out customer to sign in. true once they are signed in.
Future<bool> ensureSignedIn(BuildContext context) async {
  if (AppScope.of(context).session.signedIn) return true;
  final ok = await Navigator.of(context).push<bool>(MaterialPageRoute(builder: (_) => const SignInScreen(), fullscreenDialog: true));
  return ok ?? false;
}

/// The message to show for something that went wrong.
String errorMessage(BuildContext context, Object error) {
  final l = L.of(context);
  if (error is ApiException) return error.isNetwork ? l.networkError : error.message;
  if (error is SignedOutException) return l.sessionEnded;
  if (error is PhoneSignInException) {
    return switch (error.error) {
      PhoneSignInError.badPhone => l.signInBadPhone,
      PhoneSignInError.wrongCode => l.signInWrongCode,
      PhoneSignInError.codeExpired => l.signInCodeExpired,
      PhoneSignInError.tooMany => l.signInTooMany,
      PhoneSignInError.smsLimit => l.signInSmsLimit,
      PhoneSignInError.unavailable => l.signInUnavailable,
      PhoneSignInError.failed => l.signInFailed,
    };
  }
  return l.genericError;
}

void showError(BuildContext context, Object error) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(errorMessage(context, error))));
}

/// "22 Dec 2026, 14:05" in Kigali time, whatever the phone's zone.
String formatDateTime(DateTime t) => AppDates.dateTime(t.toUtc().add(const Duration(hours: 2)));

/// Product photos must be full https URLs; anything else is not shown.
ImageProvider? productImage(String? url) => url != null && url.startsWith('https://') ? NetworkImage(url) : null;

/// A loading spinner. After a few seconds it says the shop may be waking up:
/// the API sleeps when idle and can take up to a minute to answer.
class LoadingView extends StatefulWidget {
  const LoadingView({super.key});

  @override
  State<LoadingView> createState() => _LoadingViewState();
}

class _LoadingViewState extends State<LoadingView> {
  Timer? _timer;
  bool _slow = false;

  @override
  void initState() {
    super.initState();
    _timer = Timer(const Duration(seconds: 8), () => setState(() => _slow = true));
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const CircularProgressIndicator(),
            if (_slow) ...[
              const SizedBox(height: OrxSpace.s4),
              Text(l.stillConnecting, textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium),
            ],
          ],
        ),
      ),
    );
  }
}

/// Loading, error and data states for one async load.
class Loader<T> extends StatelessWidget {
  const Loader({super.key, required this.future, required this.builder, required this.onRetry, this.loading});

  final Future<T>? future;
  final Widget Function(BuildContext context, T data) builder;
  final VoidCallback onRetry;
  final Widget? loading;

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<T>(
      future: future,
      builder: (context, snap) {
        if (snap.hasError) return ErrorView(error: snap.error!, onRetry: onRetry);
        if (snap.connectionState != ConnectionState.done) return loading ?? const LoadingView();
        return builder(context, snap.data as T);
      },
    );
  }
}

class ErrorView extends StatelessWidget {
  const ErrorView({super.key, required this.error, required this.onRetry});
  final Object error;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    if (error is SignedOutException) {
      return OrxEmptyState(
        icon: Icons.lock_outline,
        title: l.sessionEnded,
        action: OrxButton(label: l.signIn, onPressed: () async {
          if (await ensureSignedIn(context)) onRetry();
        }),
      );
    }
    return OrxEmptyState(
      icon: Icons.cloud_off_outlined,
      title: l.unavailableTitle,
      message: errorMessage(context, error),
      action: OrxButton(label: l.retry, onPressed: onRetry),
    );
  }
}

/// Shown instead of account content when signed out (SY-011 when the session just ended).
class SignInPrompt extends StatelessWidget {
  const SignInPrompt({super.key, required this.title});
  final String title;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final ended = AppScope.of(context).session.ended;
    return ListView(
      padding: const EdgeInsets.all(OrxSpace.s4),
      children: [
        if (ended) OrxBanner(tone: OrxBannerTone.warning, message: l.sessionEnded),
        OrxEmptyState(
          icon: Icons.person_outline,
          title: title,
          message: l.signedOutHint,
          action: OrxButton(label: l.signIn, onPressed: () => ensureSignedIn(context)),
        ),
      ],
    );
  }
}

/// "Add" that becomes a quantity stepper once the item is in the basket (SH-009).
class AddToBasket extends StatelessWidget {
  const AddToBasket({super.key, required this.product, this.expand = false});
  final Product product;
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final l = L.of(context);
    return ListenableBuilder(
      listenable: scope.basket,
      builder: (context, _) {
        final q = scope.basket.quantityOf(product.id);
        Future<void> change(int next) async {
          if (!await ensureSignedIn(context)) return;
          try {
            await scope.basket.setQuantity(product.id, next);
          } catch (e) {
            if (context.mounted) showError(context, e);
          }
        }

        if (q > 0) return OrxQuantityStepper(value: q, onChanged: change, itemName: product.name);
        return Semantics(
          label: l.addNamed(product.name),
          excludeSemantics: true,
          child: OrxButton(
            label: expand ? l.addToBasket : l.add,
            icon: Icons.add,
            variant: expand ? OrxButtonVariant.primary : OrxButtonVariant.secondary,
            expand: expand,
            onPressed: () => change(1),
          ),
        );
      },
    );
  }
}

/// Two columns on phones, more on wider screens. Each row is as tall as its
/// tallest card, so large text never clips.
class ProductGrid extends StatelessWidget {
  const ProductGrid({super.key, required this.products});
  final List<Product> products;

  @override
  Widget build(BuildContext context) {
    return SliverLayoutBuilder(
      builder: (context, constraints) {
        const maxTile = 220.0, gap = OrxSpace.s3;
        final columns = (constraints.crossAxisExtent / maxTile).ceil().clamp(2, 6);
        final rows = (products.length / columns).ceil();
        return SliverList.separated(
          itemCount: rows,
          separatorBuilder: (_, _) => const SizedBox(height: gap),
          itemBuilder: (context, r) => IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                for (var c = 0; c < columns; c++) ...[
                  if (c > 0) const SizedBox(width: gap),
                  Expanded(child: r * columns + c < products.length ? _ProductTile(product: products[r * columns + c]) : const SizedBox()),
                ],
              ],
            ),
          ),
        );
      },
    );
  }
}

class _ProductTile extends StatelessWidget {
  const _ProductTile({required this.product});
  final Product product;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final p = product;
    void open() => Navigator.of(context).push(MaterialPageRoute(builder: (_) => ProductScreen(slug: p.slug, initial: p)));
    // Several sizes: the card lists them and the choice is made on the product page.
    return OrxProductCard(
      name: p.name,
      size: p.hasSizes ? p.sizes.map((s) => s.unit).join(' · ') : p.unit,
      price: p.lowestPriceRwf,
      estimate: p.hasSizes,
      estimateLabel: l.priceFrom,
      available: p.anyInStock,
      image: productImage(p.imageUrl),
      outOfStockLabel: l.outOfStock,
      weeklyLabel: l.weekly,
      isNew: p.isNew,
      newLabel: l.newTag,
      action: !p.anyInStock
          ? null
          : p.hasSizes
          ? Semantics(
              label: l.chooseSizeOf(p.name),
              excludeSemantics: true,
              child: OrxButton(label: l.chooseSize, variant: OrxButtonVariant.secondary, onPressed: open),
            )
          : AddToBasket(product: p),
      onTap: open,
    );
  }
}

/// Order, payment and delivery status: three separate chips, never merged.
class OrderChips extends StatelessWidget {
  const OrderChips({super.key, required this.order});
  final Order order;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return Wrap(
      spacing: OrxSpace.s2,
      runSpacing: OrxSpace.s2,
      children: [
        OrxStatusChip(status: order.status, label: statusLabel(l, order.status), kindLabel: l.orderLabel),
        OrxStatusChip(status: order.paymentStatus, label: statusLabel(l, order.paymentStatus), kindLabel: l.paymentLabel),
        if (!order.cancelled) OrxStatusChip(status: order.deliveryStatus, label: statusLabel(l, order.deliveryStatus), kindLabel: l.deliveryLabel),
      ],
    );
  }
}

/// Label on the left, amount on the right.
class AmountRow extends StatelessWidget {
  const AmountRow({super.key, required this.label, required this.value, this.strong = false});
  final String label;
  final String value;
  final bool strong;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context).textTheme;
    final style = strong ? t.titleMedium : t.bodyLarge;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: OrxSpace.s1),
      child: Row(
        children: [
          Expanded(child: Text(label, style: strong ? style : style?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant))),
          Text(value, style: style?.copyWith(fontFeatures: const [FontFeature.tabularFigures()])),
        ],
      ),
    );
  }
}

/// Stands in for a missing product photo.
class NoPhoto extends StatelessWidget {
  const NoPhoto({super.key});

  @override
  Widget build(BuildContext context) => Center(
    child: Icon(Icons.shopping_basket_outlined, size: OrxSpace.s16, color: Theme.of(context).colorScheme.outlineVariant),
  );
}

/// A row of products side by side: related products, new arrivals, a store's goods.
class ProductStrip extends StatelessWidget {
  const ProductStrip({super.key, required this.title, required this.products, this.onSeeAll});
  final String title;
  final List<Product> products;

  /// Shows "See all" beside the title.
  final VoidCallback? onSeeAll;

  static const tileWidth = 156.0;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final textHeight = MediaQuery.textScalerOf(context).scale(1) * 84;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s2, onSeeAll == null ? OrxSpace.s4 : OrxSpace.s1, onSeeAll == null ? OrxSpace.s3 : 0),
          child: Row(
            children: [
              Expanded(child: Semantics(header: true, child: Text(title, style: theme.textTheme.titleMedium))),
              if (onSeeAll != null) TextButton(onPressed: onSeeAll, child: Text(L.of(context).seeAll)),
            ],
          ),
        ),
        SizedBox(
          height: tileWidth + textHeight,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
            itemCount: products.length,
            separatorBuilder: (_, _) => const SizedBox(width: OrxSpace.s3),
            itemBuilder: (context, i) => _StripTile(product: products[i]),
          ),
        ),
      ],
    );
  }
}

class _StripTile extends StatelessWidget {
  const _StripTile({required this.product});
  final Product product;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final image = productImage(product.imageUrl);
    return SizedBox(
      width: ProductStrip.tileWidth,
      child: Material(
        color: theme.colorScheme.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(OrxRadius.md),
          side: BorderSide(color: theme.colorScheme.outlineVariant),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute(
              builder: (_) => ProductScreen(slug: product.slug, initial: product),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              AspectRatio(
                aspectRatio: 1,
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    image != null ? Image(image: image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const NoPhoto()) : const NoPhoto(),
                    if (product.isNew)
                      Positioned(top: OrxSpace.s2, left: OrxSpace.s2, child: OrxTag(tone: OrxTone.info, icon: OrxStatusIcon.dot, label: L.of(context).newTag)),
                  ],
                ),
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(OrxSpace.s2),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(product.name, style: theme.textTheme.titleSmall, maxLines: 1, overflow: TextOverflow.ellipsis),
                      Text(product.unit, style: theme.textTheme.bodySmall, maxLines: 1, overflow: TextOverflow.ellipsis),
                      const Spacer(),
                      Text(formatRwf(product.priceRwf), style: OrxTypography.of(context).price, maxLines: 1),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
