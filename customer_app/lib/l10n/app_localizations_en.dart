// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class LEn extends L {
  LEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'Smart Market';

  @override
  String get mallName => 'Smart Market';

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
  String get productNotFoundHint =>
      'It may have been removed from Smart Market.';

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
  String get signInTitle => 'Sign in to Smart Market';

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

  @override
  String get navTravel => 'Travel';

  @override
  String get travelTitle => 'ORELAXER Travel';

  @override
  String get travelEyebrow => 'Rwanda · Journeys, Stays & Essentials';

  @override
  String get travelHeadline => 'Rwanda, beautifully arranged.';

  @override
  String get travelIntro =>
      'From wildlife encounters and lakeside escapes to cultural discoveries and comfortable stays, ORELAXER brings it all together.';

  @override
  String get travelUnavailable => 'Travel is not available right now';

  @override
  String get planJourney => 'Plan your journey';

  @override
  String get planYourJourney => 'Plan your journey';

  @override
  String get travelChatWhatsApp => 'Chat on WhatsApp';

  @override
  String get travelReplyNote =>
      'We reply personally on WhatsApp with options and a quotation. Nothing is booked until you approve it.';

  @override
  String get travelWhatsAppMissing =>
      'Our WhatsApp line is being connected. Please try again later.';

  @override
  String get travelWhatsAppFailed =>
      'WhatsApp could not be opened on this phone.';

  @override
  String get journeyStartsHere => 'Your Rwanda journey starts here.';

  @override
  String get discoverEyebrow => 'Discover Rwanda';

  @override
  String get discoverTitle => 'The land of a thousand hills.';

  @override
  String get experiencesEyebrow => 'Experiences';

  @override
  String get experiencesTitle => 'Explore. Feel. Experience Rwanda.';

  @override
  String get experiencesIntro =>
      'Choose the moments that move you. We take care of permits, timings, guides and transfers, so each one feels effortless.';

  @override
  String get staysEyebrow => 'Accommodation';

  @override
  String get staysTitle => 'Stay comfortably.';

  @override
  String get staysIntro =>
      'From volcano-view lodges to lakeside terraces and calm city apartments, we find the place that makes the rest of your journey feel easy.';

  @override
  String get staysFind => 'Find your stay';

  @override
  String get transportEyebrow => 'Transport';

  @override
  String get transportTitle => 'Travel with ease.';

  @override
  String get transportIntro =>
      'Reliable, comfortable transport from the moment you land, on winding hill roads, park tracks and lakeside drives.';

  @override
  String get transportRequest => 'Request transport';

  @override
  String get inspirationEyebrow => 'Travel inspiration';

  @override
  String get inspirationTitle => 'Stories from the land of a thousand hills.';

  @override
  String get inspirationIntro =>
      'Practical, honest guides to help you imagine and plan your time in Rwanda.';

  @override
  String readingMinutes(int minutes) {
    return '$minutes min read';
  }

  @override
  String get travelGallery => 'Gallery';

  @override
  String travelPhotoBy(String credit) {
    return 'Photo: $credit';
  }

  @override
  String travelOptional(String label) {
    return '$label (optional)';
  }

  @override
  String travelClear(String label) {
    return 'Clear $label';
  }

  @override
  String get travelChooseDate => 'Choose a date';

  @override
  String travelFewer(String label) {
    return 'Fewer $label';
  }

  @override
  String travelMore(String label) {
    return 'More $label';
  }

  @override
  String get enquireWhatsApp => 'Enquire on WhatsApp';

  @override
  String get askWhatsApp => 'Ask on WhatsApp';

  @override
  String get addToJourney => 'Add to my journey';

  @override
  String get introduction => 'Introduction';

  @override
  String get bestTime => 'Best time to visit';

  @override
  String get suggestedDuration => 'Suggested duration';

  @override
  String get gettingThere => 'Getting there';

  @override
  String get whyVisit => 'Why visit';

  @override
  String get mainAttractions => 'Main attractions';

  @override
  String get activities => 'Activities';

  @override
  String get experiencesHere => 'Experiences here';

  @override
  String planVisitTo(String place) {
    return 'Plan a visit to $place';
  }

  @override
  String get duration => 'Duration';

  @override
  String get where => 'Where';

  @override
  String get theExperience => 'The experience';

  @override
  String get whatToExpect => 'What to expect';

  @override
  String get howToPrepare => 'How to prepare';

  @override
  String get bookingEnquiry => 'Booking enquiry';

  @override
  String get destination => 'Destination';

  @override
  String get allOfRwanda => 'All of Rwanda';

  @override
  String get budgetRange => 'Budget range';

  @override
  String get guests => 'Guests';

  @override
  String guestCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count guests',
      one: '1 guest',
    );
    return '$_temp0';
  }

  @override
  String get noStaysMatch =>
      'No stay types match those filters. Try widening them, or just ask us: we often find options beyond these categories.';

  @override
  String suits(String who) {
    return 'Suits: $who';
  }

  @override
  String get requestThisStay => 'Request this stay';

  @override
  String get accommodationRequest => 'Accommodation request';

  @override
  String get staysFormTitle => 'Tell us where you\'d like to rest.';

  @override
  String get staysFormIntro =>
      'We\'ll come back with properties that fit, with current rates and availability. Nothing is reserved until you approve a quotation.';

  @override
  String get typeOfStay => 'Type of stay';

  @override
  String get openToSuggestions => 'Open to suggestions';

  @override
  String get checkIn => 'Check-in';

  @override
  String get checkOut => 'Check-out';

  @override
  String get rooms => 'Rooms';

  @override
  String get roomsHint => 'e.g. 2 doubles, 1 twin';

  @override
  String get anythingElse => 'Anything else?';

  @override
  String get staysNotesHint =>
      'Views, accessibility, dietary needs, a celebration…';

  @override
  String get sendOnWhatsApp => 'Send on WhatsApp';

  @override
  String get ourVehicles => 'Our vehicles';

  @override
  String get vehiclesTitle => 'Clean, comfortable and ready for the road.';

  @override
  String get transportFormTitle => 'Tell us about your journey.';

  @override
  String get service => 'Service';

  @override
  String get chooseService => 'Choose a service';

  @override
  String get pickupLocation => 'Pickup location';

  @override
  String get pickupHint => 'Hotel, address or landmark';

  @override
  String get pickupAirportHint => 'Kigali International Airport';

  @override
  String get transportDestinationHint => 'Hotel, town or park';

  @override
  String get date => 'Date';

  @override
  String get time => 'Time';

  @override
  String get timeHint => 'Local time in Rwanda (CAT, UTC+2)';

  @override
  String get chooseTime => 'Choose a time';

  @override
  String get flightNumber => 'Flight number';

  @override
  String get flightHint => 'e.g. WB 101';

  @override
  String get flightHelper => 'Helps the driver adjust to delays';

  @override
  String get passengers => 'Passengers';

  @override
  String get returnTrip => 'Return trip?';

  @override
  String get yes => 'Yes';

  @override
  String get no => 'No';

  @override
  String get luggage => 'Luggage';

  @override
  String get notes => 'Notes';

  @override
  String get transportNotesHint =>
      'Child seats, accessibility needs, extra stops…';

  @override
  String get sendTransportRequest => 'Send transport request';

  @override
  String get plannerName => 'Smart journey planner';

  @override
  String plannerStepOf(int step, int total, String label) {
    return 'Step $step of $total · $label';
  }

  @override
  String get plannerProgress => 'Planner progress';

  @override
  String get plannerInterests => 'Interests';

  @override
  String get plannerInterestsTitle => 'What are you interested in?';

  @override
  String get plannerInterestsHint => 'Choose as many as you like.';

  @override
  String get plannerDestinations => 'Destinations';

  @override
  String get plannerDestinationsTitle => 'Where would you like to go?';

  @override
  String get plannerDestinationsHint =>
      'Pick places, or tell us in your own words.';

  @override
  String get plannerDates => 'Dates';

  @override
  String get plannerDatesTitle => 'When are you planning to travel?';

  @override
  String get plannerDatesHint =>
      'Approximate dates are fine; tick flexible if they can move.';

  @override
  String get plannerTravellers => 'Travellers';

  @override
  String get plannerTravellersTitle => 'How many people are travelling?';

  @override
  String get plannerTravellersHint =>
      'Gorilla trekking is for ages 15 and over; tell us about younger travellers and we\'ll plan around them.';

  @override
  String get plannerStyle => 'Style';

  @override
  String get plannerStyleTitle => 'What type of experience do you prefer?';

  @override
  String get plannerStyleHint =>
      'This helps us suggest the right stays and pace.';

  @override
  String get plannerArrangements => 'Arrangements';

  @override
  String get plannerArrangementsTitle => 'Do you need additional arrangements?';

  @override
  String get plannerArrangementsHint =>
      'Optional: select anything you\'d like us to handle.';

  @override
  String get plannerDetails => 'Details';

  @override
  String get plannerDetailsTitle => 'Anything else we should know?';

  @override
  String get plannerDetailsHint =>
      'Optional: celebrations, dietary needs, accessibility, pace, must-sees…';

  @override
  String get plannerContact => 'Contact';

  @override
  String get plannerContactTitle => 'How can we reach you?';

  @override
  String get plannerContactHint => 'We reply on WhatsApp. Email is optional.';

  @override
  String get plannerReview => 'Review';

  @override
  String get plannerReviewTitle => 'Review your travel request';

  @override
  String get plannerReviewHint =>
      'Check everything, edit anything, then send it to us on WhatsApp.';

  @override
  String get plannerContinue => 'Continue';

  @override
  String get plannerReviewRequest => 'Review request';

  @override
  String get plannerSaveReview => 'Save & review';

  @override
  String get plannerSend => 'Send my travel request';

  @override
  String get plannerNotBooking =>
      'A request for assistance, not a booking. We reply personally with options and a quotation.';

  @override
  String get plannerNeedsAttention =>
      'Some details still need attention. Use the Edit links above.';

  @override
  String get plannerNotSure => 'Not sure yet: please advise';

  @override
  String get plannerSomewhereElse => 'Somewhere else?';

  @override
  String get plannerSomewhereElseHint =>
      'e.g. Congo Nile Trail, Huye, a specific lodge…';

  @override
  String get plannerNotesHint =>
      'e.g. It\'s our honeymoon; we\'d love a lakeside stay. One of us is vegetarian. We prefer a relaxed pace.';

  @override
  String get arrivalDate => 'Arrival date';

  @override
  String get departureDate => 'Departure date';

  @override
  String get datesFlexible => 'My dates are flexible';

  @override
  String get adults => 'Adults';

  @override
  String get children => 'Children';

  @override
  String get specialRequirements => 'Special requirements';

  @override
  String get fullName => 'Full name';

  @override
  String get countryOfResidence => 'Country of residence';

  @override
  String get emailAddress => 'Email address';

  @override
  String get whatsappNumber => 'WhatsApp number';

  @override
  String get customer => 'Customer';

  @override
  String get travelDates => 'Travel dates';

  @override
  String get services => 'Services';

  @override
  String get travelStyle => 'Travel style';

  @override
  String get noneSelected => 'None selected';

  @override
  String get none => 'None';

  @override
  String nights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nights',
      one: '1 night',
    );
    return '$_temp0';
  }

  @override
  String get flexible => 'flexible';

  @override
  String get edit => 'Edit';

  @override
  String editItem(String label) {
    return 'Edit $label';
  }

  @override
  String get language => 'Language';

  @override
  String get formPlannerInterests => 'Choose at least one interest.';

  @override
  String get formPlannerDestinations =>
      'Choose a destination, or tell us where you\'d like to go.';

  @override
  String get formPlannerArrival => 'Add your arrival date.';

  @override
  String get formPlannerArrival2 => 'Arrival can\'t be in the past.';

  @override
  String get formPlannerDeparture => 'Add your departure date.';

  @override
  String get formPlannerDeparture2 => 'Departure must be after arrival.';

  @override
  String get formPlannerAdults => 'At least one adult is required.';

  @override
  String get formPlannerChildren => 'Enter 0 or more children.';

  @override
  String get formPlannerAdults2 =>
      'For groups above 60, please contact us directly.';

  @override
  String get formPlannerStyle => 'Choose a travel style, or let us advise.';

  @override
  String get formPlannerName => 'Please enter your full name.';

  @override
  String get formPlannerCountry => 'Please enter your country of residence.';

  @override
  String get formPlannerEmail => 'This email address doesn\'t look right.';

  @override
  String get formPlannerWhatsapp =>
      'Enter your WhatsApp number with country code, e.g. +44 7700 900123.';

  @override
  String get formStaysName =>
      'Please tell us your name so we know who we\'re helping.';

  @override
  String get formStaysCheckIn => 'Check-in can\'t be in the past.';

  @override
  String get formStaysCheckOut => 'Check-out must be after check-in.';

  @override
  String get formStaysCheckIn2 =>
      'Add a check-in date, or clear the check-out date.';

  @override
  String get formTransportService => 'Choose the kind of transport you need.';

  @override
  String get formTransportPickup =>
      'Where should we pick you up? A hotel, the airport or an address is fine.';

  @override
  String get formTransportDestination => 'Where are you going?';

  @override
  String get formTransportDate => 'Choose a date.';

  @override
  String get formTransportDate2 => 'The date can\'t be in the past.';

  @override
  String get formTransportTime => 'Choose an approximate time.';

  @override
  String get formTransportName => 'Please tell us your name.';

  @override
  String get dateWeekday1 => 'Monday';

  @override
  String get dateWeekday2 => 'Tuesday';

  @override
  String get dateWeekday3 => 'Wednesday';

  @override
  String get dateWeekday4 => 'Thursday';

  @override
  String get dateWeekday5 => 'Friday';

  @override
  String get dateWeekday6 => 'Saturday';

  @override
  String get dateWeekday7 => 'Sunday';

  @override
  String get dateMonth1 => 'January';

  @override
  String get dateMonth2 => 'February';

  @override
  String get dateMonth3 => 'March';

  @override
  String get dateMonth4 => 'April';

  @override
  String get dateMonth5 => 'May';

  @override
  String get dateMonth6 => 'June';

  @override
  String get dateMonth7 => 'July';

  @override
  String get dateMonth8 => 'August';

  @override
  String get dateMonth9 => 'September';

  @override
  String get dateMonth10 => 'October';

  @override
  String get dateMonth11 => 'November';

  @override
  String get dateMonth12 => 'December';

  @override
  String dateDay(String day, String month, String weekday) {
    return '$weekday $day $month';
  }

  @override
  String dateWithYear(String day, String month, String weekday, String year) {
    return '$weekday, $day $month $year';
  }

  @override
  String dateTime(String day, String month, String time, String year) {
    return '$day $month $year, $time';
  }

  @override
  String get statusOrderPlaced => 'Placed';

  @override
  String get statusOrderConfirmed => 'Confirmed';

  @override
  String get statusOrderProcuring => 'Being sourced';

  @override
  String get statusOrderPacked => 'Packed';

  @override
  String get statusOrderCompleted => 'Completed';

  @override
  String get statusOrderCancelled => 'Cancelled';

  @override
  String get statusPaymentUnpaid => 'Not paid';

  @override
  String get statusPaymentPending => 'Payment pending';

  @override
  String get statusPaymentPaid => 'Paid';

  @override
  String get statusPaymentFailed => 'Payment failed';

  @override
  String get statusPaymentExpired => 'Payment expired';

  @override
  String get statusPaymentRefunded => 'Refunded';

  @override
  String get statusPaymentPartiallyRefunded => 'Partly refunded';

  @override
  String get statusDeliveryNotScheduled => 'Not scheduled';

  @override
  String get statusDeliveryScheduled => 'Scheduled';

  @override
  String get statusDeliveryAssigned => 'Driver assigned';

  @override
  String get statusDeliveryOutForDelivery => 'On the way';

  @override
  String get statusDeliveryDelivered => 'Delivered';

  @override
  String get statusDeliveryFailedAttempt => 'Delivery missed';

  @override
  String get statusDeliveryReturned => 'Returned';

  @override
  String get statusDeliveryCancelled => 'Cancelled';

  @override
  String get statusWeeklyActive => 'Active';

  @override
  String get statusWeeklyPaused => 'Paused';

  @override
  String get statusWeeklyCancelled => 'Cancelled';

  @override
  String get statusWeeklyDeliveryUpcoming => 'Upcoming';

  @override
  String get statusWeeklyDeliverySkipped => 'Skipped';

  @override
  String get statusWeeklyDeliveryOrdered => 'Order created';

  @override
  String get statusWeeklyDeliveryMissed => 'Not delivered';

  @override
  String get servicesEyebrow => 'Our services';

  @override
  String get servicesTitle => 'One trusted partner.';

  @override
  String get servicesIntro =>
      'Everything you need for Rwanda, arranged by one local team: where to go, what to do, where to stay and how to get there.';

  @override
  String get seeAll => 'See all';

  @override
  String get stillConnecting =>
      'Still connecting. When the shop has been quiet it can take up to a minute to wake up.';

  @override
  String get inStock => 'In stock';

  @override
  String get aboutProduct => 'About this product';

  @override
  String get deliveredInKigali => 'Delivered in Kigali';

  @override
  String get deliveredInKigaliHint =>
      'Choose your zone and delivery day at checkout. The fee is shown before you pay.';

  @override
  String get payMobileMoney => 'Pay with mobile money';

  @override
  String get payMobileMoneyHint => 'MTN MoMo or Airtel Money. No card needed.';

  @override
  String moreFrom(String category) {
    return 'More from $category';
  }

  @override
  String get moreProducts => 'You may also like';

  @override
  String searchSeeAll(String query) {
    return 'See all results for “$query”';
  }

  @override
  String get searchUnavailable =>
      'Suggestions aren\'t available right now. Press search to try again.';

  @override
  String get size => 'Size';

  @override
  String get priceFrom => 'From';

  @override
  String get chooseSize => 'Choose size';

  @override
  String chooseSizeOf(String name) {
    return 'Choose a size of $name';
  }

  @override
  String get newTag => 'New';

  @override
  String get newArrivals => 'New arrivals';

  @override
  String get storesTitle => 'Stores';

  @override
  String get storesIntro => 'The shops and farms our goods come from.';

  @override
  String soldBy(String store) {
    return 'Sold by $store';
  }

  @override
  String storeProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count products',
      one: '1 product',
    );
    return '$_temp0';
  }

  @override
  String get storeNotFound => 'This store isn\'t in the app any more.';

  @override
  String get storeEmpty => 'Nothing on sale from this store right now.';

  @override
  String get storeProducts => 'On sale';

  @override
  String photoOfTotal(int n, int total) {
    return 'Photo $n of $total';
  }

  @override
  String get playVideo => 'Play video';

  @override
  String videoDetails(String duration, String size) {
    return 'Video, $duration, $size';
  }

  @override
  String videoDataHint(String size) {
    return 'Uses about $size of mobile data.';
  }

  @override
  String get videoUnavailable =>
      'This video can\'t play right now. Check your connection and try again.';

  @override
  String get notificationsTitle => 'Notifications';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Notifications, $count new',
      one: 'Notifications, 1 new',
    );
    return '$_temp0';
  }

  @override
  String get inboxEmpty => 'No notifications yet';

  @override
  String get inboxEmptyHint =>
      'New products and news about your orders show up here.';

  @override
  String get inboxSignInHint =>
      'Sign in to see news about your orders here too.';

  @override
  String get notificationSettings => 'Notification settings';

  @override
  String get settingNewProducts => 'New products';

  @override
  String get settingNewProductsHint =>
      'When the shop adds something worth a look. Never at night.';

  @override
  String get settingOrderUpdates => 'Order updates';

  @override
  String get settingOrderUpdatesHint =>
      'Payment received, on its way with your delivery code, and delivered.';

  @override
  String get notificationsOff => 'Notifications are off';

  @override
  String get notificationsOffHint =>
      'Turn them on to hear when your order is on its way.';

  @override
  String get notificationsBlocked =>
      'Notifications are blocked on this phone. To turn them on, open your phone\'s Settings, then Apps, Smart Market, Notifications.';

  @override
  String get notificationsUnavailable =>
      'Notifications aren\'t available in this version of the app.';

  @override
  String get turnOnNotifications => 'Turn on notifications';

  @override
  String get askNotificationsTitle => 'Know when your order is on its way?';

  @override
  String get askNotificationsBody =>
      'We\'ll tell you when your payment arrives, when the driver sets off (with your delivery code) and when it\'s delivered.';

  @override
  String get askNotificationsAllow => 'Turn on';

  @override
  String get askNotificationsLater => 'Not now';

  @override
  String get view => 'View';
}
