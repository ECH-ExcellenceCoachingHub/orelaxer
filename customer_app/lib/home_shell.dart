import 'package:flutter/material.dart';

import 'app_scope.dart';
import 'l10n/app_localizations.dart';
import 'mall/basket_screen.dart';
import 'mall/orders_screen.dart';
import 'mall/shop_screen.dart';
import 'weekly/weekly_screen.dart';

/// Bottom navigation: Shop, Basket (with item count), Weekly basket, Orders.
class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tab = 0;
  int _weeklyVisits = 0;
  int _ordersVisits = 0;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final basket = AppScope.of(context).basket;
    return Scaffold(
      body: IndexedStack(
        index: _tab,
        children: [
          const ShopScreen(),
          BasketScreen(onStartShopping: () => setState(() => _tab = 0)),
          // A fresh list each time the tab is opened.
          WeeklyScreen(key: ValueKey(_weeklyVisits)),
          OrdersScreen(key: ValueKey(_ordersVisits)),
        ],
      ),
      bottomNavigationBar: ListenableBuilder(
        listenable: basket,
        builder: (context, _) {
          final count = basket.itemCount;
          return NavigationBar(
            selectedIndex: _tab,
            onDestinationSelected: (i) {
              if (i == 1 && _tab != 1) basket.load();
              if (i == 2 && _tab != 2) _weeklyVisits++;
              if (i == 3 && _tab != 3) _ordersVisits++;
              setState(() => _tab = i);
            },
            destinations: [
              NavigationDestination(icon: const Icon(Icons.storefront_outlined), selectedIcon: const Icon(Icons.storefront), label: l.navShop),
              NavigationDestination(
                icon: Badge(isLabelVisible: count > 0, label: Text('$count'), child: const Icon(Icons.shopping_basket_outlined)),
                selectedIcon: Badge(isLabelVisible: count > 0, label: Text('$count'), child: const Icon(Icons.shopping_basket)),
                label: l.navBasket,
                tooltip: '${l.navBasket}, ${l.itemCount(count)}',
              ),
              NavigationDestination(icon: const Icon(Icons.event_repeat_outlined), selectedIcon: const Icon(Icons.event_repeat), label: l.navWeekly),
              NavigationDestination(icon: const Icon(Icons.receipt_long_outlined), selectedIcon: const Icon(Icons.receipt_long), label: l.navOrders),
            ],
          );
        },
      ),
    );
  }
}
