import 'package:flutter/material.dart';

import 'app_scope.dart';
import 'l10n/app_localizations.dart';
import 'mall/basket_screen.dart';
import 'mall/orders_screen.dart';
import 'mall/shop_screen.dart';
import 'travel/travel_screen.dart';
import 'weekly/weekly_screen.dart';

/// Bottom navigation: Shop, Travel, Basket (with item count), Weekly basket, Orders.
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
          // Keyed by language: product names come from the API in that language.
          ShopScreen(key: ValueKey(l.localeName)),
          const TravelScreen(),
          BasketScreen(onStartShopping: () => setState(() => _tab = 0)),
          // A fresh list each time the tab is opened.
          WeeklyScreen(key: ValueKey('$_weeklyVisits-${l.localeName}')),
          OrdersScreen(key: ValueKey(_ordersVisits)),
        ],
      ),
      bottomNavigationBar: ListenableBuilder(
        listenable: basket,
        builder: (context, _) {
          final count = basket.itemCount;
          final theme = Theme.of(context);
          // Kinyarwanda tab names are longer: without the wide letter spacing they fit on one line.
          final tight = l.localeName != 'en';
          final bar = NavigationBar(
            selectedIndex: _tab,
            onDestinationSelected: (i) {
              if (i == 2 && _tab != 2) basket.load();
              if (i == 3 && _tab != 3) _weeklyVisits++;
              if (i == 4 && _tab != 4) _ordersVisits++;
              setState(() => _tab = i);
            },
            destinations: [
              NavigationDestination(icon: const Icon(Icons.storefront_outlined), selectedIcon: const Icon(Icons.storefront), label: l.navShop),
              NavigationDestination(icon: const Icon(Icons.landscape_outlined), selectedIcon: const Icon(Icons.landscape), label: l.navTravel),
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
          if (!tight) return bar;
          final label = theme.navigationBarTheme.labelTextStyle?.resolve(const {}) ?? theme.textTheme.labelMedium;
          return Theme(
            data: theme.copyWith(
              navigationBarTheme: theme.navigationBarTheme.copyWith(labelTextStyle: WidgetStatePropertyAll(label?.copyWith(letterSpacing: 0))),
            ),
            child: bar,
          );
        },
      ),
    );
  }
}
