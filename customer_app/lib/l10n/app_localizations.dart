import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of L
/// returned by `L.of(context)`.
///
/// Applications need to include `L.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: L.localizationsDelegates,
///   supportedLocales: L.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the L.supportedLocales
/// property.
abstract class L {
  L(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static L of(BuildContext context) {
    return Localizations.of<L>(context, L)!;
  }

  static const LocalizationsDelegate<L> delegate = _LDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[Locale('en')];

  /// No description provided for @appName.
  ///
  /// In en, this message translates to:
  /// **'ORELAXER'**
  String get appName;

  /// No description provided for @mallName.
  ///
  /// In en, this message translates to:
  /// **'ORELAXER Mall'**
  String get mallName;

  /// No description provided for @navShop.
  ///
  /// In en, this message translates to:
  /// **'Shop'**
  String get navShop;

  /// No description provided for @navBasket.
  ///
  /// In en, this message translates to:
  /// **'Basket'**
  String get navBasket;

  /// No description provided for @navOrders.
  ///
  /// In en, this message translates to:
  /// **'Orders'**
  String get navOrders;

  /// No description provided for @retry.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get retry;

  /// No description provided for @signIn.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get signIn;

  /// No description provided for @signOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get signOut;

  /// No description provided for @shopTitle.
  ///
  /// In en, this message translates to:
  /// **'Groceries delivered in Kigali'**
  String get shopTitle;

  /// No description provided for @shopIntro.
  ///
  /// In en, this message translates to:
  /// **'Order everyday essentials and pay with mobile money.'**
  String get shopIntro;

  /// No description provided for @searchHint.
  ///
  /// In en, this message translates to:
  /// **'Search rice, oil, eggs…'**
  String get searchHint;

  /// No description provided for @categories.
  ///
  /// In en, this message translates to:
  /// **'Categories'**
  String get categories;

  /// No description provided for @allProducts.
  ///
  /// In en, this message translates to:
  /// **'All products'**
  String get allProducts;

  /// No description provided for @productCount.
  ///
  /// In en, this message translates to:
  /// **'{count} products'**
  String productCount(int count);

  /// No description provided for @resultsFor.
  ///
  /// In en, this message translates to:
  /// **'Results for “{query}”'**
  String resultsFor(String query);

  /// No description provided for @noResults.
  ///
  /// In en, this message translates to:
  /// **'No products match “{query}”'**
  String noResults(String query);

  /// No description provided for @noResultsHint.
  ///
  /// In en, this message translates to:
  /// **'Check the spelling or try a shorter word.'**
  String get noResultsHint;

  /// No description provided for @emptyCategory.
  ///
  /// In en, this message translates to:
  /// **'Nothing in this category yet'**
  String get emptyCategory;

  /// No description provided for @emptyCategoryHint.
  ///
  /// In en, this message translates to:
  /// **'New products are added often. Browse the other categories in the meantime.'**
  String get emptyCategoryHint;

  /// No description provided for @loadMore.
  ///
  /// In en, this message translates to:
  /// **'Show more'**
  String get loadMore;

  /// No description provided for @unavailableTitle.
  ///
  /// In en, this message translates to:
  /// **'The shop is not available right now'**
  String get unavailableTitle;

  /// No description provided for @unavailableHint.
  ///
  /// In en, this message translates to:
  /// **'Check your connection and try again.'**
  String get unavailableHint;

  /// No description provided for @add.
  ///
  /// In en, this message translates to:
  /// **'Add'**
  String get add;

  /// No description provided for @addToBasket.
  ///
  /// In en, this message translates to:
  /// **'Add to basket'**
  String get addToBasket;

  /// No description provided for @addNamed.
  ///
  /// In en, this message translates to:
  /// **'Add {name} to basket'**
  String addNamed(String name);

  /// No description provided for @inBasket.
  ///
  /// In en, this message translates to:
  /// **'In your basket'**
  String get inBasket;

  /// No description provided for @outOfStock.
  ///
  /// In en, this message translates to:
  /// **'Out of stock'**
  String get outOfStock;

  /// No description provided for @outOfStockHint.
  ///
  /// In en, this message translates to:
  /// **'This item is out of stock. We\'ll show it as available again as soon as we can buy it.'**
  String get outOfStockHint;

  /// No description provided for @weekly.
  ///
  /// In en, this message translates to:
  /// **'Weekly'**
  String get weekly;

  /// No description provided for @productNotFound.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t find that product'**
  String get productNotFound;

  /// No description provided for @productNotFoundHint.
  ///
  /// In en, this message translates to:
  /// **'It may have been removed from the Mall.'**
  String get productNotFoundHint;

  /// No description provided for @signInToBuy.
  ///
  /// In en, this message translates to:
  /// **'Sign in to add items to your basket.'**
  String get signInToBuy;

  /// No description provided for @basketTitle.
  ///
  /// In en, this message translates to:
  /// **'Your basket'**
  String get basketTitle;

  /// No description provided for @basketEmpty.
  ///
  /// In en, this message translates to:
  /// **'Your basket is empty'**
  String get basketEmpty;

  /// No description provided for @basketEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'Add a few things from the shop and they\'ll appear here.'**
  String get basketEmptyHint;

  /// No description provided for @startShopping.
  ///
  /// In en, this message translates to:
  /// **'Start shopping'**
  String get startShopping;

  /// No description provided for @remove.
  ///
  /// In en, this message translates to:
  /// **'Remove'**
  String get remove;

  /// No description provided for @each.
  ///
  /// In en, this message translates to:
  /// **'each'**
  String get each;

  /// No description provided for @removed.
  ///
  /// In en, this message translates to:
  /// **'{name} removed'**
  String removed(String name);

  /// No description provided for @undo.
  ///
  /// In en, this message translates to:
  /// **'Undo'**
  String get undo;

  /// No description provided for @subtotal.
  ///
  /// In en, this message translates to:
  /// **'Subtotal'**
  String get subtotal;

  /// No description provided for @deliveryNote.
  ///
  /// In en, this message translates to:
  /// **'The delivery fee is added at checkout, based on your zone.'**
  String get deliveryNote;

  /// No description provided for @goToCheckout.
  ///
  /// In en, this message translates to:
  /// **'Go to checkout'**
  String get goToCheckout;

  /// No description provided for @unavailableItemsTitle.
  ///
  /// In en, this message translates to:
  /// **'Some items are no longer available'**
  String get unavailableItemsTitle;

  /// No description provided for @unavailableItemsHint.
  ///
  /// In en, this message translates to:
  /// **'Remove them to continue to checkout.'**
  String get unavailableItemsHint;

  /// No description provided for @noLongerAvailable.
  ///
  /// In en, this message translates to:
  /// **'No longer available'**
  String get noLongerAvailable;

  /// No description provided for @basketSignedOutTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to see your basket'**
  String get basketSignedOutTitle;

  /// No description provided for @signedOutHint.
  ///
  /// In en, this message translates to:
  /// **'Your basket and orders are saved to your account, so they follow you between phone and computer.'**
  String get signedOutHint;

  /// No description provided for @basketUpdateFailed.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t update your basket. Please try again.'**
  String get basketUpdateFailed;

  /// No description provided for @checkoutTitle.
  ///
  /// In en, this message translates to:
  /// **'Checkout'**
  String get checkoutTitle;

  /// No description provided for @delivery.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get delivery;

  /// No description provided for @deliveryZone.
  ///
  /// In en, this message translates to:
  /// **'Delivery zone'**
  String get deliveryZone;

  /// No description provided for @deliveryZoneHint.
  ///
  /// In en, this message translates to:
  /// **'The fee depends on your zone.'**
  String get deliveryZoneHint;

  /// No description provided for @chooseZone.
  ///
  /// In en, this message translates to:
  /// **'Choose your zone'**
  String get chooseZone;

  /// No description provided for @address.
  ///
  /// In en, this message translates to:
  /// **'Delivery address'**
  String get address;

  /// No description provided for @addressHint.
  ///
  /// In en, this message translates to:
  /// **'Street, house number and a landmark the driver can find.'**
  String get addressHint;

  /// No description provided for @contactPhone.
  ///
  /// In en, this message translates to:
  /// **'Phone for the driver'**
  String get contactPhone;

  /// No description provided for @contactPhoneHint.
  ///
  /// In en, this message translates to:
  /// **'Rwandan mobile number.'**
  String get contactPhoneHint;

  /// No description provided for @note.
  ///
  /// In en, this message translates to:
  /// **'Note for the driver (optional)'**
  String get note;

  /// No description provided for @orderSummary.
  ///
  /// In en, this message translates to:
  /// **'Order summary'**
  String get orderSummary;

  /// No description provided for @itemCount.
  ///
  /// In en, this message translates to:
  /// **'{count} items'**
  String itemCount(int count);

  /// No description provided for @deliveryFee.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get deliveryFee;

  /// No description provided for @total.
  ///
  /// In en, this message translates to:
  /// **'Total'**
  String get total;

  /// No description provided for @placeOrder.
  ///
  /// In en, this message translates to:
  /// **'Place order'**
  String get placeOrder;

  /// No description provided for @payNext.
  ///
  /// In en, this message translates to:
  /// **'You\'ll pay with mobile money on the next step.'**
  String get payNext;

  /// No description provided for @noZones.
  ///
  /// In en, this message translates to:
  /// **'Delivery isn\'t open yet'**
  String get noZones;

  /// No description provided for @noZonesHint.
  ///
  /// In en, this message translates to:
  /// **'We haven\'t opened any delivery zones. Please check back soon.'**
  String get noZonesHint;

  /// No description provided for @reviewBasket.
  ///
  /// In en, this message translates to:
  /// **'Review basket'**
  String get reviewBasket;

  /// No description provided for @zoneRequired.
  ///
  /// In en, this message translates to:
  /// **'Choose your delivery zone.'**
  String get zoneRequired;

  /// No description provided for @addressRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter your delivery address so the driver can find you.'**
  String get addressRequired;

  /// No description provided for @ordersTitle.
  ///
  /// In en, this message translates to:
  /// **'My orders'**
  String get ordersTitle;

  /// No description provided for @ordersEmpty.
  ///
  /// In en, this message translates to:
  /// **'No orders yet'**
  String get ordersEmpty;

  /// No description provided for @ordersEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'When you place an order it will show here, with its payment and delivery status.'**
  String get ordersEmptyHint;

  /// No description provided for @placedOn.
  ///
  /// In en, this message translates to:
  /// **'Placed {date}'**
  String placedOn(String date);

  /// No description provided for @signedInAs.
  ///
  /// In en, this message translates to:
  /// **'Signed in as {name}'**
  String signedInAs(String name);

  /// No description provided for @orderLabel.
  ///
  /// In en, this message translates to:
  /// **'Order'**
  String get orderLabel;

  /// No description provided for @paymentLabel.
  ///
  /// In en, this message translates to:
  /// **'Payment'**
  String get paymentLabel;

  /// No description provided for @deliveryLabel.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get deliveryLabel;

  /// No description provided for @items.
  ///
  /// In en, this message translates to:
  /// **'Items'**
  String get items;

  /// No description provided for @deliverTo.
  ///
  /// In en, this message translates to:
  /// **'Deliver to'**
  String get deliverTo;

  /// No description provided for @driverWillCall.
  ///
  /// In en, this message translates to:
  /// **'Driver will call'**
  String get driverWillCall;

  /// No description provided for @deliveryFeeZone.
  ///
  /// In en, this message translates to:
  /// **'Delivery ({zone})'**
  String deliveryFeeZone(String zone);

  /// No description provided for @orderPlaced.
  ///
  /// In en, this message translates to:
  /// **'Order placed'**
  String get orderPlaced;

  /// No description provided for @orderPlacedHint.
  ///
  /// In en, this message translates to:
  /// **'Pay now to confirm it. We start buying once the payment is received.'**
  String get orderPlacedHint;

  /// No description provided for @orderNotFound.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t find that order'**
  String get orderNotFound;

  /// No description provided for @cancelOrder.
  ///
  /// In en, this message translates to:
  /// **'Cancel order'**
  String get cancelOrder;

  /// No description provided for @cancelConfirm.
  ///
  /// In en, this message translates to:
  /// **'Cancel this order? This can\'t be undone.'**
  String get cancelConfirm;

  /// No description provided for @keepOrder.
  ///
  /// In en, this message translates to:
  /// **'Keep order'**
  String get keepOrder;

  /// No description provided for @orderCancelled.
  ///
  /// In en, this message translates to:
  /// **'This order was cancelled.'**
  String get orderCancelled;

  /// No description provided for @payTitle.
  ///
  /// In en, this message translates to:
  /// **'Pay with mobile money'**
  String get payTitle;

  /// No description provided for @mtn.
  ///
  /// In en, this message translates to:
  /// **'MTN MoMo'**
  String get mtn;

  /// No description provided for @airtel.
  ///
  /// In en, this message translates to:
  /// **'Airtel Money'**
  String get airtel;

  /// No description provided for @payerPhone.
  ///
  /// In en, this message translates to:
  /// **'Mobile money number'**
  String get payerPhone;

  /// No description provided for @payerPhoneHint.
  ///
  /// In en, this message translates to:
  /// **'The number that will approve the payment.'**
  String get payerPhoneHint;

  /// No description provided for @payAmount.
  ///
  /// In en, this message translates to:
  /// **'Pay {amount}'**
  String payAmount(String amount);

  /// No description provided for @tryAgainAmount.
  ///
  /// In en, this message translates to:
  /// **'Try again · {amount}'**
  String tryAgainAmount(String amount);

  /// No description provided for @pendingTitle.
  ///
  /// In en, this message translates to:
  /// **'Check your phone'**
  String get pendingTitle;

  /// No description provided for @pendingBody.
  ///
  /// In en, this message translates to:
  /// **'Approve the {amount} payment request on {phone}. Keep this screen open; it updates on its own.'**
  String pendingBody(String amount, String phone);

  /// No description provided for @checkNow.
  ///
  /// In en, this message translates to:
  /// **'I\'ve approved, check now'**
  String get checkNow;

  /// No description provided for @paidTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment received'**
  String get paidTitle;

  /// No description provided for @paidBody.
  ///
  /// In en, this message translates to:
  /// **'Thank you. We\'ll prepare your order and let you know when it\'s on the way.'**
  String get paidBody;

  /// No description provided for @failedTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment unsuccessful'**
  String get failedTitle;

  /// No description provided for @failedBody.
  ///
  /// In en, this message translates to:
  /// **'The payment didn\'t go through. No money was taken. Check your balance and try again.'**
  String get failedBody;

  /// No description provided for @expiredTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment request expired'**
  String get expiredTitle;

  /// No description provided for @expiredBody.
  ///
  /// In en, this message translates to:
  /// **'The request wasn\'t approved in time. Send a new one when you\'re ready.'**
  String get expiredBody;

  /// No description provided for @refundedTitle.
  ///
  /// In en, this message translates to:
  /// **'Payment refunded'**
  String get refundedTitle;

  /// No description provided for @payerPhoneRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter the mobile money number that will pay.'**
  String get payerPhoneRequired;

  /// No description provided for @signInTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to the Mall'**
  String get signInTitle;

  /// No description provided for @signInIntro.
  ///
  /// In en, this message translates to:
  /// **'We\'ll send a code by SMS. No password needed.'**
  String get signInIntro;

  /// No description provided for @phone.
  ///
  /// In en, this message translates to:
  /// **'Mobile number'**
  String get phone;

  /// No description provided for @phoneHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. 078 123 4567'**
  String get phoneHint;

  /// No description provided for @sendCode.
  ///
  /// In en, this message translates to:
  /// **'Send code'**
  String get sendCode;

  /// No description provided for @codeLabel.
  ///
  /// In en, this message translates to:
  /// **'Enter the 6-digit code'**
  String get codeLabel;

  /// No description provided for @codeSentTo.
  ///
  /// In en, this message translates to:
  /// **'We sent a code to {phone}.'**
  String codeSentTo(String phone);

  /// No description provided for @changeNumber.
  ///
  /// In en, this message translates to:
  /// **'Change number'**
  String get changeNumber;

  /// No description provided for @continueLabel.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get continueLabel;

  /// No description provided for @resendCode.
  ///
  /// In en, this message translates to:
  /// **'Send a new code'**
  String get resendCode;

  /// No description provided for @resendIn.
  ///
  /// In en, this message translates to:
  /// **'Send a new code in {seconds}s'**
  String resendIn(int seconds);

  /// No description provided for @nameTitle.
  ///
  /// In en, this message translates to:
  /// **'What should we call you?'**
  String get nameTitle;

  /// No description provided for @nameIntro.
  ///
  /// In en, this message translates to:
  /// **'Your name helps the driver find you.'**
  String get nameIntro;

  /// No description provided for @yourName.
  ///
  /// In en, this message translates to:
  /// **'Your name'**
  String get yourName;

  /// No description provided for @nameRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter your name.'**
  String get nameRequired;

  /// No description provided for @saveContinue.
  ///
  /// In en, this message translates to:
  /// **'Save and continue'**
  String get saveContinue;

  /// No description provided for @sessionEnded.
  ///
  /// In en, this message translates to:
  /// **'Your session has ended. Sign in again to continue.'**
  String get sessionEnded;

  /// No description provided for @genericError.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Please try again.'**
  String get genericError;

  /// No description provided for @networkError.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t reach the shop. Check your connection and try again.'**
  String get networkError;

  /// No description provided for @navWeekly.
  ///
  /// In en, this message translates to:
  /// **'Weekly'**
  String get navWeekly;

  /// No description provided for @deliveryOn.
  ///
  /// In en, this message translates to:
  /// **'Delivery {date}'**
  String deliveryOn(String date);

  /// No description provided for @weeklyTitle.
  ///
  /// In en, this message translates to:
  /// **'Weekly basket'**
  String get weeklyTitle;

  /// No description provided for @weeklyIntro.
  ///
  /// In en, this message translates to:
  /// **'Your regular groceries, delivered on the same day each week. You stay in control of every delivery.'**
  String get weeklyIntro;

  /// No description provided for @weeklyHowItWorks.
  ///
  /// In en, this message translates to:
  /// **'How it works'**
  String get weeklyHowItWorks;

  /// No description provided for @weeklyStep1Title.
  ///
  /// In en, this message translates to:
  /// **'Choose your items'**
  String get weeklyStep1Title;

  /// No description provided for @weeklyStep1Body.
  ///
  /// In en, this message translates to:
  /// **'Pick what you buy every time and how often: weekly, every 2 weeks or every 4 weeks.'**
  String get weeklyStep1Body;

  /// No description provided for @weeklyStep2Title.
  ///
  /// In en, this message translates to:
  /// **'Change it until the deadline'**
  String get weeklyStep2Title;

  /// No description provided for @weeklyStep2Body.
  ///
  /// In en, this message translates to:
  /// **'Before each delivery\'s edit deadline you can change items, skip it or pause.'**
  String get weeklyStep2Body;

  /// No description provided for @weeklyStep3Title.
  ///
  /// In en, this message translates to:
  /// **'Pay each delivery'**
  String get weeklyStep3Title;

  /// No description provided for @weeklyStep3Body.
  ///
  /// In en, this message translates to:
  /// **'At the deadline we prepare your order at that day\'s prices. You pay it with mobile money; nothing is charged automatically.'**
  String get weeklyStep3Body;

  /// No description provided for @weeklyDeadlineExplained.
  ///
  /// In en, this message translates to:
  /// **'The edit deadline is {hours} hours before your delivery day starts.'**
  String weeklyDeadlineExplained(int hours);

  /// No description provided for @weeklyStart.
  ///
  /// In en, this message translates to:
  /// **'Start a weekly basket'**
  String get weeklyStart;

  /// No description provided for @weeklyYours.
  ///
  /// In en, this message translates to:
  /// **'Your weekly baskets'**
  String get weeklyYours;

  /// No description provided for @weeklyNone.
  ///
  /// In en, this message translates to:
  /// **'You don\'t have a weekly basket yet.'**
  String get weeklyNone;

  /// No description provided for @weeklyUnavailable.
  ///
  /// In en, this message translates to:
  /// **'New weekly baskets aren\'t available right now. Existing baskets keep running.'**
  String get weeklyUnavailable;

  /// No description provided for @weeklySignedOutHint.
  ///
  /// In en, this message translates to:
  /// **'Sign in to plan a weekly basket and manage your deliveries.'**
  String get weeklySignedOutHint;

  /// No description provided for @weeklyNextDelivery.
  ///
  /// In en, this message translates to:
  /// **'Next delivery {date}'**
  String weeklyNextDelivery(String date);

  /// No description provided for @weeklyNoNext.
  ///
  /// In en, this message translates to:
  /// **'No delivery planned'**
  String get weeklyNoNext;

  /// No description provided for @frequencyWeekly.
  ///
  /// In en, this message translates to:
  /// **'Weekly'**
  String get frequencyWeekly;

  /// No description provided for @frequencyFortnightly.
  ///
  /// In en, this message translates to:
  /// **'Every 2 weeks'**
  String get frequencyFortnightly;

  /// No description provided for @frequencyFourWeekly.
  ///
  /// In en, this message translates to:
  /// **'Every 4 weeks'**
  String get frequencyFourWeekly;

  /// No description provided for @weeklyEvery.
  ///
  /// In en, this message translates to:
  /// **'{frequency} on {day}'**
  String weeklyEvery(String frequency, String day);

  /// No description provided for @weeklyStatusLabel.
  ///
  /// In en, this message translates to:
  /// **'Weekly basket'**
  String get weeklyStatusLabel;

  /// No description provided for @weeklyNewTitle.
  ///
  /// In en, this message translates to:
  /// **'New weekly basket'**
  String get weeklyNewTitle;

  /// No description provided for @weeklyEditTitle.
  ///
  /// In en, this message translates to:
  /// **'Change {name}'**
  String weeklyEditTitle(String name);

  /// No description provided for @weeklyEditIntro.
  ///
  /// In en, this message translates to:
  /// **'Changes apply to every future delivery, including the next one while it can still be changed.'**
  String get weeklyEditIntro;

  /// No description provided for @weeklyName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get weeklyName;

  /// No description provided for @weeklyNameHint.
  ///
  /// In en, this message translates to:
  /// **'For example: Family weekly.'**
  String get weeklyNameHint;

  /// No description provided for @weeklyDefaultName.
  ///
  /// In en, this message translates to:
  /// **'Family weekly'**
  String get weeklyDefaultName;

  /// No description provided for @weeklyNameRequired.
  ///
  /// In en, this message translates to:
  /// **'Give your basket a name.'**
  String get weeklyNameRequired;

  /// No description provided for @weeklyHowOften.
  ///
  /// In en, this message translates to:
  /// **'How often'**
  String get weeklyHowOften;

  /// No description provided for @weeklyZoneHint.
  ///
  /// In en, this message translates to:
  /// **'The fee and delivery days depend on your zone.'**
  String get weeklyZoneHint;

  /// No description provided for @weeklyDay.
  ///
  /// In en, this message translates to:
  /// **'Delivery day'**
  String get weeklyDay;

  /// No description provided for @weeklyDayHint.
  ///
  /// In en, this message translates to:
  /// **'Only the days we deliver to your zone.'**
  String get weeklyDayHint;

  /// No description provided for @weeklyChooseZoneFirst.
  ///
  /// In en, this message translates to:
  /// **'Choose your zone first.'**
  String get weeklyChooseZoneFirst;

  /// No description provided for @weeklyNoDays.
  ///
  /// In en, this message translates to:
  /// **'We don\'t run weekly deliveries to this zone yet.'**
  String get weeklyNoDays;

  /// No description provided for @weeklyPhoneHint.
  ///
  /// In en, this message translates to:
  /// **'Leave empty to use your account number.'**
  String get weeklyPhoneHint;

  /// No description provided for @weeklyItemsHint.
  ///
  /// In en, this message translates to:
  /// **'What every delivery contains. You can change a single delivery later.'**
  String get weeklyItemsHint;

  /// No description provided for @weeklyAddItems.
  ///
  /// In en, this message translates to:
  /// **'Add items'**
  String get weeklyAddItems;

  /// No description provided for @weeklyFindProduct.
  ///
  /// In en, this message translates to:
  /// **'Find a product'**
  String get weeklyFindProduct;

  /// No description provided for @weeklyNoProducts.
  ///
  /// In en, this message translates to:
  /// **'No products found'**
  String get weeklyNoProducts;

  /// No description provided for @weeklyOutOfStockNote.
  ///
  /// In en, this message translates to:
  /// **'Out of stock: left out if it isn\'t back by the deadline'**
  String get weeklyOutOfStockNote;

  /// No description provided for @weeklySummary.
  ///
  /// In en, this message translates to:
  /// **'Summary'**
  String get weeklySummary;

  /// No description provided for @weeklyFirstDelivery.
  ///
  /// In en, this message translates to:
  /// **'First delivery'**
  String get weeklyFirstDelivery;

  /// No description provided for @weeklyChangesClose.
  ///
  /// In en, this message translates to:
  /// **'Changes close {date}'**
  String weeklyChangesClose(String date);

  /// No description provided for @weeklySubtotal.
  ///
  /// In en, this message translates to:
  /// **'Items (estimate)'**
  String get weeklySubtotal;

  /// No description provided for @weeklyTotal.
  ///
  /// In en, this message translates to:
  /// **'Estimated total'**
  String get weeklyTotal;

  /// No description provided for @weeklyEstimateNote.
  ///
  /// In en, this message translates to:
  /// **'An estimate at today\'s prices. Prices are fixed when the order is created at the deadline.'**
  String get weeklyEstimateNote;

  /// No description provided for @weeklyCreate.
  ///
  /// In en, this message translates to:
  /// **'Start weekly basket'**
  String get weeklyCreate;

  /// No description provided for @weeklySave.
  ///
  /// In en, this message translates to:
  /// **'Save changes'**
  String get weeklySave;

  /// No description provided for @weeklyNoItems.
  ///
  /// In en, this message translates to:
  /// **'Add at least one item.'**
  String get weeklyNoItems;

  /// No description provided for @weeklyDayRequired.
  ///
  /// In en, this message translates to:
  /// **'Choose a delivery day.'**
  String get weeklyDayRequired;

  /// No description provided for @weeklyCreated.
  ///
  /// In en, this message translates to:
  /// **'Your weekly basket is set up. We\'ll text you before each deadline.'**
  String get weeklyCreated;

  /// No description provided for @weeklySaved.
  ///
  /// In en, this message translates to:
  /// **'Changes saved.'**
  String get weeklySaved;

  /// No description provided for @weeklySchedule.
  ///
  /// In en, this message translates to:
  /// **'Schedule'**
  String get weeklySchedule;

  /// No description provided for @weeklyNext.
  ///
  /// In en, this message translates to:
  /// **'Next delivery'**
  String get weeklyNext;

  /// No description provided for @weeklyDeadline.
  ///
  /// In en, this message translates to:
  /// **'Change or skip before {date}'**
  String weeklyDeadline(String date);

  /// No description provided for @weeklyLocked.
  ///
  /// In en, this message translates to:
  /// **'Items are locked'**
  String get weeklyLocked;

  /// No description provided for @weeklyLockedBody.
  ///
  /// In en, this message translates to:
  /// **'The edit deadline has passed. We\'re preparing the order; changes apply from the next delivery.'**
  String get weeklyLockedBody;

  /// No description provided for @weeklyOnlyThis.
  ///
  /// In en, this message translates to:
  /// **'Changed for this delivery only'**
  String get weeklyOnlyThis;

  /// No description provided for @weeklyUnavailableItem.
  ///
  /// In en, this message translates to:
  /// **'Unavailable today'**
  String get weeklyUnavailableItem;

  /// No description provided for @weeklyChangeThis.
  ///
  /// In en, this message translates to:
  /// **'Change this delivery'**
  String get weeklyChangeThis;

  /// No description provided for @weeklyChangeThisTitle.
  ///
  /// In en, this message translates to:
  /// **'Delivery {date}'**
  String weeklyChangeThisTitle(String date);

  /// No description provided for @weeklyChangeThisIntro.
  ///
  /// In en, this message translates to:
  /// **'These changes apply to this delivery only. Your basket stays the same for the ones after it.'**
  String get weeklyChangeThisIntro;

  /// No description provided for @weeklySaveThis.
  ///
  /// In en, this message translates to:
  /// **'Save this delivery'**
  String get weeklySaveThis;

  /// No description provided for @weeklySkip.
  ///
  /// In en, this message translates to:
  /// **'Skip this delivery'**
  String get weeklySkip;

  /// No description provided for @weeklySkipConfirm.
  ///
  /// In en, this message translates to:
  /// **'Skip the delivery on {date}? Your next one will be planned automatically.'**
  String weeklySkipConfirm(String date);

  /// No description provided for @weeklySkipYes.
  ///
  /// In en, this message translates to:
  /// **'Skip it'**
  String get weeklySkipYes;

  /// No description provided for @weeklyKeep.
  ///
  /// In en, this message translates to:
  /// **'Keep it'**
  String get weeklyKeep;

  /// No description provided for @weeklyEdit.
  ///
  /// In en, this message translates to:
  /// **'Change basket'**
  String get weeklyEdit;

  /// No description provided for @weeklyPause.
  ///
  /// In en, this message translates to:
  /// **'Pause'**
  String get weeklyPause;

  /// No description provided for @weeklyPauseUntil.
  ///
  /// In en, this message translates to:
  /// **'Pause until'**
  String get weeklyPauseUntil;

  /// No description provided for @weeklyPauseHelp.
  ///
  /// In en, this message translates to:
  /// **'No deliveries before this date.'**
  String get weeklyPauseHelp;

  /// No description provided for @weeklyPaused.
  ///
  /// In en, this message translates to:
  /// **'Paused until {date}'**
  String weeklyPaused(String date);

  /// No description provided for @weeklyPausedBody.
  ///
  /// In en, this message translates to:
  /// **'Your next delivery is planned for after the pause.'**
  String get weeklyPausedBody;

  /// No description provided for @weeklyResume.
  ///
  /// In en, this message translates to:
  /// **'Resume now'**
  String get weeklyResume;

  /// No description provided for @weeklyCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel weekly basket'**
  String get weeklyCancel;

  /// No description provided for @weeklyCancelConfirm.
  ///
  /// In en, this message translates to:
  /// **'Cancel this weekly basket? Orders already created stay as they are.'**
  String get weeklyCancelConfirm;

  /// No description provided for @weeklyCancelReason.
  ///
  /// In en, this message translates to:
  /// **'Reason (optional)'**
  String get weeklyCancelReason;

  /// No description provided for @weeklyCancelYes.
  ///
  /// In en, this message translates to:
  /// **'Cancel basket'**
  String get weeklyCancelYes;

  /// No description provided for @weeklyCancelled.
  ///
  /// In en, this message translates to:
  /// **'This weekly basket was cancelled.'**
  String get weeklyCancelled;

  /// No description provided for @weeklyHistory.
  ///
  /// In en, this message translates to:
  /// **'Past deliveries'**
  String get weeklyHistory;

  /// No description provided for @weeklyNoHistory.
  ///
  /// In en, this message translates to:
  /// **'Nothing yet. Your deliveries will show here.'**
  String get weeklyNoHistory;

  /// No description provided for @weeklyViewOrder.
  ///
  /// In en, this message translates to:
  /// **'View order {number}'**
  String weeklyViewOrder(String number);

  /// No description provided for @weeklyPayNow.
  ///
  /// In en, this message translates to:
  /// **'Pay now'**
  String get weeklyPayNow;

  /// No description provided for @weeklyLeftOut.
  ///
  /// In en, this message translates to:
  /// **'Left out (unavailable): {items}'**
  String weeklyLeftOut(String items);

  /// No description provided for @weeklyReasonCustomer.
  ///
  /// In en, this message translates to:
  /// **'You skipped it.'**
  String get weeklyReasonCustomer;

  /// No description provided for @weeklyReasonPaused.
  ///
  /// In en, this message translates to:
  /// **'Skipped while paused.'**
  String get weeklyReasonPaused;

  /// No description provided for @weeklyReasonCancelled.
  ///
  /// In en, this message translates to:
  /// **'Basket cancelled.'**
  String get weeklyReasonCancelled;

  /// No description provided for @weeklyReasonZone.
  ///
  /// In en, this message translates to:
  /// **'We didn\'t deliver to your zone that day.'**
  String get weeklyReasonZone;

  /// No description provided for @weeklyReasonNothing.
  ///
  /// In en, this message translates to:
  /// **'None of the items were available.'**
  String get weeklyReasonNothing;

  /// No description provided for @weeklyNotFound.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t find that weekly basket.'**
  String get weeklyNotFound;

  /// No description provided for @trackTitle.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get trackTitle;

  /// No description provided for @trackReceived.
  ///
  /// In en, this message translates to:
  /// **'Order received'**
  String get trackReceived;

  /// No description provided for @trackPaid.
  ///
  /// In en, this message translates to:
  /// **'Paid'**
  String get trackPaid;

  /// No description provided for @trackPreparing.
  ///
  /// In en, this message translates to:
  /// **'Being prepared'**
  String get trackPreparing;

  /// No description provided for @trackReady.
  ///
  /// In en, this message translates to:
  /// **'Ready for delivery'**
  String get trackReady;

  /// No description provided for @trackOnTheWay.
  ///
  /// In en, this message translates to:
  /// **'On the way'**
  String get trackOnTheWay;

  /// No description provided for @trackDelivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get trackDelivered;

  /// No description provided for @trackCodeTitle.
  ///
  /// In en, this message translates to:
  /// **'Your delivery code'**
  String get trackCodeTitle;

  /// No description provided for @trackCodeBody.
  ///
  /// In en, this message translates to:
  /// **'Give this code to the driver when they hand over your order. Don\'t share it with anyone before then.'**
  String get trackCodeBody;

  /// No description provided for @trackDriver.
  ///
  /// In en, this message translates to:
  /// **'Your driver'**
  String get trackDriver;

  /// No description provided for @trackDriverFallback.
  ///
  /// In en, this message translates to:
  /// **'Your driver'**
  String get trackDriverFallback;

  /// No description provided for @trackCall.
  ///
  /// In en, this message translates to:
  /// **'Call {name}'**
  String trackCall(String name);

  /// No description provided for @trackNotStarted.
  ///
  /// In en, this message translates to:
  /// **'Your driver will set off soon.'**
  String get trackNotStarted;

  /// No description provided for @trackStopsBefore.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 stop before yours.} other{{count} stops before yours.}}'**
  String trackStopsBefore(int count);

  /// No description provided for @trackNext.
  ///
  /// In en, this message translates to:
  /// **'You\'re the next stop. Please be ready.'**
  String get trackNext;

  /// No description provided for @trackWhereNow.
  ///
  /// In en, this message translates to:
  /// **'See where the driver is'**
  String get trackWhereNow;

  /// No description provided for @trackUpdated.
  ///
  /// In en, this message translates to:
  /// **'Location from {time}'**
  String trackUpdated(String time);

  /// No description provided for @trackPaused.
  ///
  /// In en, this message translates to:
  /// **'We haven\'t had a location from your driver since {time}. They may be in an area without signal.'**
  String trackPaused(String time);

  /// No description provided for @trackFailedTitle.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t deliver your order'**
  String get trackFailedTitle;

  /// No description provided for @trackFailedBody.
  ///
  /// In en, this message translates to:
  /// **'Reason: {reason}. We\'ll call you to arrange another delivery.'**
  String trackFailedBody(String reason);

  /// No description provided for @trackReturned.
  ///
  /// In en, this message translates to:
  /// **'Your order is back with us. We\'ll call you to arrange another delivery.'**
  String get trackReturned;

  /// No description provided for @trackRefreshing.
  ///
  /// In en, this message translates to:
  /// **'This screen updates on its own while your order is on the way.'**
  String get trackRefreshing;

  /// No description provided for @trackReasonAbsent.
  ///
  /// In en, this message translates to:
  /// **'nobody was there'**
  String get trackReasonAbsent;

  /// No description provided for @trackReasonAddress.
  ///
  /// In en, this message translates to:
  /// **'the address was wrong'**
  String get trackReasonAddress;

  /// No description provided for @trackReasonRefused.
  ///
  /// In en, this message translates to:
  /// **'the order was refused'**
  String get trackReasonRefused;

  /// No description provided for @trackReasonUnreachable.
  ///
  /// In en, this message translates to:
  /// **'we couldn\'t reach you'**
  String get trackReasonUnreachable;

  /// No description provided for @trackReasonUnsafe.
  ///
  /// In en, this message translates to:
  /// **'it wasn\'t safe to deliver'**
  String get trackReasonUnsafe;

  /// No description provided for @trackReasonOther.
  ///
  /// In en, this message translates to:
  /// **'the driver couldn\'t complete it'**
  String get trackReasonOther;

  /// No description provided for @trackCallFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t open the phone app. Call {phone}.'**
  String trackCallFailed(String phone);

  /// No description provided for @signInBadPhone.
  ///
  /// In en, this message translates to:
  /// **'Enter a Rwandan mobile number, for example 078 812 3456.'**
  String get signInBadPhone;

  /// No description provided for @signInWrongCode.
  ///
  /// In en, this message translates to:
  /// **'That code is wrong. Check the SMS and try again.'**
  String get signInWrongCode;

  /// No description provided for @signInCodeExpired.
  ///
  /// In en, this message translates to:
  /// **'That code has expired. Send a new code.'**
  String get signInCodeExpired;

  /// No description provided for @signInTooMany.
  ///
  /// In en, this message translates to:
  /// **'Too many tries. Wait a few minutes, then try again.'**
  String get signInTooMany;

  /// No description provided for @signInSmsLimit.
  ///
  /// In en, this message translates to:
  /// **'We can\'t send more codes right now. Please try again later.'**
  String get signInSmsLimit;

  /// No description provided for @signInUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Sign-in isn\'t available in this version of the app. Please update it.'**
  String get signInUnavailable;

  /// No description provided for @signInFailed.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t send or check the code. Check your connection and try again.'**
  String get signInFailed;

  /// No description provided for @accountMenu.
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get accountMenu;

  /// No description provided for @deleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete account'**
  String get deleteAccount;

  /// No description provided for @deleteAccountTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete your account?'**
  String get deleteAccountTitle;

  /// No description provided for @deleteAccountBody.
  ///
  /// In en, this message translates to:
  /// **'We remove your name and phone number, cancel your weekly baskets and sign you out. Past orders stay in our records for accounting, no longer linked to you. This can\'t be undone.'**
  String get deleteAccountBody;

  /// No description provided for @keepAccount.
  ///
  /// In en, this message translates to:
  /// **'Keep my account'**
  String get keepAccount;

  /// No description provided for @accountDeleted.
  ///
  /// In en, this message translates to:
  /// **'Your account has been deleted.'**
  String get accountDeleted;

  /// No description provided for @back.
  ///
  /// In en, this message translates to:
  /// **'Back'**
  String get back;
}

class _LDelegate extends LocalizationsDelegate<L> {
  const _LDelegate();

  @override
  Future<L> load(Locale locale) {
    return SynchronousFuture<L>(lookupL(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en'].contains(locale.languageCode);

  @override
  bool shouldReload(_LDelegate old) => false;
}

L lookupL(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return LEn();
  }

  throw FlutterError(
    'L.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
