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
}
