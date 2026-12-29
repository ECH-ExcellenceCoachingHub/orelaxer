import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';
import 'product_screen.dart';
import 'shop_screen.dart';

/// The shop's search bar. Tapping it opens a full-screen search that suggests
/// products letter by letter, in English or Kinyarwanda, as the customer types.
class ProductSearchBar extends StatefulWidget {
  const ProductSearchBar({super.key});

  /// Wait this long after a keystroke before asking the API, so fast typing sends one request.
  static const debounce = Duration(milliseconds: 250);

  @override
  State<ProductSearchBar> createState() => _ProductSearchBarState();
}

class _ProductSearchBarState extends State<ProductSearchBar> {
  final _controller = SearchController();

  // The newest query; an older reply that arrives late is dropped.
  String _latest = '';
  Iterable<Widget> _last = const [];

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _seeAll(String q) {
    final query = q.trim();
    if (query.isEmpty) return;
    _controller.closeView(query);
    Navigator.of(context).push(MaterialPageRoute(builder: (_) => ProductListScreen.search(query)));
  }

  void _open(Product p) {
    _controller.closeView(_controller.text);
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ProductScreen(slug: p.slug, initial: p),
      ),
    );
  }

  Future<Iterable<Widget>> _suggestions(BuildContext context, SearchController controller) async {
    final l = L.of(context);
    final query = controller.text.trim();
    _latest = query;
    if (query.isEmpty) return _last = const [];

    await Future<void>.delayed(ProductSearchBar.debounce);
    if (query != _latest || !context.mounted) return _last;

    try {
      final page = await AppScope.of(context).api.products(query: query, pageSize: 6);
      if (query != _latest) return _last;
      return _last = [
        for (final p in page.items) _SuggestionTile(product: p, query: query, onTap: () => _open(p)),
        if (page.items.isEmpty)
          ListTile(leading: const Icon(Icons.search_off), title: Text(l.noResults(query)), subtitle: Text(l.noResultsHint))
        else if (page.hasMore)
          ListTile(leading: const Icon(Icons.search), title: Text(l.searchSeeAll(query)), onTap: () => _seeAll(query)),
      ];
    } catch (_) {
      if (query != _latest) return _last;
      return _last = [ListTile(leading: const Icon(Icons.cloud_off_outlined), title: Text(l.searchUnavailable))];
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return SearchAnchor(
      searchController: _controller,
      viewHintText: l.searchHint,
      textInputAction: TextInputAction.search,
      viewOnSubmitted: _seeAll,
      builder: (context, controller) => SearchBar(
        controller: controller,
        hintText: l.searchHint,
        leading: const Icon(Icons.search),
        elevation: const WidgetStatePropertyAll(0),
        onTap: controller.openView,
        onChanged: (_) => controller.openView(),
      ),
      suggestionsBuilder: _suggestions,
    );
  }
}

class _SuggestionTile extends StatelessWidget {
  const _SuggestionTile({required this.product, required this.query, required this.onTap});
  final Product product;
  final String query;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final image = productImage(product.imageUrl);
    return ListTile(
      onTap: onTap,
      leading: ClipRRect(
        borderRadius: BorderRadius.circular(OrxRadius.sm),
        child: SizedBox.square(
          dimension: OrxSpace.s12,
          child: ColoredBox(
            color: theme.colorScheme.surface,
            child: image != null
                ? Image(image: image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox())
                : Icon(Icons.shopping_basket_outlined, color: theme.colorScheme.outlineVariant),
          ),
        ),
      ),
      title: Text.rich(highlight(product.name, query, theme.textTheme.bodyLarge, const TextStyle(fontWeight: FontWeight.w700))),
      subtitle: Text(() {
        final size = product.hasSizes ? product.sizes.map((s) => s.unit).join(' · ') : product.unit;
        return product.anyInStock ? size : '$size · ${L.of(context).outOfStock}';
      }()),
      trailing: Text(
        product.hasSizes ? '${L.of(context).priceFrom} ${formatRwf(product.lowestPriceRwf)}' : formatRwf(product.priceRwf),
        style: OrxTypography.of(context).price,
      ),
    );
  }
}

/// [text] with each case-insensitive occurrence of [query] in [strong].
TextSpan highlight(String text, String query, TextStyle? base, TextStyle strong) {
  final q = query.toLowerCase();
  if (q.isEmpty) return TextSpan(text: text, style: base);
  final lower = text.toLowerCase();
  final spans = <TextSpan>[];
  var start = 0;
  while (true) {
    final i = lower.indexOf(q, start);
    if (i < 0) break;
    if (i > start) spans.add(TextSpan(text: text.substring(start, i)));
    spans.add(TextSpan(text: text.substring(i, i + q.length), style: strong));
    start = i + q.length;
  }
  if (start < text.length) spans.add(TextSpan(text: text.substring(start)));
  return TextSpan(style: base, children: spans);
}
