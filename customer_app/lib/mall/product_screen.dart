import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';
import 'product_gallery.dart';
import 'store_screen.dart';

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
    return FutureBuilder<Product?>(
      future: _future,
      initialData: widget.initial,
      builder: (context, snap) {
        final p = snap.data;
        if (p != null) return _Details(product: p);
        return Scaffold(
          appBar: AppBar(),
          body: snap.hasError
              ? ErrorView(error: snap.error!, onRetry: () => setState(() => _future = AppScope.of(context).api.product(widget.slug)))
              : snap.connectionState != ConnectionState.done
              ? const LoadingView()
              : OrxEmptyState(icon: Icons.search_off, title: l.productNotFound, message: l.productNotFoundHint),
        );
      },
    );
  }
}

class _Details extends StatefulWidget {
  const _Details({required this.product});
  final Product product;

  @override
  State<_Details> createState() => _DetailsState();
}

class _DetailsState extends State<_Details> {
  Future<List<Category>>? _categories;
  Future<ProductPage>? _related;
  final _scroll = ScrollController();
  bool _overPhoto = true;

  /// The size the customer picked; null until they pick one.
  String? _sizeId;

  /// The product in the chosen size. Before a choice: the size that was opened,
  /// or the first one in stock when that one has run out.
  Product get _shown {
    final base = widget.product;
    if (!base.hasSizes) return base;
    ProductSize? pick;
    for (final s in base.sizes) {
      if (s.id == _sizeId) pick = s;
    }
    if (pick == null && !base.inStock) {
      for (final s in base.sizes) {
        if (s.inStock) {
          pick = s;
          break;
        }
      }
    }
    return pick == null ? base : base.inSize(pick);
  }

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      final over = !_scroll.hasClients || _scroll.offset < MediaQuery.sizeOf(context).width * 0.6;
      if (over != _overPhoto) setState(() => _overPhoto = over);
    });
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final api = AppScope.of(context).api;
    _categories ??= api.categories();
    _related ??= api.products(category: widget.product.categorySlug, pageSize: 12);
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final p = _shown;
    final image = productImage(p.imageUrl);
    final size = MediaQuery.sizeOf(context);
    final photoHeight = (size.width * 0.9).clamp(240.0, size.height * 0.5);

    return Scaffold(
      bottomNavigationBar: _ActionBar(product: p),
      body: CustomScrollView(
        controller: _scroll,
        slivers: [
          SliverAppBar(
            pinned: true,
            stretch: true,
            expandedHeight: photoHeight,
            backgroundColor: theme.scaffoldBackgroundColor,
            surfaceTintColor: Colors.transparent,
            // Light status icons while they sit on the photo, dark once the bar is plain.
            systemOverlayStyle: _overPhoto && image != null ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
            leading: const Padding(padding: EdgeInsets.all(OrxSpace.s1), child: _RoundBack()),
            title: _CollapsedTitle(name: p.name, expandedHeight: photoHeight),
            flexibleSpace: FlexibleSpaceBar(
              stretchModes: const [StretchMode.zoomBackground],
              background: Stack(
                fit: StackFit.expand,
                children: [
                  ColoredBox(
                    color: theme.colorScheme.surface,
                    child: ProductGallery(items: GalleryItem.of(widget.product), name: p.name, bottomInset: OrxSpace.s6),
                  ),
                  if (image != null)
                    IgnorePointer(
                      child: DecoratedBox(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topCenter,
                            end: const Alignment(0, -0.4),
                            colors: [OrxColors.volcanicInk.withValues(alpha: 0.4), OrxColors.volcanicInk.withValues(alpha: 0)],
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            bottom: PreferredSize(
              preferredSize: const Size.fromHeight(OrxSpace.s6),
              child: Container(
                height: OrxSpace.s6,
                decoration: BoxDecoration(
                  color: theme.scaffoldBackgroundColor,
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(OrxSpace.s6)),
                ),
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(OrxSpace.s4, 0, OrxSpace.s4, OrxSpace.s6),
            sliver: SliverList.list(
              children: [
                Row(
                  children: [
                    Expanded(
                      child: FutureBuilder<List<Category>>(
                        future: _categories,
                        builder: (context, snap) {
                          final name = _categoryName(snap.data, p.categorySlug);
                          return Text(name?.toUpperCase() ?? '', style: OrxTypography.of(context).eyebrow, maxLines: 1, overflow: TextOverflow.ellipsis);
                        },
                      ),
                    ),
                    if (p.isNew) ...[OrxTag(tone: OrxTone.info, icon: OrxStatusIcon.dot, label: l.newTag), const SizedBox(width: OrxSpace.s2)],
                    p.inStock
                        ? OrxTag(tone: OrxTone.success, icon: OrxStatusIcon.check, label: l.inStock)
                        : OrxTag(tone: OrxTone.error, icon: OrxStatusIcon.cross, label: l.outOfStock),
                  ],
                ),
                const SizedBox(height: OrxSpace.s2),
                Text(p.name, style: theme.textTheme.titleLarge),
                if (p.store != null) _SoldBy(store: p.store!),
                const SizedBox(height: OrxSpace.s1),
                if (p.hasSizes) ...[
                  const SizedBox(height: OrxSpace.s3),
                  Text(l.size, style: theme.textTheme.titleSmall),
                  const SizedBox(height: OrxSpace.s2),
                  Wrap(
                    spacing: OrxSpace.s2,
                    runSpacing: OrxSpace.s2,
                    children: [
                      for (final s in p.sizes)
                        ChoiceChip(
                          label: Text(s.unit),
                          tooltip: s.inStock ? null : l.outOfStock,
                          selected: s.id == p.id,
                          onSelected: (_) => setState(() => _sizeId = s.id),
                        ),
                    ],
                  ),
                ] else
                  Text(p.unit, style: theme.textTheme.bodyLarge?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                const SizedBox(height: OrxSpace.s3),
                OrxPrice(amount: p.priceRwf),
                if (!p.inStock) ...[const SizedBox(height: OrxSpace.s4), OrxBanner(tone: OrxBannerTone.warning, message: l.outOfStockHint)],
                if (p.description != null && p.description!.trim().isNotEmpty) ...[
                  const SizedBox(height: OrxSpace.s6),
                  Text(l.aboutProduct, style: theme.textTheme.titleMedium),
                  const SizedBox(height: OrxSpace.s2),
                  Text(p.description!, style: theme.textTheme.bodyLarge),
                ],
                const SizedBox(height: OrxSpace.s6),
                _Promises(
                  items: [
                    (Icons.local_shipping_outlined, l.deliveredInKigali, l.deliveredInKigaliHint),
                    (Icons.phone_android_outlined, l.payMobileMoney, l.payMobileMoneyHint),
                  ],
                ),
              ],
            ),
          ),
          SliverToBoxAdapter(
            child: FutureBuilder<(ProductPage, List<Category>)>(
              future: Future.wait([_related!, _categories!]).then((r) => (r[0] as ProductPage, r[1] as List<Category>)),
              builder: (context, snap) {
                final others = [
                  for (final o in snap.data?.$1.items ?? const <Product>[])
                    if (o.id != p.id && !p.sizes.any((s) => s.id == o.id)) o,
                ];
                if (others.isEmpty) return const SizedBox.shrink();
                final category = _categoryName(snap.data?.$2, p.categorySlug);
                return ProductStrip(title: category != null ? l.moreFrom(category) : l.moreProducts, products: others);
              },
            ),
          ),
          const SliverToBoxAdapter(child: SizedBox(height: OrxSpace.s6)),
        ],
      ),
    );
  }

  static String? _categoryName(List<Category>? categories, String slug) {
    for (final c in categories ?? const <Category>[]) {
      if (c.slug == slug) return c.name;
    }
    return null;
  }
}

/// "Sold by" and the store's logo; opens the store's page.
class _SoldBy extends StatelessWidget {
  const _SoldBy({required this.store});
  final StoreRef store;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Align(
      alignment: AlignmentDirectional.centerStart,
      child: InkWell(
        borderRadius: BorderRadius.circular(OrxRadius.full),
        onTap: () => openStore(context, store),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: OrxSize.touchMin),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: OrxSpace.s1),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                StoreLogo(store: store, size: 28),
                const SizedBox(width: OrxSpace.s2),
                Flexible(
                  child: Text(
                    L.of(context).soldBy(store.name),
                    style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.primary, fontWeight: FontWeight.w600),
                  ),
                ),
                Icon(Icons.chevron_right, size: 20, color: theme.colorScheme.primary),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Back button that stays readable over any photo.
class _RoundBack extends StatelessWidget {
  const _RoundBack();

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Material(
      color: scheme.surface.withValues(alpha: 0.92),
      shape: const CircleBorder(),
      elevation: 0,
      child: IconButton(
        tooltip: MaterialLocalizations.of(context).backButtonTooltip,
        icon: Icon(Icons.arrow_back, color: scheme.onSurface),
        onPressed: () => Navigator.of(context).maybePop(),
      ),
    );
  }
}

/// The product name in the app bar, shown only once the photo has scrolled away.
class _CollapsedTitle extends StatelessWidget {
  const _CollapsedTitle({required this.name, required this.expandedHeight});
  final String name;
  final double expandedHeight;

  @override
  Widget build(BuildContext context) {
    final settings = context.dependOnInheritedWidgetOfExactType<FlexibleSpaceBarSettings>();
    var visible = true;
    if (settings != null) {
      final range = settings.maxExtent - settings.minExtent;
      visible = range <= 0 || (settings.currentExtent - settings.minExtent) / range < 0.2;
    }
    return AnimatedOpacity(
      opacity: visible ? 1 : 0,
      duration: const Duration(milliseconds: 150),
      child: Text(name, maxLines: 1, overflow: TextOverflow.ellipsis),
    );
  }
}

/// Delivery and payment, said once in plain words.
class _Promises extends StatelessWidget {
  const _Promises({required this.items});
  final List<(IconData, String, String)> items;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return DecoratedBox(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(OrxRadius.md),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Column(
        children: [
          for (var i = 0; i < items.length; i++) ...[
            if (i > 0) Divider(height: 1, color: theme.colorScheme.outlineVariant),
            Padding(
              padding: const EdgeInsets.all(OrxSpace.s4),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    padding: const EdgeInsets.all(OrxSpace.s2),
                    decoration: BoxDecoration(color: OrxColors.warmSand, borderRadius: BorderRadius.circular(OrxRadius.md)),
                    child: Icon(items[i].$1, color: OrxColors.kivuBlue),
                  ),
                  const SizedBox(width: OrxSpace.s3),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(items[i].$2, style: theme.textTheme.titleMedium),
                        const SizedBox(height: OrxSpace.s1),
                        Text(items[i].$3, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// Price and the basket button, always in reach at the bottom of the screen.
class _ActionBar extends StatelessWidget {
  const _ActionBar({required this.product});
  final Product product;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final scope = AppScope.of(context);
    return DecoratedBox(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        border: Border(top: BorderSide(color: theme.colorScheme.outlineVariant)),
        boxShadow: OrxShadows.elevation1,
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s3, OrxSpace.s4, OrxSpace.s3),
          child: ListenableBuilder(
            listenable: Listenable.merge([scope.basket, scope.session]),
            builder: (context, _) {
              final inBasket = scope.basket.quantityOf(product.id) > 0;
              return Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(formatRwf(product.priceRwf), style: OrxTypography.of(context).price),
                            Text(
                              inBasket ? l.inBasket : product.unit,
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: inBasket ? OrxStatusColors.of(context).success : theme.colorScheme.onSurfaceVariant,
                                fontWeight: inBasket ? FontWeight.w600 : null,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: OrxSpace.s3),
                      if (product.inStock)
                        inBasket ? AddToBasket(product: product) : Flexible(flex: 2, child: AddToBasket(product: product, expand: true))
                      else
                        Flexible(flex: 2, child: OrxButton(label: l.outOfStock, expand: true, onPressed: null)),
                    ],
                  ),
                  if (product.inStock && !scope.session.signedIn)
                    Padding(
                      padding: const EdgeInsets.only(top: OrxSpace.s2),
                      child: Text(l.signInToBuy, style: theme.textTheme.bodySmall, textAlign: TextAlign.center),
                    ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}
