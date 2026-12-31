import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';
import 'shop_screen.dart';

/// A store's logo in a circle; its first letter when it has none.
class StoreLogo extends StatelessWidget {
  const StoreLogo({super.key, required this.store, this.size = 40});
  final StoreRef store;
  final double size;

  @override
  Widget build(BuildContext context) {
    final image = productImage(store.logoUrl);
    final initial = store.name.trim().isEmpty ? '?' : store.name.trim()[0].toUpperCase();
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: OrxColors.warmSand,
          border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
          image: image == null ? null : DecorationImage(image: image, fit: BoxFit.cover, onError: (_, _) {}),
        ),
        alignment: Alignment.center,
        child: image == null
            ? Text(initial, style: Theme.of(context).textTheme.titleMedium?.copyWith(color: OrxColors.kivuBlue, fontSize: size * 0.42))
            : null,
      ),
    );
  }
}

void openStore(BuildContext context, StoreRef store) =>
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => StoreScreen(slug: store.slug, initial: store)));

/// The shop's stores side by side, for the Shop home. Hidden when there are none.
class StoresRow extends StatelessWidget {
  const StoresRow({super.key, required this.stores});
  final List<Store> stores;

  @override
  Widget build(BuildContext context) {
    if (stores.isEmpty) return const SizedBox.shrink();
    final l = L.of(context);
    final theme = Theme.of(context);
    final textScale = MediaQuery.textScalerOf(context).scale(1);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s2, OrxSpace.s1, 0),
          child: Row(
            children: [
              Expanded(child: Semantics(header: true, child: Text(l.storesTitle, style: theme.textTheme.titleMedium))),
              TextButton(
                onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => StoresScreen(initial: stores))),
                child: Text(l.seeAll),
              ),
            ],
          ),
        ),
        SizedBox(
          height: 64 + 48 * textScale,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
            itemCount: stores.length,
            separatorBuilder: (_, _) => const SizedBox(width: OrxSpace.s2),
            itemBuilder: (context, i) {
              final s = stores[i];
              return SizedBox(
                width: 88,
                child: InkWell(
                  borderRadius: BorderRadius.circular(OrxRadius.md),
                  onTap: () => openStore(context, s),
                  child: Padding(
                    padding: const EdgeInsets.all(OrxSpace.s1),
                    child: Column(
                      children: [
                        StoreLogo(store: s, size: 56),
                        const SizedBox(height: OrxSpace.s1),
                        Text(s.name, style: theme.textTheme.bodySmall, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

/// Every store, as a list.
class StoresScreen extends StatefulWidget {
  const StoresScreen({super.key, this.initial});
  final List<Store>? initial;

  @override
  State<StoresScreen> createState() => _StoresScreenState();
}

class _StoresScreenState extends State<StoresScreen> {
  Future<List<Store>>? _future;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _future ??= widget.initial != null ? Future.value(widget.initial) : AppScope.of(context).api.stores();
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(l.storesTitle)),
      body: RefreshIndicator(
        onRefresh: () async {
          final next = AppScope.of(context).api.stores();
          setState(() => _future = next);
          await next.catchError((_) => <Store>[]);
        },
        child: Loader<List<Store>>(
          future: _future,
          onRetry: () => setState(() => _future = AppScope.of(context).api.stores()),
          builder: (context, stores) => ListView.separated(
            padding: const EdgeInsets.symmetric(vertical: OrxSpace.s2),
            itemCount: stores.length + 1,
            separatorBuilder: (_, i) => i == 0 ? const SizedBox.shrink() : const Divider(height: 1, indent: OrxSpace.s4 + 48 + OrxSpace.s3),
            itemBuilder: (context, i) {
              if (i == 0) {
                return Padding(
                  padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s2, OrxSpace.s4, OrxSpace.s2),
                  child: Text(l.storesIntro, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                );
              }
              final s = stores[i - 1];
              return ListTile(
                minTileHeight: OrxSize.touchMin + OrxSpace.s4,
                leading: StoreLogo(store: s, size: 48),
                title: Text(s.name),
                subtitle: Text([if (s.area != null && s.area!.isNotEmpty) s.area!, l.storeProductCount(s.productCount)].join(' · ')),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => openStore(context, s),
              );
            },
          ),
        ),
      ),
    );
  }
}

/// One store: cover photo, logo, where it is, what it's about, and everything it sells.
class StoreScreen extends StatefulWidget {
  const StoreScreen({super.key, required this.slug, this.initial});
  final String slug;
  final StoreRef? initial;

  @override
  State<StoreScreen> createState() => _StoreScreenState();
}

class _StoreScreenState extends State<StoreScreen> {
  Future<Store?>? _future;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _future ??= AppScope.of(context).api.store(widget.slug);
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return FutureBuilder<Store?>(
      future: _future,
      builder: (context, snap) {
        final store = snap.data;
        if (snap.connectionState == ConnectionState.done && store == null && !snap.hasError) {
          return Scaffold(
            appBar: AppBar(),
            body: OrxEmptyState(icon: Icons.storefront_outlined, title: l.storeNotFound),
          );
        }
        if (snap.hasError && widget.initial == null) {
          return Scaffold(
            appBar: AppBar(),
            body: ErrorView(error: snap.error!, onRetry: () => setState(() => _future = AppScope.of(context).api.store(widget.slug))),
          );
        }
        final ref = store ?? widget.initial;
        if (ref == null) return Scaffold(appBar: AppBar(), body: const LoadingView());
        return Scaffold(
          appBar: AppBar(title: Text(ref.name)),
          body: ProductList(
            store: widget.slug,
            header: [SliverToBoxAdapter(child: _StoreHeader(store: ref, details: store))],
            empty: OrxEmptyState(icon: Icons.storefront_outlined, title: l.storeEmpty),
          ),
        );
      },
    );
  }
}

class _StoreHeader extends StatelessWidget {
  const _StoreHeader({required this.store, this.details});
  final StoreRef store;

  /// The full store once loaded: cover, area and description.
  final Store? details;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final cover = productImage(details?.coverUrl);
    final description = details?.description?.trim() ?? '';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (cover != null)
          AspectRatio(
            aspectRatio: 16 / 9,
            child: Image(image: cover, fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => const ColoredBox(color: OrxColors.warmSand)),
          ),
        Padding(
          padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s4, OrxSpace.s4, OrxSpace.s2),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  StoreLogo(store: store, size: 56),
                  const SizedBox(width: OrxSpace.s3),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(store.name, style: theme.textTheme.titleLarge),
                        if (details?.area != null && details!.area!.isNotEmpty)
                          Row(
                            children: [
                              Icon(Icons.place_outlined, size: 16, color: theme.colorScheme.onSurfaceVariant),
                              const SizedBox(width: OrxSpace.s1),
                              Flexible(child: Text(details!.area!, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant))),
                            ],
                          ),
                      ],
                    ),
                  ),
                ],
              ),
              if (description.isNotEmpty) ...[
                const SizedBox(height: OrxSpace.s3),
                Text(description, style: theme.textTheme.bodyLarge),
              ],
              const SizedBox(height: OrxSpace.s4),
              Semantics(header: true, child: Text(l.storeProducts, style: theme.textTheme.titleMedium)),
            ],
          ),
        ),
      ],
    );
  }
}
