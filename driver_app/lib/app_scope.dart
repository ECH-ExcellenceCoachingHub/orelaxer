import 'package:flutter/widgets.dart';

import 'api/api_client.dart';
import 'api/session.dart';
import 'gps/tracker.dart';

/// App-wide services, created once in main.dart (or by a test).
class AppScope extends InheritedWidget {
  const AppScope({super.key, required this.api, required this.tracker, required super.child});

  final ApiClient api;
  final LocationTracker tracker;
  Session get session => api.session;

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'No AppScope above this widget');
    return scope!;
  }

  @override
  bool updateShouldNotify(AppScope oldWidget) => api != oldWidget.api || tracker != oldWidget.tracker;
}
