import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';
import 'order_screen.dart';

/// SH-026 order history, with sign-out.
class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key});

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  Future<List<Order>>? _orders;
  bool _wasSignedIn = false;

  void _load() => setState(() {
        _orders = AppScope.of(context).api.orders();
      });

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scope = AppScope.of(context);
    return ListenableBuilder(
      listenable: scope.session,
      builder: (context, _) {
        final signedIn = scope.session.signedIn;
        if (signedIn && (!_wasSignedIn || _orders == null)) _orders = scope.api.orders();
        _wasSignedIn = signedIn;
        return Scaffold(
          appBar: AppBar(
            title: Text(l.ordersTitle),
            actions: [
              if (signedIn) TextButton(onPressed: () => scope.api.signOut(), child: Text(l.signOut)),
              const SizedBox(width: OrxSpace.s2),
            ],
          ),
          body: !signedIn
              ? SignInPrompt(title: l.ordersTitle)
              : Loader<List<Order>>(
                  future: _orders,
                  onRetry: _load,
                  builder: (context, orders) => RefreshIndicator(
                    onRefresh: () async {
                      _load();
                      await _orders;
                    },
                    child: orders.isEmpty
                        ? ListView(children: [OrxEmptyState(title: l.ordersEmpty, message: l.ordersEmptyHint)])
                        : ListView.separated(
                            padding: const EdgeInsets.all(OrxSpace.s4),
                            itemCount: orders.length + 1,
                            separatorBuilder: (_, _) => const SizedBox(height: OrxSpace.s3),
                            itemBuilder: (context, i) {
                              if (i == 0) {
                                final who = scope.session.user;
                                return Text(l.signedInAs(who?.name ?? localPhone(who?.phone ?? '')), style: Theme.of(context).textTheme.bodySmall);
                              }
                              return _OrderCard(order: orders[i - 1], onBack: _load);
                            },
                          ),
                  ),
                ),
        );
      },
    );
  }
}

class _OrderCard extends StatelessWidget {
  const _OrderCard({required this.order, required this.onBack});
  final Order order;
  final VoidCallback onBack;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final t = Theme.of(context).textTheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () async {
          await Navigator.of(context).push(MaterialPageRoute(builder: (_) => OrderScreen(orderId: order.id, initial: order)));
          onBack();
        },
        child: Padding(
          padding: const EdgeInsets.all(OrxSpace.s4),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(child: Text(order.number, style: t.titleMedium)),
                  OrxPrice(amount: order.totalRwf),
                ],
              ),
              Text('${l.placedOn(formatDateTime(order.createdAt))} · ${l.itemCount(order.itemCount)}', style: t.bodySmall),
              const SizedBox(height: OrxSpace.s2),
              OrderChips(order: order),
            ],
          ),
        ),
      ),
    );
  }
}
