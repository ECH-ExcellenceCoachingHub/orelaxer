import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:orx_ui/orx_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import 'api/api_client.dart';
import 'api/models.dart';
import 'api/phone_verifier.dart';
import 'l10n/app_localizations.dart';

/// The message to show for something that went wrong.
String errorMessage(BuildContext context, Object error) {
  final l = L.of(context);
  if (error is ApiException) return error.isNetwork ? l.networkError : error.message;
  if (error is SignedOutException) return l.sessionEnded;
  if (error is PhoneSignInException) {
    return switch (error.error) {
      PhoneSignInError.badPhone => l.signInBadPhone,
      PhoneSignInError.wrongCode => l.signInWrongCode,
      PhoneSignInError.codeExpired => l.signInCodeExpired,
      PhoneSignInError.tooMany => l.signInTooMany,
      PhoneSignInError.smsLimit => l.signInSmsLimit,
      PhoneSignInError.unavailable => l.signInUnavailable,
      PhoneSignInError.failed => l.signInFailed,
    };
  }
  return l.genericError;
}

void showError(BuildContext context, Object error) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(errorMessage(context, error))));
}

/// Kigali is UTC+2 all year.
DateTime kigali(DateTime t) => t.toUtc().add(const Duration(hours: 2));

/// Today's date in Kigali, "2026-12-22". [clock] is for tests.
DateTime Function() clock = DateTime.now;
String kigaliToday() => DateFormat('yyyy-MM-dd').format(kigali(clock()));

/// "14:05" in Kigali time.
String formatTime(DateTime t) => DateFormat('HH:mm').format(kigali(t));

/// "Today", "Tomorrow" or "Fri 25 Dec" for a calendar day.
String dayLabel(BuildContext context, String day) {
  final l = L.of(context);
  final today = DateTime.parse('${kigaliToday()}T00:00:00Z');
  final d = DateTime.parse('${day}T00:00:00Z');
  final diff = d.difference(today).inDays;
  if (diff == 0) return l.today;
  if (diff == 1) return l.tomorrow;
  return DateFormat('EEE d MMM').format(d);
}

String reasonLabel(L l, FailReason r) => switch (r) {
      FailReason.customerAbsent => l.reasonCustomerAbsent,
      FailReason.wrongAddress => l.reasonWrongAddress,
      FailReason.refused => l.reasonRefused,
      FailReason.unreachable => l.reasonUnreachable,
      FailReason.unsafe => l.reasonUnsafe,
      FailReason.other => l.reasonOther,
    };

/// Opens the phone dialler. Customers' numbers are never shown in a list, only dialled.
Future<void> callNumber(String e164) => launchUrl(Uri(scheme: 'tel', path: e164));

/// Opens the maps app searching for the address; no maps key needed.
Future<void> openDirections(StopOrder order) => launchUrl(
      Uri.https('www.google.com', '/maps/search/', {'api': '1', 'query': '${order.address}, ${order.zoneName}, Rwanda'}),
      mode: LaunchMode.externalApplication,
    );

/// Loading, error and data states for one async load.
class Loader<T> extends StatelessWidget {
  const Loader({super.key, required this.future, required this.builder, required this.onRetry});

  final Future<T>? future;
  final Widget Function(BuildContext context, T data) builder;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return FutureBuilder<T>(
      future: future,
      builder: (context, snap) {
        if (snap.hasError) {
          return OrxEmptyState(
            icon: Icons.cloud_off_outlined,
            title: l.unavailableTitle,
            message: errorMessage(context, snap.error!),
            action: OrxButton(label: l.retry, onPressed: onRetry),
          );
        }
        if (snap.connectionState != ConnectionState.done) return const Center(child: CircularProgressIndicator());
        return builder(context, snap.data as T);
      },
    );
  }
}
