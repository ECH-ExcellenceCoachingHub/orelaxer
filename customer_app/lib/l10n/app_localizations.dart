import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_rw.dart';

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
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('rw'),
  ];

  /// No description provided for @appName.
  ///
  /// In en, this message translates to:
  /// **'Smart Market'**
  String get appName;

  /// No description provided for @mallName.
  ///
  /// In en, this message translates to:
  /// **'Smart Market'**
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
  /// **'It may have been removed from Smart Market.'**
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
  /// **'Sign in to Smart Market'**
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

  /// No description provided for @navTravel.
  ///
  /// In en, this message translates to:
  /// **'Travel'**
  String get navTravel;

  /// No description provided for @travelTitle.
  ///
  /// In en, this message translates to:
  /// **'ORELAXER Travel'**
  String get travelTitle;

  /// No description provided for @travelEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Rwanda · Journeys, Stays & Essentials'**
  String get travelEyebrow;

  /// No description provided for @travelHeadline.
  ///
  /// In en, this message translates to:
  /// **'Rwanda, beautifully arranged.'**
  String get travelHeadline;

  /// No description provided for @travelIntro.
  ///
  /// In en, this message translates to:
  /// **'From wildlife encounters and lakeside escapes to cultural discoveries and comfortable stays, ORELAXER brings it all together.'**
  String get travelIntro;

  /// No description provided for @travelUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Travel is not available right now'**
  String get travelUnavailable;

  /// No description provided for @planJourney.
  ///
  /// In en, this message translates to:
  /// **'Plan your journey'**
  String get planJourney;

  /// No description provided for @planYourJourney.
  ///
  /// In en, this message translates to:
  /// **'Plan your journey'**
  String get planYourJourney;

  /// No description provided for @travelChatWhatsApp.
  ///
  /// In en, this message translates to:
  /// **'Chat on WhatsApp'**
  String get travelChatWhatsApp;

  /// No description provided for @travelReplyNote.
  ///
  /// In en, this message translates to:
  /// **'We reply personally on WhatsApp with options and a quotation. Nothing is booked until you approve it.'**
  String get travelReplyNote;

  /// No description provided for @travelWhatsAppMissing.
  ///
  /// In en, this message translates to:
  /// **'Our WhatsApp line is being connected. Please try again later.'**
  String get travelWhatsAppMissing;

  /// No description provided for @travelWhatsAppFailed.
  ///
  /// In en, this message translates to:
  /// **'WhatsApp could not be opened on this phone.'**
  String get travelWhatsAppFailed;

  /// No description provided for @journeyStartsHere.
  ///
  /// In en, this message translates to:
  /// **'Your Rwanda journey starts here.'**
  String get journeyStartsHere;

  /// No description provided for @discoverEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Discover Rwanda'**
  String get discoverEyebrow;

  /// No description provided for @discoverTitle.
  ///
  /// In en, this message translates to:
  /// **'The land of a thousand hills.'**
  String get discoverTitle;

  /// No description provided for @experiencesEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Experiences'**
  String get experiencesEyebrow;

  /// No description provided for @experiencesTitle.
  ///
  /// In en, this message translates to:
  /// **'Explore. Feel. Experience Rwanda.'**
  String get experiencesTitle;

  /// No description provided for @experiencesIntro.
  ///
  /// In en, this message translates to:
  /// **'Choose the moments that move you. We take care of permits, timings, guides and transfers, so each one feels effortless.'**
  String get experiencesIntro;

  /// No description provided for @staysEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Accommodation'**
  String get staysEyebrow;

  /// No description provided for @staysTitle.
  ///
  /// In en, this message translates to:
  /// **'Stay comfortably.'**
  String get staysTitle;

  /// No description provided for @staysIntro.
  ///
  /// In en, this message translates to:
  /// **'From volcano-view lodges to lakeside terraces and calm city apartments, we find the place that makes the rest of your journey feel easy.'**
  String get staysIntro;

  /// No description provided for @staysFind.
  ///
  /// In en, this message translates to:
  /// **'Find your stay'**
  String get staysFind;

  /// No description provided for @transportEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Transport'**
  String get transportEyebrow;

  /// No description provided for @transportTitle.
  ///
  /// In en, this message translates to:
  /// **'Travel with ease.'**
  String get transportTitle;

  /// No description provided for @transportIntro.
  ///
  /// In en, this message translates to:
  /// **'Reliable, comfortable transport from the moment you land, on winding hill roads, park tracks and lakeside drives.'**
  String get transportIntro;

  /// No description provided for @transportRequest.
  ///
  /// In en, this message translates to:
  /// **'Request transport'**
  String get transportRequest;

  /// No description provided for @inspirationEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Travel inspiration'**
  String get inspirationEyebrow;

  /// No description provided for @inspirationTitle.
  ///
  /// In en, this message translates to:
  /// **'Stories from the land of a thousand hills.'**
  String get inspirationTitle;

  /// No description provided for @inspirationIntro.
  ///
  /// In en, this message translates to:
  /// **'Practical, honest guides to help you imagine and plan your time in Rwanda.'**
  String get inspirationIntro;

  /// No description provided for @readingMinutes.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min read'**
  String readingMinutes(int minutes);

  /// No description provided for @travelGallery.
  ///
  /// In en, this message translates to:
  /// **'Gallery'**
  String get travelGallery;

  /// No description provided for @travelPhotoBy.
  ///
  /// In en, this message translates to:
  /// **'Photo: {credit}'**
  String travelPhotoBy(String credit);

  /// No description provided for @travelOptional.
  ///
  /// In en, this message translates to:
  /// **'{label} (optional)'**
  String travelOptional(String label);

  /// No description provided for @travelClear.
  ///
  /// In en, this message translates to:
  /// **'Clear {label}'**
  String travelClear(String label);

  /// No description provided for @travelChooseDate.
  ///
  /// In en, this message translates to:
  /// **'Choose a date'**
  String get travelChooseDate;

  /// No description provided for @travelFewer.
  ///
  /// In en, this message translates to:
  /// **'Fewer {label}'**
  String travelFewer(String label);

  /// No description provided for @travelMore.
  ///
  /// In en, this message translates to:
  /// **'More {label}'**
  String travelMore(String label);

  /// No description provided for @enquireWhatsApp.
  ///
  /// In en, this message translates to:
  /// **'Enquire on WhatsApp'**
  String get enquireWhatsApp;

  /// No description provided for @askWhatsApp.
  ///
  /// In en, this message translates to:
  /// **'Ask on WhatsApp'**
  String get askWhatsApp;

  /// No description provided for @addToJourney.
  ///
  /// In en, this message translates to:
  /// **'Add to my journey'**
  String get addToJourney;

  /// No description provided for @introduction.
  ///
  /// In en, this message translates to:
  /// **'Introduction'**
  String get introduction;

  /// No description provided for @bestTime.
  ///
  /// In en, this message translates to:
  /// **'Best time to visit'**
  String get bestTime;

  /// No description provided for @suggestedDuration.
  ///
  /// In en, this message translates to:
  /// **'Suggested duration'**
  String get suggestedDuration;

  /// No description provided for @gettingThere.
  ///
  /// In en, this message translates to:
  /// **'Getting there'**
  String get gettingThere;

  /// No description provided for @whyVisit.
  ///
  /// In en, this message translates to:
  /// **'Why visit'**
  String get whyVisit;

  /// No description provided for @mainAttractions.
  ///
  /// In en, this message translates to:
  /// **'Main attractions'**
  String get mainAttractions;

  /// No description provided for @activities.
  ///
  /// In en, this message translates to:
  /// **'Activities'**
  String get activities;

  /// No description provided for @experiencesHere.
  ///
  /// In en, this message translates to:
  /// **'Experiences here'**
  String get experiencesHere;

  /// No description provided for @planVisitTo.
  ///
  /// In en, this message translates to:
  /// **'Plan a visit to {place}'**
  String planVisitTo(String place);

  /// No description provided for @duration.
  ///
  /// In en, this message translates to:
  /// **'Duration'**
  String get duration;

  /// No description provided for @where.
  ///
  /// In en, this message translates to:
  /// **'Where'**
  String get where;

  /// No description provided for @theExperience.
  ///
  /// In en, this message translates to:
  /// **'The experience'**
  String get theExperience;

  /// No description provided for @whatToExpect.
  ///
  /// In en, this message translates to:
  /// **'What to expect'**
  String get whatToExpect;

  /// No description provided for @howToPrepare.
  ///
  /// In en, this message translates to:
  /// **'How to prepare'**
  String get howToPrepare;

  /// No description provided for @bookingEnquiry.
  ///
  /// In en, this message translates to:
  /// **'Booking enquiry'**
  String get bookingEnquiry;

  /// No description provided for @destination.
  ///
  /// In en, this message translates to:
  /// **'Destination'**
  String get destination;

  /// No description provided for @allOfRwanda.
  ///
  /// In en, this message translates to:
  /// **'All of Rwanda'**
  String get allOfRwanda;

  /// No description provided for @budgetRange.
  ///
  /// In en, this message translates to:
  /// **'Budget range'**
  String get budgetRange;

  /// No description provided for @guests.
  ///
  /// In en, this message translates to:
  /// **'Guests'**
  String get guests;

  /// No description provided for @guestCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 guest} other{{count} guests}}'**
  String guestCount(int count);

  /// No description provided for @noStaysMatch.
  ///
  /// In en, this message translates to:
  /// **'No stay types match those filters. Try widening them, or just ask us: we often find options beyond these categories.'**
  String get noStaysMatch;

  /// No description provided for @suits.
  ///
  /// In en, this message translates to:
  /// **'Suits: {who}'**
  String suits(String who);

  /// No description provided for @requestThisStay.
  ///
  /// In en, this message translates to:
  /// **'Request this stay'**
  String get requestThisStay;

  /// No description provided for @accommodationRequest.
  ///
  /// In en, this message translates to:
  /// **'Accommodation request'**
  String get accommodationRequest;

  /// No description provided for @staysFormTitle.
  ///
  /// In en, this message translates to:
  /// **'Tell us where you\'d like to rest.'**
  String get staysFormTitle;

  /// No description provided for @staysFormIntro.
  ///
  /// In en, this message translates to:
  /// **'We\'ll come back with properties that fit, with current rates and availability. Nothing is reserved until you approve a quotation.'**
  String get staysFormIntro;

  /// No description provided for @typeOfStay.
  ///
  /// In en, this message translates to:
  /// **'Type of stay'**
  String get typeOfStay;

  /// No description provided for @openToSuggestions.
  ///
  /// In en, this message translates to:
  /// **'Open to suggestions'**
  String get openToSuggestions;

  /// No description provided for @checkIn.
  ///
  /// In en, this message translates to:
  /// **'Check-in'**
  String get checkIn;

  /// No description provided for @checkOut.
  ///
  /// In en, this message translates to:
  /// **'Check-out'**
  String get checkOut;

  /// No description provided for @rooms.
  ///
  /// In en, this message translates to:
  /// **'Rooms'**
  String get rooms;

  /// No description provided for @roomsHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. 2 doubles, 1 twin'**
  String get roomsHint;

  /// No description provided for @anythingElse.
  ///
  /// In en, this message translates to:
  /// **'Anything else?'**
  String get anythingElse;

  /// No description provided for @staysNotesHint.
  ///
  /// In en, this message translates to:
  /// **'Views, accessibility, dietary needs, a celebration…'**
  String get staysNotesHint;

  /// No description provided for @sendOnWhatsApp.
  ///
  /// In en, this message translates to:
  /// **'Send on WhatsApp'**
  String get sendOnWhatsApp;

  /// No description provided for @ourVehicles.
  ///
  /// In en, this message translates to:
  /// **'Our vehicles'**
  String get ourVehicles;

  /// No description provided for @vehiclesTitle.
  ///
  /// In en, this message translates to:
  /// **'Clean, comfortable and ready for the road.'**
  String get vehiclesTitle;

  /// No description provided for @transportFormTitle.
  ///
  /// In en, this message translates to:
  /// **'Tell us about your journey.'**
  String get transportFormTitle;

  /// No description provided for @service.
  ///
  /// In en, this message translates to:
  /// **'Service'**
  String get service;

  /// No description provided for @chooseService.
  ///
  /// In en, this message translates to:
  /// **'Choose a service'**
  String get chooseService;

  /// No description provided for @pickupLocation.
  ///
  /// In en, this message translates to:
  /// **'Pickup location'**
  String get pickupLocation;

  /// No description provided for @pickupHint.
  ///
  /// In en, this message translates to:
  /// **'Hotel, address or landmark'**
  String get pickupHint;

  /// No description provided for @pickupAirportHint.
  ///
  /// In en, this message translates to:
  /// **'Kigali International Airport'**
  String get pickupAirportHint;

  /// No description provided for @transportDestinationHint.
  ///
  /// In en, this message translates to:
  /// **'Hotel, town or park'**
  String get transportDestinationHint;

  /// No description provided for @date.
  ///
  /// In en, this message translates to:
  /// **'Date'**
  String get date;

  /// No description provided for @time.
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get time;

  /// No description provided for @timeHint.
  ///
  /// In en, this message translates to:
  /// **'Local time in Rwanda (CAT, UTC+2)'**
  String get timeHint;

  /// No description provided for @chooseTime.
  ///
  /// In en, this message translates to:
  /// **'Choose a time'**
  String get chooseTime;

  /// No description provided for @flightNumber.
  ///
  /// In en, this message translates to:
  /// **'Flight number'**
  String get flightNumber;

  /// No description provided for @flightHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. WB 101'**
  String get flightHint;

  /// No description provided for @flightHelper.
  ///
  /// In en, this message translates to:
  /// **'Helps the driver adjust to delays'**
  String get flightHelper;

  /// No description provided for @passengers.
  ///
  /// In en, this message translates to:
  /// **'Passengers'**
  String get passengers;

  /// No description provided for @returnTrip.
  ///
  /// In en, this message translates to:
  /// **'Return trip?'**
  String get returnTrip;

  /// No description provided for @yes.
  ///
  /// In en, this message translates to:
  /// **'Yes'**
  String get yes;

  /// No description provided for @no.
  ///
  /// In en, this message translates to:
  /// **'No'**
  String get no;

  /// No description provided for @luggage.
  ///
  /// In en, this message translates to:
  /// **'Luggage'**
  String get luggage;

  /// No description provided for @notes.
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get notes;

  /// No description provided for @transportNotesHint.
  ///
  /// In en, this message translates to:
  /// **'Child seats, accessibility needs, extra stops…'**
  String get transportNotesHint;

  /// No description provided for @sendTransportRequest.
  ///
  /// In en, this message translates to:
  /// **'Send transport request'**
  String get sendTransportRequest;

  /// No description provided for @plannerName.
  ///
  /// In en, this message translates to:
  /// **'Smart journey planner'**
  String get plannerName;

  /// No description provided for @plannerStepOf.
  ///
  /// In en, this message translates to:
  /// **'Step {step} of {total} · {label}'**
  String plannerStepOf(int step, int total, String label);

  /// No description provided for @plannerProgress.
  ///
  /// In en, this message translates to:
  /// **'Planner progress'**
  String get plannerProgress;

  /// No description provided for @plannerInterests.
  ///
  /// In en, this message translates to:
  /// **'Interests'**
  String get plannerInterests;

  /// No description provided for @plannerInterestsTitle.
  ///
  /// In en, this message translates to:
  /// **'What are you interested in?'**
  String get plannerInterestsTitle;

  /// No description provided for @plannerInterestsHint.
  ///
  /// In en, this message translates to:
  /// **'Choose as many as you like.'**
  String get plannerInterestsHint;

  /// No description provided for @plannerDestinations.
  ///
  /// In en, this message translates to:
  /// **'Destinations'**
  String get plannerDestinations;

  /// No description provided for @plannerDestinationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Where would you like to go?'**
  String get plannerDestinationsTitle;

  /// No description provided for @plannerDestinationsHint.
  ///
  /// In en, this message translates to:
  /// **'Pick places, or tell us in your own words.'**
  String get plannerDestinationsHint;

  /// No description provided for @plannerDates.
  ///
  /// In en, this message translates to:
  /// **'Dates'**
  String get plannerDates;

  /// No description provided for @plannerDatesTitle.
  ///
  /// In en, this message translates to:
  /// **'When are you planning to travel?'**
  String get plannerDatesTitle;

  /// No description provided for @plannerDatesHint.
  ///
  /// In en, this message translates to:
  /// **'Approximate dates are fine; tick flexible if they can move.'**
  String get plannerDatesHint;

  /// No description provided for @plannerTravellers.
  ///
  /// In en, this message translates to:
  /// **'Travellers'**
  String get plannerTravellers;

  /// No description provided for @plannerTravellersTitle.
  ///
  /// In en, this message translates to:
  /// **'How many people are travelling?'**
  String get plannerTravellersTitle;

  /// No description provided for @plannerTravellersHint.
  ///
  /// In en, this message translates to:
  /// **'Gorilla trekking is for ages 15 and over; tell us about younger travellers and we\'ll plan around them.'**
  String get plannerTravellersHint;

  /// No description provided for @plannerStyle.
  ///
  /// In en, this message translates to:
  /// **'Style'**
  String get plannerStyle;

  /// No description provided for @plannerStyleTitle.
  ///
  /// In en, this message translates to:
  /// **'What type of experience do you prefer?'**
  String get plannerStyleTitle;

  /// No description provided for @plannerStyleHint.
  ///
  /// In en, this message translates to:
  /// **'This helps us suggest the right stays and pace.'**
  String get plannerStyleHint;

  /// No description provided for @plannerArrangements.
  ///
  /// In en, this message translates to:
  /// **'Arrangements'**
  String get plannerArrangements;

  /// No description provided for @plannerArrangementsTitle.
  ///
  /// In en, this message translates to:
  /// **'Do you need additional arrangements?'**
  String get plannerArrangementsTitle;

  /// No description provided for @plannerArrangementsHint.
  ///
  /// In en, this message translates to:
  /// **'Optional: select anything you\'d like us to handle.'**
  String get plannerArrangementsHint;

  /// No description provided for @plannerDetails.
  ///
  /// In en, this message translates to:
  /// **'Details'**
  String get plannerDetails;

  /// No description provided for @plannerDetailsTitle.
  ///
  /// In en, this message translates to:
  /// **'Anything else we should know?'**
  String get plannerDetailsTitle;

  /// No description provided for @plannerDetailsHint.
  ///
  /// In en, this message translates to:
  /// **'Optional: celebrations, dietary needs, accessibility, pace, must-sees…'**
  String get plannerDetailsHint;

  /// No description provided for @plannerContact.
  ///
  /// In en, this message translates to:
  /// **'Contact'**
  String get plannerContact;

  /// No description provided for @plannerContactTitle.
  ///
  /// In en, this message translates to:
  /// **'How can we reach you?'**
  String get plannerContactTitle;

  /// No description provided for @plannerContactHint.
  ///
  /// In en, this message translates to:
  /// **'We reply on WhatsApp. Email is optional.'**
  String get plannerContactHint;

  /// No description provided for @plannerReview.
  ///
  /// In en, this message translates to:
  /// **'Review'**
  String get plannerReview;

  /// No description provided for @plannerReviewTitle.
  ///
  /// In en, this message translates to:
  /// **'Review your travel request'**
  String get plannerReviewTitle;

  /// No description provided for @plannerReviewHint.
  ///
  /// In en, this message translates to:
  /// **'Check everything, edit anything, then send it to us on WhatsApp.'**
  String get plannerReviewHint;

  /// No description provided for @plannerContinue.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get plannerContinue;

  /// No description provided for @plannerReviewRequest.
  ///
  /// In en, this message translates to:
  /// **'Review request'**
  String get plannerReviewRequest;

  /// No description provided for @plannerSaveReview.
  ///
  /// In en, this message translates to:
  /// **'Save & review'**
  String get plannerSaveReview;

  /// No description provided for @plannerSend.
  ///
  /// In en, this message translates to:
  /// **'Send my travel request'**
  String get plannerSend;

  /// No description provided for @plannerNotBooking.
  ///
  /// In en, this message translates to:
  /// **'A request for assistance, not a booking. We reply personally with options and a quotation.'**
  String get plannerNotBooking;

  /// No description provided for @plannerNeedsAttention.
  ///
  /// In en, this message translates to:
  /// **'Some details still need attention. Use the Edit links above.'**
  String get plannerNeedsAttention;

  /// No description provided for @plannerNotSure.
  ///
  /// In en, this message translates to:
  /// **'Not sure yet: please advise'**
  String get plannerNotSure;

  /// No description provided for @plannerSomewhereElse.
  ///
  /// In en, this message translates to:
  /// **'Somewhere else?'**
  String get plannerSomewhereElse;

  /// No description provided for @plannerSomewhereElseHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. Congo Nile Trail, Huye, a specific lodge…'**
  String get plannerSomewhereElseHint;

  /// No description provided for @plannerNotesHint.
  ///
  /// In en, this message translates to:
  /// **'e.g. It\'s our honeymoon; we\'d love a lakeside stay. One of us is vegetarian. We prefer a relaxed pace.'**
  String get plannerNotesHint;

  /// No description provided for @arrivalDate.
  ///
  /// In en, this message translates to:
  /// **'Arrival date'**
  String get arrivalDate;

  /// No description provided for @departureDate.
  ///
  /// In en, this message translates to:
  /// **'Departure date'**
  String get departureDate;

  /// No description provided for @datesFlexible.
  ///
  /// In en, this message translates to:
  /// **'My dates are flexible'**
  String get datesFlexible;

  /// No description provided for @adults.
  ///
  /// In en, this message translates to:
  /// **'Adults'**
  String get adults;

  /// No description provided for @children.
  ///
  /// In en, this message translates to:
  /// **'Children'**
  String get children;

  /// No description provided for @specialRequirements.
  ///
  /// In en, this message translates to:
  /// **'Special requirements'**
  String get specialRequirements;

  /// No description provided for @fullName.
  ///
  /// In en, this message translates to:
  /// **'Full name'**
  String get fullName;

  /// No description provided for @countryOfResidence.
  ///
  /// In en, this message translates to:
  /// **'Country of residence'**
  String get countryOfResidence;

  /// No description provided for @emailAddress.
  ///
  /// In en, this message translates to:
  /// **'Email address'**
  String get emailAddress;

  /// No description provided for @whatsappNumber.
  ///
  /// In en, this message translates to:
  /// **'WhatsApp number'**
  String get whatsappNumber;

  /// No description provided for @customer.
  ///
  /// In en, this message translates to:
  /// **'Customer'**
  String get customer;

  /// No description provided for @travelDates.
  ///
  /// In en, this message translates to:
  /// **'Travel dates'**
  String get travelDates;

  /// No description provided for @services.
  ///
  /// In en, this message translates to:
  /// **'Services'**
  String get services;

  /// No description provided for @travelStyle.
  ///
  /// In en, this message translates to:
  /// **'Travel style'**
  String get travelStyle;

  /// No description provided for @noneSelected.
  ///
  /// In en, this message translates to:
  /// **'None selected'**
  String get noneSelected;

  /// No description provided for @none.
  ///
  /// In en, this message translates to:
  /// **'None'**
  String get none;

  /// No description provided for @nights.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 night} other{{count} nights}}'**
  String nights(int count);

  /// No description provided for @flexible.
  ///
  /// In en, this message translates to:
  /// **'flexible'**
  String get flexible;

  /// No description provided for @edit.
  ///
  /// In en, this message translates to:
  /// **'Edit'**
  String get edit;

  /// No description provided for @editItem.
  ///
  /// In en, this message translates to:
  /// **'Edit {label}'**
  String editItem(String label);

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get language;

  /// No description provided for @formPlannerInterests.
  ///
  /// In en, this message translates to:
  /// **'Choose at least one interest.'**
  String get formPlannerInterests;

  /// No description provided for @formPlannerDestinations.
  ///
  /// In en, this message translates to:
  /// **'Choose a destination, or tell us where you\'d like to go.'**
  String get formPlannerDestinations;

  /// No description provided for @formPlannerArrival.
  ///
  /// In en, this message translates to:
  /// **'Add your arrival date.'**
  String get formPlannerArrival;

  /// No description provided for @formPlannerArrival2.
  ///
  /// In en, this message translates to:
  /// **'Arrival can\'t be in the past.'**
  String get formPlannerArrival2;

  /// No description provided for @formPlannerDeparture.
  ///
  /// In en, this message translates to:
  /// **'Add your departure date.'**
  String get formPlannerDeparture;

  /// No description provided for @formPlannerDeparture2.
  ///
  /// In en, this message translates to:
  /// **'Departure must be after arrival.'**
  String get formPlannerDeparture2;

  /// No description provided for @formPlannerAdults.
  ///
  /// In en, this message translates to:
  /// **'At least one adult is required.'**
  String get formPlannerAdults;

  /// No description provided for @formPlannerChildren.
  ///
  /// In en, this message translates to:
  /// **'Enter 0 or more children.'**
  String get formPlannerChildren;

  /// No description provided for @formPlannerAdults2.
  ///
  /// In en, this message translates to:
  /// **'For groups above 60, please contact us directly.'**
  String get formPlannerAdults2;

  /// No description provided for @formPlannerStyle.
  ///
  /// In en, this message translates to:
  /// **'Choose a travel style, or let us advise.'**
  String get formPlannerStyle;

  /// No description provided for @formPlannerName.
  ///
  /// In en, this message translates to:
  /// **'Please enter your full name.'**
  String get formPlannerName;

  /// No description provided for @formPlannerCountry.
  ///
  /// In en, this message translates to:
  /// **'Please enter your country of residence.'**
  String get formPlannerCountry;

  /// No description provided for @formPlannerEmail.
  ///
  /// In en, this message translates to:
  /// **'This email address doesn\'t look right.'**
  String get formPlannerEmail;

  /// No description provided for @formPlannerWhatsapp.
  ///
  /// In en, this message translates to:
  /// **'Enter your WhatsApp number with country code, e.g. +44 7700 900123.'**
  String get formPlannerWhatsapp;

  /// No description provided for @formStaysName.
  ///
  /// In en, this message translates to:
  /// **'Please tell us your name so we know who we\'re helping.'**
  String get formStaysName;

  /// No description provided for @formStaysCheckIn.
  ///
  /// In en, this message translates to:
  /// **'Check-in can\'t be in the past.'**
  String get formStaysCheckIn;

  /// No description provided for @formStaysCheckOut.
  ///
  /// In en, this message translates to:
  /// **'Check-out must be after check-in.'**
  String get formStaysCheckOut;

  /// No description provided for @formStaysCheckIn2.
  ///
  /// In en, this message translates to:
  /// **'Add a check-in date, or clear the check-out date.'**
  String get formStaysCheckIn2;

  /// No description provided for @formTransportService.
  ///
  /// In en, this message translates to:
  /// **'Choose the kind of transport you need.'**
  String get formTransportService;

  /// No description provided for @formTransportPickup.
  ///
  /// In en, this message translates to:
  /// **'Where should we pick you up? A hotel, the airport or an address is fine.'**
  String get formTransportPickup;

  /// No description provided for @formTransportDestination.
  ///
  /// In en, this message translates to:
  /// **'Where are you going?'**
  String get formTransportDestination;

  /// No description provided for @formTransportDate.
  ///
  /// In en, this message translates to:
  /// **'Choose a date.'**
  String get formTransportDate;

  /// No description provided for @formTransportDate2.
  ///
  /// In en, this message translates to:
  /// **'The date can\'t be in the past.'**
  String get formTransportDate2;

  /// No description provided for @formTransportTime.
  ///
  /// In en, this message translates to:
  /// **'Choose an approximate time.'**
  String get formTransportTime;

  /// No description provided for @formTransportName.
  ///
  /// In en, this message translates to:
  /// **'Please tell us your name.'**
  String get formTransportName;

  /// No description provided for @dateWeekday1.
  ///
  /// In en, this message translates to:
  /// **'Monday'**
  String get dateWeekday1;

  /// No description provided for @dateWeekday2.
  ///
  /// In en, this message translates to:
  /// **'Tuesday'**
  String get dateWeekday2;

  /// No description provided for @dateWeekday3.
  ///
  /// In en, this message translates to:
  /// **'Wednesday'**
  String get dateWeekday3;

  /// No description provided for @dateWeekday4.
  ///
  /// In en, this message translates to:
  /// **'Thursday'**
  String get dateWeekday4;

  /// No description provided for @dateWeekday5.
  ///
  /// In en, this message translates to:
  /// **'Friday'**
  String get dateWeekday5;

  /// No description provided for @dateWeekday6.
  ///
  /// In en, this message translates to:
  /// **'Saturday'**
  String get dateWeekday6;

  /// No description provided for @dateWeekday7.
  ///
  /// In en, this message translates to:
  /// **'Sunday'**
  String get dateWeekday7;

  /// No description provided for @dateMonth1.
  ///
  /// In en, this message translates to:
  /// **'January'**
  String get dateMonth1;

  /// No description provided for @dateMonth2.
  ///
  /// In en, this message translates to:
  /// **'February'**
  String get dateMonth2;

  /// No description provided for @dateMonth3.
  ///
  /// In en, this message translates to:
  /// **'March'**
  String get dateMonth3;

  /// No description provided for @dateMonth4.
  ///
  /// In en, this message translates to:
  /// **'April'**
  String get dateMonth4;

  /// No description provided for @dateMonth5.
  ///
  /// In en, this message translates to:
  /// **'May'**
  String get dateMonth5;

  /// No description provided for @dateMonth6.
  ///
  /// In en, this message translates to:
  /// **'June'**
  String get dateMonth6;

  /// No description provided for @dateMonth7.
  ///
  /// In en, this message translates to:
  /// **'July'**
  String get dateMonth7;

  /// No description provided for @dateMonth8.
  ///
  /// In en, this message translates to:
  /// **'August'**
  String get dateMonth8;

  /// No description provided for @dateMonth9.
  ///
  /// In en, this message translates to:
  /// **'September'**
  String get dateMonth9;

  /// No description provided for @dateMonth10.
  ///
  /// In en, this message translates to:
  /// **'October'**
  String get dateMonth10;

  /// No description provided for @dateMonth11.
  ///
  /// In en, this message translates to:
  /// **'November'**
  String get dateMonth11;

  /// No description provided for @dateMonth12.
  ///
  /// In en, this message translates to:
  /// **'December'**
  String get dateMonth12;

  /// No description provided for @dateDay.
  ///
  /// In en, this message translates to:
  /// **'{weekday} {day} {month}'**
  String dateDay(String day, String month, String weekday);

  /// No description provided for @dateWithYear.
  ///
  /// In en, this message translates to:
  /// **'{weekday}, {day} {month} {year}'**
  String dateWithYear(String day, String month, String weekday, String year);

  /// No description provided for @dateTime.
  ///
  /// In en, this message translates to:
  /// **'{day} {month} {year}, {time}'**
  String dateTime(String day, String month, String time, String year);

  /// No description provided for @statusOrderPlaced.
  ///
  /// In en, this message translates to:
  /// **'Placed'**
  String get statusOrderPlaced;

  /// No description provided for @statusOrderConfirmed.
  ///
  /// In en, this message translates to:
  /// **'Confirmed'**
  String get statusOrderConfirmed;

  /// No description provided for @statusOrderProcuring.
  ///
  /// In en, this message translates to:
  /// **'Being sourced'**
  String get statusOrderProcuring;

  /// No description provided for @statusOrderPacked.
  ///
  /// In en, this message translates to:
  /// **'Packed'**
  String get statusOrderPacked;

  /// No description provided for @statusOrderCompleted.
  ///
  /// In en, this message translates to:
  /// **'Completed'**
  String get statusOrderCompleted;

  /// No description provided for @statusOrderCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled'**
  String get statusOrderCancelled;

  /// No description provided for @statusPaymentUnpaid.
  ///
  /// In en, this message translates to:
  /// **'Not paid'**
  String get statusPaymentUnpaid;

  /// No description provided for @statusPaymentPending.
  ///
  /// In en, this message translates to:
  /// **'Payment pending'**
  String get statusPaymentPending;

  /// No description provided for @statusPaymentPaid.
  ///
  /// In en, this message translates to:
  /// **'Paid'**
  String get statusPaymentPaid;

  /// No description provided for @statusPaymentFailed.
  ///
  /// In en, this message translates to:
  /// **'Payment failed'**
  String get statusPaymentFailed;

  /// No description provided for @statusPaymentExpired.
  ///
  /// In en, this message translates to:
  /// **'Payment expired'**
  String get statusPaymentExpired;

  /// No description provided for @statusPaymentRefunded.
  ///
  /// In en, this message translates to:
  /// **'Refunded'**
  String get statusPaymentRefunded;

  /// No description provided for @statusPaymentPartiallyRefunded.
  ///
  /// In en, this message translates to:
  /// **'Partly refunded'**
  String get statusPaymentPartiallyRefunded;

  /// No description provided for @statusDeliveryNotScheduled.
  ///
  /// In en, this message translates to:
  /// **'Not scheduled'**
  String get statusDeliveryNotScheduled;

  /// No description provided for @statusDeliveryScheduled.
  ///
  /// In en, this message translates to:
  /// **'Scheduled'**
  String get statusDeliveryScheduled;

  /// No description provided for @statusDeliveryAssigned.
  ///
  /// In en, this message translates to:
  /// **'Driver assigned'**
  String get statusDeliveryAssigned;

  /// No description provided for @statusDeliveryOutForDelivery.
  ///
  /// In en, this message translates to:
  /// **'On the way'**
  String get statusDeliveryOutForDelivery;

  /// No description provided for @statusDeliveryDelivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get statusDeliveryDelivered;

  /// No description provided for @statusDeliveryFailedAttempt.
  ///
  /// In en, this message translates to:
  /// **'Delivery missed'**
  String get statusDeliveryFailedAttempt;

  /// No description provided for @statusDeliveryReturned.
  ///
  /// In en, this message translates to:
  /// **'Returned'**
  String get statusDeliveryReturned;

  /// No description provided for @statusDeliveryCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled'**
  String get statusDeliveryCancelled;

  /// No description provided for @statusWeeklyActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get statusWeeklyActive;

  /// No description provided for @statusWeeklyPaused.
  ///
  /// In en, this message translates to:
  /// **'Paused'**
  String get statusWeeklyPaused;

  /// No description provided for @statusWeeklyCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled'**
  String get statusWeeklyCancelled;

  /// No description provided for @statusWeeklyDeliveryUpcoming.
  ///
  /// In en, this message translates to:
  /// **'Upcoming'**
  String get statusWeeklyDeliveryUpcoming;

  /// No description provided for @statusWeeklyDeliverySkipped.
  ///
  /// In en, this message translates to:
  /// **'Skipped'**
  String get statusWeeklyDeliverySkipped;

  /// No description provided for @statusWeeklyDeliveryOrdered.
  ///
  /// In en, this message translates to:
  /// **'Order created'**
  String get statusWeeklyDeliveryOrdered;

  /// No description provided for @statusWeeklyDeliveryMissed.
  ///
  /// In en, this message translates to:
  /// **'Not delivered'**
  String get statusWeeklyDeliveryMissed;

  /// No description provided for @servicesEyebrow.
  ///
  /// In en, this message translates to:
  /// **'Our services'**
  String get servicesEyebrow;

  /// No description provided for @servicesTitle.
  ///
  /// In en, this message translates to:
  /// **'One trusted partner.'**
  String get servicesTitle;

  /// No description provided for @servicesIntro.
  ///
  /// In en, this message translates to:
  /// **'Everything you need for Rwanda, arranged by one local team: where to go, what to do, where to stay and how to get there.'**
  String get servicesIntro;

  /// No description provided for @seeAll.
  ///
  /// In en, this message translates to:
  /// **'See all'**
  String get seeAll;

  /// No description provided for @stillConnecting.
  ///
  /// In en, this message translates to:
  /// **'Still connecting. When the shop has been quiet it can take up to a minute to wake up.'**
  String get stillConnecting;

  /// No description provided for @inStock.
  ///
  /// In en, this message translates to:
  /// **'In stock'**
  String get inStock;

  /// No description provided for @aboutProduct.
  ///
  /// In en, this message translates to:
  /// **'About this product'**
  String get aboutProduct;

  /// No description provided for @deliveredInKigali.
  ///
  /// In en, this message translates to:
  /// **'Delivered in Kigali'**
  String get deliveredInKigali;

  /// No description provided for @deliveredInKigaliHint.
  ///
  /// In en, this message translates to:
  /// **'Choose your zone and delivery day at checkout. The fee is shown before you pay.'**
  String get deliveredInKigaliHint;

  /// No description provided for @payMobileMoney.
  ///
  /// In en, this message translates to:
  /// **'Pay with mobile money'**
  String get payMobileMoney;

  /// No description provided for @payMobileMoneyHint.
  ///
  /// In en, this message translates to:
  /// **'MTN MoMo or Airtel Money. No card needed.'**
  String get payMobileMoneyHint;

  /// No description provided for @moreFrom.
  ///
  /// In en, this message translates to:
  /// **'More from {category}'**
  String moreFrom(String category);

  /// No description provided for @moreProducts.
  ///
  /// In en, this message translates to:
  /// **'You may also like'**
  String get moreProducts;

  /// No description provided for @searchSeeAll.
  ///
  /// In en, this message translates to:
  /// **'See all results for “{query}”'**
  String searchSeeAll(String query);

  /// No description provided for @searchUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Suggestions aren\'t available right now. Press search to try again.'**
  String get searchUnavailable;

  /// No description provided for @size.
  ///
  /// In en, this message translates to:
  /// **'Size'**
  String get size;

  /// No description provided for @priceFrom.
  ///
  /// In en, this message translates to:
  /// **'From'**
  String get priceFrom;

  /// No description provided for @chooseSize.
  ///
  /// In en, this message translates to:
  /// **'Choose size'**
  String get chooseSize;

  /// No description provided for @chooseSizeOf.
  ///
  /// In en, this message translates to:
  /// **'Choose a size of {name}'**
  String chooseSizeOf(String name);

  /// No description provided for @newTag.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get newTag;

  /// No description provided for @newArrivals.
  ///
  /// In en, this message translates to:
  /// **'New arrivals'**
  String get newArrivals;

  /// No description provided for @storesTitle.
  ///
  /// In en, this message translates to:
  /// **'Stores'**
  String get storesTitle;

  /// No description provided for @storesIntro.
  ///
  /// In en, this message translates to:
  /// **'The shops and farms our goods come from.'**
  String get storesIntro;

  /// No description provided for @soldBy.
  ///
  /// In en, this message translates to:
  /// **'Sold by {store}'**
  String soldBy(String store);

  /// No description provided for @storeProductCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 product} other{{count} products}}'**
  String storeProductCount(int count);

  /// No description provided for @storeNotFound.
  ///
  /// In en, this message translates to:
  /// **'This store isn\'t in the app any more.'**
  String get storeNotFound;

  /// No description provided for @storeEmpty.
  ///
  /// In en, this message translates to:
  /// **'Nothing on sale from this store right now.'**
  String get storeEmpty;

  /// No description provided for @storeProducts.
  ///
  /// In en, this message translates to:
  /// **'On sale'**
  String get storeProducts;

  /// No description provided for @photoOfTotal.
  ///
  /// In en, this message translates to:
  /// **'Photo {n} of {total}'**
  String photoOfTotal(int n, int total);

  /// No description provided for @playVideo.
  ///
  /// In en, this message translates to:
  /// **'Play video'**
  String get playVideo;

  /// No description provided for @videoDetails.
  ///
  /// In en, this message translates to:
  /// **'Video, {duration}, {size}'**
  String videoDetails(String duration, String size);

  /// No description provided for @videoDataHint.
  ///
  /// In en, this message translates to:
  /// **'Uses about {size} of mobile data.'**
  String videoDataHint(String size);

  /// No description provided for @videoUnavailable.
  ///
  /// In en, this message translates to:
  /// **'This video can\'t play right now. Check your connection and try again.'**
  String get videoUnavailable;

  /// No description provided for @notificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get notificationsTitle;

  /// No description provided for @notificationsUnread.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{Notifications, 1 new} other{Notifications, {count} new}}'**
  String notificationsUnread(int count);

  /// No description provided for @inboxEmpty.
  ///
  /// In en, this message translates to:
  /// **'No notifications yet'**
  String get inboxEmpty;

  /// No description provided for @inboxEmptyHint.
  ///
  /// In en, this message translates to:
  /// **'New products and news about your orders show up here.'**
  String get inboxEmptyHint;

  /// No description provided for @inboxSignInHint.
  ///
  /// In en, this message translates to:
  /// **'Sign in to see news about your orders here too.'**
  String get inboxSignInHint;

  /// No description provided for @notificationSettings.
  ///
  /// In en, this message translates to:
  /// **'Notification settings'**
  String get notificationSettings;

  /// No description provided for @settingNewProducts.
  ///
  /// In en, this message translates to:
  /// **'New products'**
  String get settingNewProducts;

  /// No description provided for @settingNewProductsHint.
  ///
  /// In en, this message translates to:
  /// **'When the shop adds something worth a look. Never at night.'**
  String get settingNewProductsHint;

  /// No description provided for @settingOrderUpdates.
  ///
  /// In en, this message translates to:
  /// **'Order updates'**
  String get settingOrderUpdates;

  /// No description provided for @settingOrderUpdatesHint.
  ///
  /// In en, this message translates to:
  /// **'Payment received, on its way with your delivery code, and delivered.'**
  String get settingOrderUpdatesHint;

  /// No description provided for @notificationsOff.
  ///
  /// In en, this message translates to:
  /// **'Notifications are off'**
  String get notificationsOff;

  /// No description provided for @notificationsOffHint.
  ///
  /// In en, this message translates to:
  /// **'Turn them on to hear when your order is on its way.'**
  String get notificationsOffHint;

  /// No description provided for @notificationsBlocked.
  ///
  /// In en, this message translates to:
  /// **'Notifications are blocked on this phone. To turn them on, open your phone\'s Settings, then Apps, Smart Market, Notifications.'**
  String get notificationsBlocked;

  /// No description provided for @notificationsUnavailable.
  ///
  /// In en, this message translates to:
  /// **'Notifications aren\'t available in this version of the app.'**
  String get notificationsUnavailable;

  /// No description provided for @turnOnNotifications.
  ///
  /// In en, this message translates to:
  /// **'Turn on notifications'**
  String get turnOnNotifications;

  /// No description provided for @askNotificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Know when your order is on its way?'**
  String get askNotificationsTitle;

  /// No description provided for @askNotificationsBody.
  ///
  /// In en, this message translates to:
  /// **'We\'ll tell you when your payment arrives, when the driver sets off (with your delivery code) and when it\'s delivered.'**
  String get askNotificationsBody;

  /// No description provided for @askNotificationsAllow.
  ///
  /// In en, this message translates to:
  /// **'Turn on'**
  String get askNotificationsAllow;

  /// No description provided for @askNotificationsLater.
  ///
  /// In en, this message translates to:
  /// **'Not now'**
  String get askNotificationsLater;

  /// No description provided for @view.
  ///
  /// In en, this message translates to:
  /// **'View'**
  String get view;
}

class _LDelegate extends LocalizationsDelegate<L> {
  const _LDelegate();

  @override
  Future<L> load(Locale locale) {
    return SynchronousFuture<L>(lookupL(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'rw'].contains(locale.languageCode);

  @override
  bool shouldReload(_LDelegate old) => false;
}

L lookupL(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return LEn();
    case 'rw':
      return LRw();
  }

  throw FlutterError(
    'L.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
