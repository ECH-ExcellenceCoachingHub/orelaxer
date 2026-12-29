import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../language.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';

/// SH-001 Mall home: search, categories and every product.
class ShopScreen extends StatefulWidget {
  const ShopScreen({super.key});

  @override
  State<ShopScreen> createState() => _ShopScreenState();
}

class _ShopScreenState extends State<ShopScreen> {
  Future<List<Category>>? _categories;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _categories ??= AppScope.of(context).api.categories();
  }

  void _openSearch(String q) {
    final query = q.trim();
    if (query.isEmpty) return;
    Navigator.of(context).push(MaterialPageRoute(builder: (_) => ProductListScreen.search(query)));
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final t = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: Text(l.mallName), actions: const [LanguageButton()]),
      body: ProductList(
        key: const ValueKey('all'),
        header: [
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s4, OrxSpace.s4, OrxSpace.s2),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SearchBar(
                    hintText: l.searchHint,
                    leading: const Icon(Icons.search),
                    textInputAction: TextInputAction.search,
                    onSubmitted: _openSearch,
                    elevation: const WidgetStatePropertyAll(0),
                  ),
                  const SizedBox(height: OrxSpace.s4),
                  Text(l.shopTitle, style: t.titleLarge),
                  const SizedBox(height: OrxSpace.s1),
                  Text(l.shopIntro, style: t.bodyMedium?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant)),
                ],
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: FutureBuilder<List<Category>>(
              future: _categories,
              builder: (context, snap) => CategoryChips(categories: snap.data ?? const []),
            ),
          ),
        ],
        onRefresh: () async => setState(() => _categories = AppScope.of(context).api.categories()),
      ),
    );
  }
}

/// Horizontal category links.
class CategoryChips extends StatelessWidget {
  const CategoryChips({super.key, required this.categories, this.current});
  final List<Category> categories;
  final String? current;

  @override
  Widget build(BuildContext context) {
    if (categories.isEmpty) return const SizedBox(height: OrxSpace.s4);
    return SizedBox(
      height: OrxSize.touchMin + OrxSpace.s4,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4, vertical: OrxSpace.s2),
        itemCount: categories.length,
        separatorBuilder: (_, _) => const SizedBox(width: OrxSpace.s2),
        itemBuilder: (context, i) {
          final c = categories[i];
          return ChoiceChip(
            label: Text(c.name),
            selected: c.slug == current,
            onSelected: c.slug == current
                ? null
                : (_) => Navigator.of(context).push(MaterialPageRoute(builder: (_) => ProductListScreen.category(c, categories))),
          );
        },
      ),
    );
  }
}

/// SH-002 category listing and SH-004 search results.
class ProductListScreen extends StatelessWidget {
  const ProductListScreen.category(Category this.category, this.categories, {super.key}) : query = null;
  const ProductListScreen.search(String this.query, {super.key})
      : category = null,
        categories = const [];

  final Category? category;
  final List<Category> categories;
  final String? query;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(category?.name ?? l.resultsFor(query!))),
      body: ProductList(
        category: category?.slug,
        query: query,
        header: [
          if (category != null) SliverToBoxAdapter(child: CategoryChips(categories: categories, current: category!.slug)),
        ],
        empty: query != null
            ? OrxEmptyState(icon: Icons.search_off, title: l.noResults(query!), message: l.noResultsHint)
            : OrxEmptyState(title: l.emptyCategory, message: l.emptyCategoryHint),
      ),
    );
  }
}

/// A paged product grid with pull-to-refresh and "Show more".
class ProductList extends StatefulWidget {
  const ProductList({super.key, this.category, this.query, this.header = const [], this.empty, this.onRefresh});

  final String? category;
  final String? query;
  final List<Widget> header;
  final Widget? empty;
  final Future<void> Function()? onRefresh;

  @override
  State<ProductList> createState() => _ProductListState();
}

class _ProductListState extends State<ProductList> {
  final _items = <Product>[];
  int _page = 0;
  int _total = 0;
  bool _loading = false;
  Object? _error;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_page == 0 && !_loading) _load();
  }

  Future<void> _load({bool reset = false}) async {
    if (_loading) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final next = reset ? 1 : _page + 1;
      final res = await AppScope.of(context).api.products(category: widget.category, query: widget.query, page: next);
      if (!mounted) return;
      setState(() {
        if (reset) _items.clear();
        _items.addAll(res.items);
        _page = res.page;
        _total = res.total;
      });
    } catch (e) {
      if (mounted) setState(() => _error = e);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _refresh() async {
    await widget.onRefresh?.call();
    await _load(reset: true);
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final slivers = <Widget>[
      ...widget.header,
      if (_error != null && _items.isEmpty)
        SliverFillRemaining(hasScrollBody: false, child: ErrorView(error: _error!, onRetry: () => _load(reset: true)))
      else if (_items.isEmpty && _loading)
        const SliverFillRemaining(hasScrollBody: false, child: Center(child: CircularProgressIndicator()))
      else if (_items.isEmpty)
        SliverFillRemaining(hasScrollBody: false, child: widget.empty ?? OrxEmptyState(title: l.emptyCategory))
      else ...[
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s2, OrxSpace.s4, OrxSpace.s4),
          sliver: ProductGrid(products: _items),
        ),
        if (_items.length < _total)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(OrxSpace.s4, 0, OrxSpace.s4, OrxSpace.s6),
              child: OrxButton(label: l.loadMore, variant: OrxButtonVariant.secondary, loading: _loading, expand: true, onPressed: _load),
            ),
          ),
      ],
    ];
    return RefreshIndicator(onRefresh: _refresh, child: CustomScrollView(slivers: slivers));
  }
}
