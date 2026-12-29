import 'dart:async';

import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../mall/common.dart';

/// One item while a weekly basket (or one delivery) is being edited.
@immutable
class WeeklyItem {
  const WeeklyItem({required this.productId, required this.name, required this.unit, required this.priceRwf, required this.available, required this.quantity, this.imageUrl});

  final String productId, name, unit;
  final String? imageUrl;
  final int priceRwf, quantity;
  final bool available;

  WeeklyItem withQuantity(int q) =>
      WeeklyItem(productId: productId, name: name, unit: unit, priceRwf: priceRwf, available: available, quantity: q, imageUrl: imageUrl);

  factory WeeklyItem.fromLine(RecurringLine l) =>
      WeeklyItem(productId: l.productId, name: l.name, unit: l.unit, priceRwf: l.priceRwf, available: l.available, quantity: l.quantity, imageUrl: l.imageUrl);

  factory WeeklyItem.fromBasketLine(BasketLine l) =>
      WeeklyItem(productId: l.productId, name: l.name, unit: l.unit, priceRwf: l.unitPriceRwf, available: l.available, quantity: l.quantity, imageUrl: l.imageUrl);

  factory WeeklyItem.fromProduct(Product p) =>
      WeeklyItem(productId: p.id, name: p.name, unit: p.unit, priceRwf: p.priceRwf, available: p.inStock, quantity: 1, imageUrl: p.imageUrl);
}

Map<String, int> itemsToMap(List<WeeklyItem> items) => {for (final i in items) i.productId: i.quantity};

/// Available items only, at today's prices.
int itemsSubtotal(List<WeeklyItem> items) => items.where((i) => i.available).fold(0, (n, i) => n + i.priceRwf * i.quantity);

/// The items of a weekly basket or of one delivery: quantity, remove, and
/// "Add items" to pick more from the Mall.
class WeeklyItemsEditor extends StatelessWidget {
  const WeeklyItemsEditor({super.key, required this.items, required this.onChanged, this.error});

  final List<WeeklyItem> items;
  final ValueChanged<List<WeeklyItem>> onChanged;
  final String? error;

  Future<void> _add(BuildContext context) async {
    final picked = await showModalBottomSheet<Product>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (_) => const ProductPicker(),
    );
    if (picked == null) return;
    final i = items.indexWhere((x) => x.productId == picked.id);
    if (i >= 0) {
      onChanged([...items]..[i] = items[i].withQuantity((items[i].quantity + 1).clamp(1, 99)));
    } else {
      onChanged([...items, WeeklyItem.fromProduct(picked)]);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (var i = 0; i < items.length; i++)
          OrxBasketLine(
            name: items[i].name,
            size: items[i].available ? items[i].unit : '${items[i].unit} · ${l.weeklyOutOfStockNote}',
            unitPrice: items[i].priceRwf,
            quantity: items[i].quantity,
            image: productImage(items[i].imageUrl),
            eachLabel: l.each,
            removeLabel: l.remove,
            onRemove: () => onChanged([...items]..removeAt(i)),
            stepper: OrxQuantityStepper(
              value: items[i].quantity,
              min: 1,
              itemName: items[i].name,
              onChanged: (q) => onChanged([...items]..[i] = items[i].withQuantity(q)),
            ),
          ),
        if (error != null)
          Padding(
            padding: const EdgeInsets.only(top: OrxSpace.s2),
            child: Text(error!, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.error)),
          ),
        const SizedBox(height: OrxSpace.s3),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: OrxButton(label: l.weeklyAddItems, icon: Icons.add, variant: OrxButtonVariant.secondary, onPressed: () => _add(context)),
        ),
      ],
    );
  }
}

/// Bottom sheet: search the Mall and pick one product.
class ProductPicker extends StatefulWidget {
  const ProductPicker({super.key});

  @override
  State<ProductPicker> createState() => _ProductPickerState();
}

class _ProductPickerState extends State<ProductPicker> {
  Future<ProductPage>? _page;
  Timer? _debounce;
  String _query = '';

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _page ??= _load();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  Future<ProductPage> _load() => AppScope.of(context).api.products(query: _query, pageSize: 50);

  void _search(String q) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 300), () {
      if (!mounted) return;
      setState(() {
        _query = q.trim();
        _page = _load();
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.8,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(OrxSpace.s4, 0, OrxSpace.s4, OrxSpace.s3),
              child: SearchBar(
                hintText: l.weeklyFindProduct,
                leading: const Icon(Icons.search),
                onChanged: _search,
                onSubmitted: _search,
                textInputAction: TextInputAction.search,
              ),
            ),
            Expanded(
              child: Loader<ProductPage>(
                future: _page,
                onRetry: () => setState(() {
                  _page = _load();
                }),
                builder: (context, page) {
                  // Each size is its own row: a weekly basket holds one exact size.
                  final rows = [
                    for (final p in page.items)
                      if (p.hasSizes) ...[for (final s in p.sizes) p.inSize(s)] else p,
                  ];
                  if (rows.isEmpty) return OrxEmptyState(icon: Icons.search_off, title: l.weeklyNoProducts);
                  return ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
                    itemCount: rows.length,
                    separatorBuilder: (_, _) => const Divider(height: 1),
                    itemBuilder: (context, i) {
                      final p = rows[i];
                      return ListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Text(p.name),
                        subtitle: Text(p.inStock ? '${p.unit} · ${formatRwf(p.priceRwf)}' : '${p.unit} · ${l.outOfStock}'),
                        trailing: Semantics(
                          label: l.addNamed(p.hasSizes ? '${p.name} ${p.unit}' : p.name),
                          excludeSemantics: true,
                          child: OrxButton(label: l.add, icon: Icons.add, variant: OrxButtonVariant.secondary, onPressed: () => Navigator.of(context).pop(p)),
                        ),
                        onTap: () => Navigator.of(context).pop(p),
                        titleTextStyle: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w600),
                      );
                    },
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
