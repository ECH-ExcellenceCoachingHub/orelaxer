// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class LEn extends L {
  LEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'ORELAXER';

  @override
  String get mallName => 'ORELAXER Mall';

  @override
  String get navShop => 'Shop';

  @override
  String get navBasket => 'Basket';

  @override
  String get navOrders => 'Orders';

  @override
  String get retry => 'Try again';

  @override
  String get signIn => 'Sign in';

  @override
  String get signOut => 'Sign out';

  @override
  String get shopTitle => 'Groceries delivered in Kigali';

  @override
  String get shopIntro =>
      'Order everyday essentials and pay with mobile money.';

  @override
  String get searchHint => 'Search rice, oil, eggs…';

  @override
  String get categories => 'Categories';

  @override
  String get allProducts => 'All products';

  @override
  String productCount(int count) {
    return '$count products';
  }

  @override
  String resultsFor(String query) {
    return 'Results for “$query”';
  }

  @override
  String noResults(String query) {
    return 'No products match “$query”';
  }

  @override
  String get noResultsHint => 'Check the spelling or try a shorter word.';

  @override
  String get emptyCategory => 'Nothing in this category yet';

  @override
  String get emptyCategoryHint =>
      'New products are added often. Browse the other categories in the meantime.';

  @override
  String get loadMore => 'Show more';

  @override
  String get unavailableTitle => 'The shop is not available right now';

  @override
  String get unavailableHint => 'Check your connection and try again.';

  @override
  String get add => 'Add';

  @override
  String get addToBasket => 'Add to basket';

  @override
  String addNamed(String name) {
    return 'Add $name to basket';
  }

  @override
  String get inBasket => 'In your basket';

  @override
  String get outOfStock => 'Out of stock';

  @override
  String get outOfStockHint =>
      'This item is out of stock. We\'ll show it as available again as soon as we can buy it.';

  @override
  String get weekly => 'Weekly';

  @override
  String get productNotFound => 'We couldn\'t find that product';

  @override
  String get productNotFoundHint => 'It may have been removed from the Mall.';

  @override
  String get signInToBuy => 'Sign in to add items to your basket.';

  @override
  String get basketTitle => 'Your basket';

  @override
  String get basketEmpty => 'Your basket is empty';

  @override
  String get basketEmptyHint =>
      'Add a few things from the shop and they\'ll appear here.';

  @override
  String get startShopping => 'Start shopping';

  @override
  String get remove => 'Remove';

  @override
  String get each => 'each';

  @override
  String removed(String name) {
    return '$name removed';
  }

  @override
  String get undo => 'Undo';

  @override
  String get subtotal => 'Subtotal';

  @override
  String get deliveryNote =>
      'The delivery fee is added at checkout, based on your zone.';

  @override
  String get goToCheckout => 'Go to checkout';

  @override
  String get unavailableItemsTitle => 'Some items are no longer available';

  @override
  String get unavailableItemsHint => 'Remove them to continue to checkout.';

  @override
  String get noLongerAvailable => 'No longer available';

  @override
  String get basketSignedOutTitle => 'Sign in to see your basket';

  @override
  String get signedOutHint =>
      'Your basket and orders are saved to your account, so they follow you between phone and computer.';

  @override
  String get basketUpdateFailed =>
      'We couldn\'t update your basket. Please try again.';

  @override
  String get checkoutTitle => 'Checkout';

  @override
  String get delivery => 'Delivery';

  @override
  String get deliveryZone => 'Delivery zone';

  @override
  String get deliveryZoneHint => 'The fee depends on your zone.';

  @override
  String get chooseZone => 'Choose your zone';

  @override
  String get address => 'Delivery address';

  @override
  String get addressHint =>
      'Street, house number and a landmark the driver can find.';

  @override
  String get contactPhone => 'Phone for the driver';

  @override
  String get contactPhoneHint => 'Rwandan mobile number.';

  @override
  String get note => 'Note for the driver (optional)';

  @override
  String get orderSummary => 'Order summary';

  @override
  String itemCount(int count) {
    return '$count items';
  }

  @override
  String get deliveryFee => 'Delivery';

  @override
  String get total => 'Total';

  @override
  String get placeOrder => 'Place order';

  @override
  String get payNext => 'You\'ll pay with mobile money on the next step.';

  @override
  String get noZones => 'Delivery isn\'t open yet';

  @override
  String get noZonesHint =>
      'We haven\'t opened any delivery zones. Please check back soon.';

  @override
  String get reviewBasket => 'Review basket';

  @override
  String get zoneRequired => 'Choose your delivery zone.';

  @override
  String get addressRequired =>
      'Enter your delivery address so the driver can find you.';

  @override
  String get ordersTitle => 'My orders';

  @override
  String get ordersEmpty => 'No orders yet';

  @override
  String get ordersEmptyHint =>
      'When you place an order it will show here, with its payment and delivery status.';

  @override
  String placedOn(String date) {
    return 'Placed $date';
  }

  @override
  String signedInAs(String name) {
    return 'Signed in as $name';
  }

  @override
  String get orderLabel => 'Order';

  @override
  String get paymentLabel => 'Payment';

  @override
  String get deliveryLabel => 'Delivery';

  @override
  String get items => 'Items';

  @override
  String get deliverTo => 'Deliver to';

  @override
  String get driverWillCall => 'Driver will call';

  @override
  String deliveryFeeZone(String zone) {
    return 'Delivery ($zone)';
  }

  @override
  String get orderPlaced => 'Order placed';

  @override
  String get orderPlacedHint =>
      'Pay now to confirm it. We start buying once the payment is received.';

  @override
  String get orderNotFound => 'We couldn\'t find that order';

  @override
  String get cancelOrder => 'Cancel order';

  @override
  String get cancelConfirm => 'Cancel this order? This can\'t be undone.';

  @override
  String get keepOrder => 'Keep order';

  @override
  String get orderCancelled => 'This order was cancelled.';

  @override
  String get payTitle => 'Pay with mobile money';

  @override
  String get mtn => 'MTN MoMo';

  @override
  String get airtel => 'Airtel Money';

  @override
  String get payerPhone => 'Mobile money number';

  @override
  String get payerPhoneHint => 'The number that will approve the payment.';

  @override
  String payAmount(String amount) {
    return 'Pay $amount';
  }

  @override
  String tryAgainAmount(String amount) {
    return 'Try again · $amount';
  }

  @override
  String get pendingTitle => 'Check your phone';

  @override
  String pendingBody(String amount, String phone) {
    return 'Approve the $amount payment request on $phone. Keep this screen open; it updates on its own.';
  }

  @override
  String get checkNow => 'I\'ve approved, check now';

  @override
  String get paidTitle => 'Payment received';

  @override
  String get paidBody =>
      'Thank you. We\'ll prepare your order and let you know when it\'s on the way.';

  @override
  String get failedTitle => 'Payment unsuccessful';

  @override
  String get failedBody =>
      'The payment didn\'t go through. No money was taken. Check your balance and try again.';

  @override
  String get expiredTitle => 'Payment request expired';

  @override
  String get expiredBody =>
      'The request wasn\'t approved in time. Send a new one when you\'re ready.';

  @override
  String get refundedTitle => 'Payment refunded';

  @override
  String get payerPhoneRequired =>
      'Enter the mobile money number that will pay.';

  @override
  String get signInTitle => 'Sign in to the Mall';

  @override
  String get signInIntro => 'We\'ll send a code by SMS. No password needed.';

  @override
  String get phone => 'Mobile number';

  @override
  String get phoneHint => 'e.g. 078 123 4567';

  @override
  String get sendCode => 'Send code';

  @override
  String get codeLabel => 'Enter the 6-digit code';

  @override
  String codeSentTo(String phone) {
    return 'We sent a code to $phone.';
  }

  @override
  String get changeNumber => 'Change number';

  @override
  String get continueLabel => 'Continue';

  @override
  String get resendCode => 'Send a new code';

  @override
  String resendIn(int seconds) {
    return 'Send a new code in ${seconds}s';
  }

  @override
  String get nameTitle => 'What should we call you?';

  @override
  String get nameIntro => 'Your name helps the driver find you.';

  @override
  String get yourName => 'Your name';

  @override
  String get nameRequired => 'Enter your name.';

  @override
  String get saveContinue => 'Save and continue';

  @override
  String get sessionEnded =>
      'Your session has ended. Sign in again to continue.';

  @override
  String get genericError => 'Something went wrong. Please try again.';

  @override
  String get networkError =>
      'We couldn\'t reach the shop. Check your connection and try again.';

  @override
  String get navWeekly => 'Weekly';

  @override
  String deliveryOn(String date) {
    return 'Delivery $date';
  }

  @override
  String get weeklyTitle => 'Weekly basket';

  @override
  String get weeklyIntro =>
      'Your regular groceries, delivered on the same day each week. You stay in control of every delivery.';

  @override
  String get weeklyHowItWorks => 'How it works';

  @override
  String get weeklyStep1Title => 'Choose your items';

  @override
  String get weeklyStep1Body =>
      'Pick what you buy every time and how often: weekly, every 2 weeks or every 4 weeks.';

  @override
  String get weeklyStep2Title => 'Change it until the deadline';

  @override
  String get weeklyStep2Body =>
      'Before each delivery\'s edit deadline you can change items, skip it or pause.';

  @override
  String get weeklyStep3Title => 'Pay each delivery';

  @override
  String get weeklyStep3Body =>
      'At the deadline we prepare your order at that day\'s prices. You pay it with mobile money; nothing is charged automatically.';

  @override
  String weeklyDeadlineExplained(int hours) {
    return 'The edit deadline is $hours hours before your delivery day starts.';
  }

  @override
  String get weeklyStart => 'Start a weekly basket';

  @override
  String get weeklyYours => 'Your weekly baskets';

  @override
  String get weeklyNone => 'You don\'t have a weekly basket yet.';

  @override
  String get weeklyUnavailable =>
      'New weekly baskets aren\'t available right now. Existing baskets keep running.';

  @override
  String get weeklySignedOutHint =>
      'Sign in to plan a weekly basket and manage your deliveries.';

  @override
  String weeklyNextDelivery(String date) {
    return 'Next delivery $date';
  }

  @override
  String get weeklyNoNext => 'No delivery planned';

  @override
  String get frequencyWeekly => 'Weekly';

  @override
  String get frequencyFortnightly => 'Every 2 weeks';

  @override
  String get frequencyFourWeekly => 'Every 4 weeks';

  @override
  String weeklyEvery(String frequency, String day) {
    return '$frequency on $day';
  }

  @override
  String get weeklyStatusLabel => 'Weekly basket';

  @override
  String get weeklyNewTitle => 'New weekly basket';

  @override
  String weeklyEditTitle(String name) {
    return 'Change $name';
  }

  @override
  String get weeklyEditIntro =>
      'Changes apply to every future delivery, including the next one while it can still be changed.';

  @override
  String get weeklyName => 'Name';

  @override
  String get weeklyNameHint => 'For example: Family weekly.';

  @override
  String get weeklyDefaultName => 'Family weekly';

  @override
  String get weeklyNameRequired => 'Give your basket a name.';

  @override
  String get weeklyHowOften => 'How often';

  @override
  String get weeklyZoneHint => 'The fee and delivery days depend on your zone.';

  @override
  String get weeklyDay => 'Delivery day';

  @override
  String get weeklyDayHint => 'Only the days we deliver to your zone.';

  @override
  String get weeklyChooseZoneFirst => 'Choose your zone first.';

  @override
  String get weeklyNoDays =>
      'We don\'t run weekly deliveries to this zone yet.';

  @override
  String get weeklyPhoneHint => 'Leave empty to use your account number.';

  @override
  String get weeklyItemsHint =>
      'What every delivery contains. You can change a single delivery later.';

  @override
  String get weeklyAddItems => 'Add items';

  @override
  String get weeklyFindProduct => 'Find a product';

  @override
  String get weeklyNoProducts => 'No products found';

  @override
  String get weeklyOutOfStockNote =>
      'Out of stock: left out if it isn\'t back by the deadline';

  @override
  String get weeklySummary => 'Summary';

  @override
  String get weeklyFirstDelivery => 'First delivery';

  @override
  String weeklyChangesClose(String date) {
    return 'Changes close $date';
  }

  @override
  String get weeklySubtotal => 'Items (estimate)';

  @override
  String get weeklyTotal => 'Estimated total';

  @override
  String get weeklyEstimateNote =>
      'An estimate at today\'s prices. Prices are fixed when the order is created at the deadline.';

  @override
  String get weeklyCreate => 'Start weekly basket';

  @override
  String get weeklySave => 'Save changes';

  @override
  String get weeklyNoItems => 'Add at least one item.';

  @override
  String get weeklyDayRequired => 'Choose a delivery day.';

  @override
  String get weeklyCreated =>
      'Your weekly basket is set up. We\'ll text you before each deadline.';

  @override
  String get weeklySaved => 'Changes saved.';

  @override
  String get weeklySchedule => 'Schedule';

  @override
  String get weeklyNext => 'Next delivery';

  @override
  String weeklyDeadline(String date) {
    return 'Change or skip before $date';
  }

  @override
  String get weeklyLocked => 'Items are locked';

  @override
  String get weeklyLockedBody =>
      'The edit deadline has passed. We\'re preparing the order; changes apply from the next delivery.';

  @override
  String get weeklyOnlyThis => 'Changed for this delivery only';

  @override
  String get weeklyUnavailableItem => 'Unavailable today';

  @override
  String get weeklyChangeThis => 'Change this delivery';

  @override
  String weeklyChangeThisTitle(String date) {
    return 'Delivery $date';
  }

  @override
  String get weeklyChangeThisIntro =>
      'These changes apply to this delivery only. Your basket stays the same for the ones after it.';

  @override
  String get weeklySaveThis => 'Save this delivery';

  @override
  String get weeklySkip => 'Skip this delivery';

  @override
  String weeklySkipConfirm(String date) {
    return 'Skip the delivery on $date? Your next one will be planned automatically.';
  }

  @override
  String get weeklySkipYes => 'Skip it';

  @override
  String get weeklyKeep => 'Keep it';

  @override
  String get weeklyEdit => 'Change basket';

  @override
  String get weeklyPause => 'Pause';

  @override
  String get weeklyPauseUntil => 'Pause until';

  @override
  String get weeklyPauseHelp => 'No deliveries before this date.';

  @override
  String weeklyPaused(String date) {
    return 'Paused until $date';
  }

  @override
  String get weeklyPausedBody =>
      'Your next delivery is planned for after the pause.';

  @override
  String get weeklyResume => 'Resume now';

  @override
  String get weeklyCancel => 'Cancel weekly basket';

  @override
  String get weeklyCancelConfirm =>
      'Cancel this weekly basket? Orders already created stay as they are.';

  @override
  String get weeklyCancelReason => 'Reason (optional)';

  @override
  String get weeklyCancelYes => 'Cancel basket';

  @override
  String get weeklyCancelled => 'This weekly basket was cancelled.';

  @override
  String get weeklyHistory => 'Past deliveries';

  @override
  String get weeklyNoHistory => 'Nothing yet. Your deliveries will show here.';

  @override
  String weeklyViewOrder(String number) {
    return 'View order $number';
  }

  @override
  String get weeklyPayNow => 'Pay now';

  @override
  String weeklyLeftOut(String items) {
    return 'Left out (unavailable): $items';
  }

  @override
  String get weeklyReasonCustomer => 'You skipped it.';

  @override
  String get weeklyReasonPaused => 'Skipped while paused.';

  @override
  String get weeklyReasonCancelled => 'Basket cancelled.';

  @override
  String get weeklyReasonZone => 'We didn\'t deliver to your zone that day.';

  @override
  String get weeklyReasonNothing => 'None of the items were available.';

  @override
  String get weeklyNotFound => 'We couldn\'t find that weekly basket.';

  @override
  String get trackTitle => 'Delivery';

  @override
  String get trackReceived => 'Order received';

  @override
  String get trackPaid => 'Paid';

  @override
  String get trackPreparing => 'Being prepared';

  @override
  String get trackReady => 'Ready for delivery';

  @override
  String get trackOnTheWay => 'On the way';

  @override
  String get trackDelivered => 'Delivered';

  @override
  String get trackCodeTitle => 'Your delivery code';

  @override
  String get trackCodeBody =>
      'Give this code to the driver when they hand over your order. Don\'t share it with anyone before then.';

  @override
  String get trackDriver => 'Your driver';

  @override
  String get trackDriverFallback => 'Your driver';

  @override
  String trackCall(String name) {
    return 'Call $name';
  }

  @override
  String get trackNotStarted => 'Your driver will set off soon.';

  @override
  String trackStopsBefore(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stops before yours.',
      one: '1 stop before yours.',
    );
    return '$_temp0';
  }

  @override
  String get trackNext => 'You\'re the next stop. Please be ready.';

  @override
  String get trackWhereNow => 'See where the driver is';

  @override
  String trackUpdated(String time) {
    return 'Location from $time';
  }

  @override
  String trackPaused(String time) {
    return 'We haven\'t had a location from your driver since $time. They may be in an area without signal.';
  }

  @override
  String get trackFailedTitle => 'We couldn\'t deliver your order';

  @override
  String trackFailedBody(String reason) {
    return 'Reason: $reason. We\'ll call you to arrange another delivery.';
  }

  @override
  String get trackReturned =>
      'Your order is back with us. We\'ll call you to arrange another delivery.';

  @override
  String get trackRefreshing =>
      'This screen updates on its own while your order is on the way.';

  @override
  String get trackReasonAbsent => 'nobody was there';

  @override
  String get trackReasonAddress => 'the address was wrong';

  @override
  String get trackReasonRefused => 'the order was refused';

  @override
  String get trackReasonUnreachable => 'we couldn\'t reach you';

  @override
  String get trackReasonUnsafe => 'it wasn\'t safe to deliver';

  @override
  String get trackReasonOther => 'the driver couldn\'t complete it';

  @override
  String trackCallFailed(String phone) {
    return 'Couldn\'t open the phone app. Call $phone.';
  }

  @override
  String get signInBadPhone =>
      'Enter a Rwandan mobile number, for example 078 812 3456.';

  @override
  String get signInWrongCode =>
      'That code is wrong. Check the SMS and try again.';

  @override
  String get signInCodeExpired => 'That code has expired. Send a new code.';

  @override
  String get signInTooMany =>
      'Too many tries. Wait a few minutes, then try again.';

  @override
  String get signInSmsLimit =>
      'We can\'t send more codes right now. Please try again later.';

  @override
  String get signInUnavailable =>
      'Sign-in isn\'t available in this version of the app. Please update it.';

  @override
  String get signInFailed =>
      'We couldn\'t send or check the code. Check your connection and try again.';

  @override
  String get accountMenu => 'Account';

  @override
  String get deleteAccount => 'Delete account';

  @override
  String get deleteAccountTitle => 'Delete your account?';

  @override
  String get deleteAccountBody =>
      'We remove your name and phone number, cancel your weekly baskets and sign you out. Past orders stay in our records for accounting, no longer linked to you. This can\'t be undone.';

  @override
  String get keepAccount => 'Keep my account';

  @override
  String get accountDeleted => 'Your account has been deleted.';

  @override
  String get back => 'Back';
}
