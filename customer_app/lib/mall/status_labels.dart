import 'package:orx_ui/orx_ui.dart';

import '../l10n/app_localizations.dart';

/// A status chip's label in the customer's language (the "Statuses" sheet of
/// translations/ORELAXER-app-Kinyarwanda.xlsx). Others keep the English label.
String statusLabel(L l, OrxStatus status) => switch (status) {
  OrderStatus.placed => l.statusOrderPlaced,
  OrderStatus.confirmed => l.statusOrderConfirmed,
  OrderStatus.procuring => l.statusOrderProcuring,
  OrderStatus.packed => l.statusOrderPacked,
  OrderStatus.completed => l.statusOrderCompleted,
  OrderStatus.cancelled => l.statusOrderCancelled,
  PaymentStatus.unpaid => l.statusPaymentUnpaid,
  PaymentStatus.pending => l.statusPaymentPending,
  PaymentStatus.paid => l.statusPaymentPaid,
  PaymentStatus.failed => l.statusPaymentFailed,
  PaymentStatus.expired => l.statusPaymentExpired,
  PaymentStatus.refunded => l.statusPaymentRefunded,
  PaymentStatus.partiallyRefunded => l.statusPaymentPartiallyRefunded,
  DeliveryStatus.notScheduled => l.statusDeliveryNotScheduled,
  DeliveryStatus.scheduled => l.statusDeliveryScheduled,
  DeliveryStatus.assigned => l.statusDeliveryAssigned,
  DeliveryStatus.outForDelivery => l.statusDeliveryOutForDelivery,
  DeliveryStatus.delivered => l.statusDeliveryDelivered,
  DeliveryStatus.failedAttempt => l.statusDeliveryFailedAttempt,
  DeliveryStatus.returned => l.statusDeliveryReturned,
  DeliveryStatus.cancelled => l.statusDeliveryCancelled,
  RecurringStatus.active => l.statusWeeklyActive,
  RecurringStatus.paused => l.statusWeeklyPaused,
  RecurringStatus.cancelled => l.statusWeeklyCancelled,
  RecurringDeliveryStatus.upcoming => l.statusWeeklyDeliveryUpcoming,
  RecurringDeliveryStatus.skipped => l.statusWeeklyDeliverySkipped,
  RecurringDeliveryStatus.ordered => l.statusWeeklyDeliveryOrdered,
  RecurringDeliveryStatus.missed => l.statusWeeklyDeliveryMissed,
  _ => status.label,
};
