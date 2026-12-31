import 'package:flutter/widgets.dart';

import 'api/api_client.dart';
import 'api/session.dart';
import 'language.dart';
import 'mall/basket_controller.dart';
import 'notifications/notifications_controller.dart';
import 'travel/travel_repository.dart';

/// App-wide services, created once in main.dart (or by a test).
class AppScope extends InheritedWidget {
  const AppScope({super.key, required this.api, required this.basket, required this.travel, required this.language, required this.notifications, required super.child});

  final ApiClient api;
  final BasketController basket;
  final TravelRepository travel;
  final LanguageController language;
  final NotificationsController notifications;
  Session get session => api.session;

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'No AppScope above this widget');
    return scope!;
  }

  @override
  bool updateShouldNotify(AppScope oldWidget) => api != oldWidget.api || basket != oldWidget.basket || travel != oldWidget.travel || language != oldWidget.language || notifications != oldWidget.notifications;
}
