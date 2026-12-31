// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Kinyarwanda (`rw`).
class LRw extends L {
  LRw([String locale = 'rw']) : super(locale);

  @override
  String get appName => 'Smart Market';

  @override
  String get mallName => 'Smart Market';

  @override
  String get navShop => 'Iduka';

  @override
  String get navBasket => 'Igitebo';

  @override
  String get navOrders => 'Komande';

  @override
  String get retry => 'Ongera ugerageze';

  @override
  String get signIn => 'Injira';

  @override
  String get signOut => 'Sohoka';

  @override
  String get shopTitle => 'Ibiribwa bikugezwaho muri Kigali';

  @override
  String get shopIntro =>
      'Tumiza iby\'ibanze ukenera buri munsi, wishyure na mobile money.';

  @override
  String get searchHint => 'Shaka umuceri, amavuta, amagi…';

  @override
  String get categories => 'Ibyiciro';

  @override
  String get allProducts => 'Ibicuruzwa byose';

  @override
  String productCount(int count) {
    return 'Ibicuruzwa $count';
  }

  @override
  String resultsFor(String query) {
    return 'Ibyabonetse kuri “$query”';
  }

  @override
  String noResults(String query) {
    return 'Nta bicuruzwa bihuye na “$query”';
  }

  @override
  String get noResultsHint =>
      'Reba niba wanditse neza cyangwa ukoreshe ijambo rigufi.';

  @override
  String get emptyCategory => 'Nta kintu kiraba muri iki cyiciro';

  @override
  String get emptyCategoryHint =>
      'Ibicuruzwa bishya byongerwamo kenshi. Ba ureba ibindi byiciro.';

  @override
  String get loadMore => 'Erekana ibindi';

  @override
  String get unavailableTitle => 'Iduka ntiriboneka ubu';

  @override
  String get unavailableHint =>
      'Reba niba ufite interineti, wongere ugerageze.';

  @override
  String get add => 'Ongeraho';

  @override
  String get addToBasket => 'Shyira mu gitebo';

  @override
  String addNamed(String name) {
    return 'Shyira $name mu gitebo';
  }

  @override
  String get inBasket => 'Kiri mu gitebo cyawe';

  @override
  String get outOfStock => 'Cyashize';

  @override
  String get outOfStockHint =>
      'Iki gicuruzwa cyashize. Tuzongera kucyerekana nitumara kukibona.';

  @override
  String get weekly => 'Buri cyumweru';

  @override
  String get productNotFound => 'Ntitwabonye icyo gicuruzwa';

  @override
  String get productNotFoundHint =>
      'Gishobora kuba cyarakuwe muri Smart Market.';

  @override
  String get signInToBuy =>
      'Injira kugira ngo ushyire ibicuruzwa mu gitebo cyawe.';

  @override
  String get basketTitle => 'Igitebo cyawe';

  @override
  String get basketEmpty => 'Igitebo cyawe kirimo ubusa';

  @override
  String get basketEmptyHint =>
      'Hitamo ibicuruzwa mu iduka, birahita bigaragara hano.';

  @override
  String get startShopping => 'Tangira guhaha';

  @override
  String get remove => 'Kuramo';

  @override
  String get each => 'kuri kimwe';

  @override
  String removed(String name) {
    return 'Wakuyemo $name';
  }

  @override
  String get undo => 'Subizaho';

  @override
  String get subtotal => 'Igiteranyo cy\'ibicuruzwa';

  @override
  String get deliveryNote =>
      'Amafaranga yo kubikugezaho yongerwaho usoza komande, bitewe n\'agace utuyemo.';

  @override
  String get goToCheckout => 'Komeza usoze komande';

  @override
  String get unavailableItemsTitle => 'Bimwe mu bicuruzwa ntibikiboneka';

  @override
  String get unavailableItemsHint =>
      'Bikuremo kugira ngo ukomeze usoze komande.';

  @override
  String get noLongerAvailable => 'Ntikikiboneka';

  @override
  String get basketSignedOutTitle => 'Injira urebe igitebo cyawe';

  @override
  String get signedOutHint =>
      'Igitebo na komande zawe bibikwa kuri konti yawe, ku buryo ubibona kuri telefoni no kuri mudasobwa.';

  @override
  String get basketUpdateFailed =>
      'Ntitwashoboye guhindura igitebo cyawe. Ongera ugerageze.';

  @override
  String get checkoutTitle => 'Soza komande';

  @override
  String get delivery => 'Kubikugezaho';

  @override
  String get deliveryZone => 'Agace bizagezwamo';

  @override
  String get deliveryZoneHint =>
      'Amafaranga yo kubikugezaho aterwa n\'agace utuyemo.';

  @override
  String get chooseZone => 'Hitamo agace kawe';

  @override
  String get address => 'Aderesi bizagezwaho';

  @override
  String get addressHint =>
      'Umuhanda, nimero y\'inzu n\'ahantu hazwi umushoferi yaheraho.';

  @override
  String get contactPhone => 'Telefoni umushoferi azahamagara';

  @override
  String get contactPhoneHint => 'Nimero ya telefoni yo mu Rwanda.';

  @override
  String get note => 'Ubutumwa bw\'umushoferi (si ngombwa)';

  @override
  String get orderSummary => 'Incamake ya komande';

  @override
  String itemCount(int count) {
    return 'Ibicuruzwa $count';
  }

  @override
  String get deliveryFee => 'Kubikugezaho';

  @override
  String get total => 'Yose hamwe';

  @override
  String get placeOrder => 'Ohereza komande';

  @override
  String get payNext => 'Uzishyura na mobile money mu ntambwe ikurikira.';

  @override
  String get noZones => 'Ntituratangira kugeza ibicuruzwa ku bakiriya';

  @override
  String get noZonesHint =>
      'Nta gace turatangira kugezamo ibicuruzwa. Ongera urebe vuba aha.';

  @override
  String get reviewBasket => 'Suzuma igitebo';

  @override
  String get zoneRequired => 'Hitamo agace bizagezwamo.';

  @override
  String get addressRequired =>
      'Andika aderesi yawe kugira ngo umushoferi akubone.';

  @override
  String get ordersTitle => 'Komande zanjye';

  @override
  String get ordersEmpty => 'Nta komande urakora';

  @override
  String get ordersEmptyHint =>
      'Nukora komande izagaragara hano, hamwe n\'aho kwishyura no kuyikugezaho bigeze.';

  @override
  String placedOn(String date) {
    return 'Yakozwe $date';
  }

  @override
  String signedInAs(String name) {
    return 'Winjiye nka $name';
  }

  @override
  String get orderLabel => 'Komande';

  @override
  String get paymentLabel => 'Ubwishyu';

  @override
  String get deliveryLabel => 'Kubikugezaho';

  @override
  String get items => 'Ibicuruzwa';

  @override
  String get deliverTo => 'Bizagezwa kuri';

  @override
  String get driverWillCall => 'Umushoferi azahamagara';

  @override
  String deliveryFeeZone(String zone) {
    return 'Kubikugezaho ($zone)';
  }

  @override
  String get orderPlaced => 'Komande yoherejwe';

  @override
  String get orderPlacedHint =>
      'Ishyura ubu kugira ngo uyemeze. Dutangira guhaha tumaze kubona ubwishyu.';

  @override
  String get orderNotFound => 'Ntitwabonye iyo komande';

  @override
  String get cancelOrder => 'Hagarika komande';

  @override
  String get cancelConfirm =>
      'Guhagarika iyi komande? Ntushobora kubisubiraho.';

  @override
  String get keepOrder => 'Gumana komande';

  @override
  String get orderCancelled => 'Iyi komande yahagaritswe.';

  @override
  String get payTitle => 'Ishyura na mobile money';

  @override
  String get mtn => 'MTN MoMo';

  @override
  String get airtel => 'Airtel Money';

  @override
  String get payerPhone => 'Nimero ya mobile money';

  @override
  String get payerPhoneHint => 'Nimero iri bwemeze ubwishyu.';

  @override
  String payAmount(String amount) {
    return 'Ishyura $amount';
  }

  @override
  String tryAgainAmount(String amount) {
    return 'Ongera ugerageze · $amount';
  }

  @override
  String get pendingTitle => 'Reba kuri telefoni yawe';

  @override
  String pendingBody(String amount, String phone) {
    return 'Emeza ubusabe bwo kwishyura $amount kuri $phone. Ntufunge iyi paji; irihindura ubwayo.';
  }

  @override
  String get checkNow => 'Namaze kwemeza, reba ubu';

  @override
  String get paidTitle => 'Ubwishyu bwakiriwe';

  @override
  String get paidBody =>
      'Murakoze. Tugiye gutegura komande yawe, tuzakumenyesha igihe iri mu nzira.';

  @override
  String get failedTitle => 'Kwishyura ntibyakunze';

  @override
  String get failedBody =>
      'Kwishyura ntibyakunze. Nta mafaranga yakuweho. Reba amafaranga ufite kuri konti wongere ugerageze.';

  @override
  String get expiredTitle => 'Igihe cyo kwemeza ubwishyu cyarangiye';

  @override
  String get expiredBody =>
      'Ubusabe ntibwemejwe ku gihe. Ohereza ubundi niwitegura.';

  @override
  String get refundedTitle => 'Amafaranga yasubijwe';

  @override
  String get payerPhoneRequired =>
      'Andika nimero ya mobile money iri bwishyure.';

  @override
  String get signInTitle => 'Injira muri Smart Market';

  @override
  String get signInIntro =>
      'Turakoherereza kode kuri SMS. Nta jambobanga rikenewe.';

  @override
  String get phone => 'Nimero ya telefoni';

  @override
  String get phoneHint => 'urugero: 078 123 4567';

  @override
  String get sendCode => 'Ohereza kode';

  @override
  String get codeLabel => 'Andika kode y\'imibare 6';

  @override
  String codeSentTo(String phone) {
    return 'Twohereje kode kuri $phone.';
  }

  @override
  String get changeNumber => 'Hindura nimero';

  @override
  String get continueLabel => 'Komeza';

  @override
  String get resendCode => 'Ohereza kode nshya';

  @override
  String resendIn(int seconds) {
    return 'Ohereza kode nshya mu masegonda $seconds';
  }

  @override
  String get nameTitle => 'Tukwite nde?';

  @override
  String get nameIntro => 'Izina ryawe rifasha umushoferi kukubona.';

  @override
  String get yourName => 'Izina ryawe';

  @override
  String get nameRequired => 'Andika izina ryawe.';

  @override
  String get saveContinue => 'Bika ukomeze';

  @override
  String get sessionEnded =>
      'Igihe cyawe cyo gukoresha konti cyarangiye. Ongera winjire kugira ngo ukomeze.';

  @override
  String get genericError => 'Habaye ikibazo. Ongera ugerageze.';

  @override
  String get networkError =>
      'Ntitwashoboye kugera ku iduka. Reba niba ufite interineti, wongere ugerageze.';

  @override
  String get navWeekly => 'Buri cyumweru';

  @override
  String deliveryOn(String date) {
    return 'Kubikugezaho: $date';
  }

  @override
  String get weeklyTitle => 'Igitebo cya buri cyumweru';

  @override
  String get weeklyIntro =>
      'Ibyo uhaha kenshi, bikugezwaho ku munsi umwe buri cyumweru. Ni wowe ugena buri nshuro.';

  @override
  String get weeklyHowItWorks => 'Uko bikora';

  @override
  String get weeklyStep1Title => 'Hitamo ibicuruzwa';

  @override
  String get weeklyStep1Body =>
      'Hitamo ibyo uhora ugura n\'inshuro ubikenera: buri cyumweru, buri byumweru 2 cyangwa buri byumweru 4.';

  @override
  String get weeklyStep2Title => 'Bihindure mbere y\'igihe ntarengwa';

  @override
  String get weeklyStep2Body =>
      'Mbere y\'igihe ntarengwa cya buri nshuro, ushobora guhindura ibicuruzwa, gusimbuka iyo nshuro cyangwa kuba uhagaritse.';

  @override
  String get weeklyStep3Title => 'Ishyura buri nshuro';

  @override
  String get weeklyStep3Body =>
      'Igihe ntarengwa kigeze, dutegura komande yawe ku biciro by\'uwo munsi. Uyishyura na mobile money; nta mafaranga akurwaho utabyemeje.';

  @override
  String weeklyDeadlineExplained(int hours) {
    return 'Igihe ntarengwa cyo guhindura ni amasaha $hours mbere y\'uko umunsi wo kubikugezaho utangira.';
  }

  @override
  String get weeklyStart => 'Tangiza igitebo cya buri cyumweru';

  @override
  String get weeklyYours => 'Ibitebo byawe bya buri cyumweru';

  @override
  String get weeklyNone => 'Nturagira igitebo cya buri cyumweru.';

  @override
  String get weeklyUnavailable =>
      'Ubu ntibishoboka gutangiza ibitebo bishya bya buri cyumweru. Ibisanzweho birakomeza.';

  @override
  String get weeklySignedOutHint =>
      'Injira kugira ngo utegure igitebo cya buri cyumweru kandi ugenzure uko kikugezwaho.';

  @override
  String weeklyNextDelivery(String date) {
    return 'Inshuro itaha: $date';
  }

  @override
  String get weeklyNoNext => 'Nta nshuro iteganyijwe';

  @override
  String get frequencyWeekly => 'Buri cyumweru';

  @override
  String get frequencyFortnightly => 'Buri byumweru 2';

  @override
  String get frequencyFourWeekly => 'Buri byumweru 4';

  @override
  String weeklyEvery(String frequency, String day) {
    return '$frequency, $day';
  }

  @override
  String get weeklyStatusLabel => 'Igitebo cya buri cyumweru';

  @override
  String get weeklyNewTitle => 'Igitebo gishya cya buri cyumweru';

  @override
  String weeklyEditTitle(String name) {
    return 'Hindura $name';
  }

  @override
  String get weeklyEditIntro =>
      'Ibyo uhinduye bizakurikizwa ku nshuro zose zizaza, harimo n\'itaha niba igishobora guhindurwa.';

  @override
  String get weeklyName => 'Izina';

  @override
  String get weeklyNameHint => 'Urugero: Ibyo mu rugo.';

  @override
  String get weeklyDefaultName => 'Ibyo mu rugo';

  @override
  String get weeklyNameRequired => 'Ha igitebo cyawe izina.';

  @override
  String get weeklyHowOften => 'Inshuro';

  @override
  String get weeklyZoneHint =>
      'Amafaranga n\'iminsi yo kubikugezaho biterwa n\'agace utuyemo.';

  @override
  String get weeklyDay => 'Umunsi wo kubikugezaho';

  @override
  String get weeklyDayHint => 'Ni iminsi tugeza ibicuruzwa mu gace kawe gusa.';

  @override
  String get weeklyChooseZoneFirst => 'Banza uhitemo agace kawe.';

  @override
  String get weeklyNoDays =>
      'Ntituratangira kugeza ibitebo bya buri cyumweru muri aka gace.';

  @override
  String get weeklyPhoneHint =>
      'Hareke ubusa niba ushaka gukoresha nimero ya konti yawe.';

  @override
  String get weeklyItemsHint =>
      'Ibizajya bikugezwaho buri nshuro. Ushobora guhindura inshuro imwe nyuma.';

  @override
  String get weeklyAddItems => 'Ongeramo ibicuruzwa';

  @override
  String get weeklyFindProduct => 'Shaka igicuruzwa';

  @override
  String get weeklyNoProducts => 'Nta bicuruzwa byabonetse';

  @override
  String get weeklyOutOfStockNote =>
      'Cyashize: ntikizashyirwamo nikitaboneka mbere y\'igihe ntarengwa';

  @override
  String get weeklySummary => 'Incamake';

  @override
  String get weeklyFirstDelivery => 'Inshuro ya mbere';

  @override
  String weeklyChangesClose(String date) {
    return 'Guhindura birangira $date';
  }

  @override
  String get weeklySubtotal => 'Ibicuruzwa (ikigereranyo)';

  @override
  String get weeklyTotal => 'Igiteranyo kigereranyije';

  @override
  String get weeklyEstimateNote =>
      'Ni ikigereranyo ku biciro by\'uyu munsi. Ibiciro bidahinduka bishyirwaho komande ikozwe ku gihe ntarengwa.';

  @override
  String get weeklyCreate => 'Tangiza igitebo';

  @override
  String get weeklySave => 'Bika ibyahinduwe';

  @override
  String get weeklyNoItems => 'Ongeramo nibura igicuruzwa kimwe.';

  @override
  String get weeklyDayRequired => 'Hitamo umunsi wo kubikugezaho.';

  @override
  String get weeklyCreated =>
      'Igitebo cyawe cya buri cyumweru cyateguwe. Tuzajya tukoherereza SMS mbere ya buri gihe ntarengwa.';

  @override
  String get weeklySaved => 'Ibyahinduwe byabitswe.';

  @override
  String get weeklySchedule => 'Ingengabihe';

  @override
  String get weeklyNext => 'Inshuro itaha';

  @override
  String weeklyDeadline(String date) {
    return 'Hindura cyangwa usimbuke mbere ya $date';
  }

  @override
  String get weeklyLocked => 'Ibicuruzwa ntibigihindurwa';

  @override
  String get weeklyLockedBody =>
      'Igihe ntarengwa cyo guhindura cyarenze. Turi gutegura komande; ibyo uhindura bizahera ku nshuro itaha.';

  @override
  String get weeklyOnlyThis => 'Byahinduwe kuri iyi nshuro gusa';

  @override
  String get weeklyUnavailableItem => 'Ntikiboneka uyu munsi';

  @override
  String get weeklyChangeThis => 'Hindura iyi nshuro';

  @override
  String weeklyChangeThisTitle(String date) {
    return 'Kubikugezaho: $date';
  }

  @override
  String get weeklyChangeThisIntro =>
      'Ibyo uhindura hano birebana n\'iyi nshuro gusa. Igitebo cyawe ntigihinduka ku nshuro zikurikira.';

  @override
  String get weeklySaveThis => 'Bika iyi nshuro';

  @override
  String get weeklySkip => 'Simbuka iyi nshuro';

  @override
  String weeklySkipConfirm(String date) {
    return 'Gusimbuka inshuro yo ku itariki ya $date? Itaha izategurwa mu buryo bwikora.';
  }

  @override
  String get weeklySkipYes => 'Yisimbuke';

  @override
  String get weeklyKeep => 'Yigumane';

  @override
  String get weeklyEdit => 'Hindura igitebo';

  @override
  String get weeklyPause => 'Ba uhagaritse';

  @override
  String get weeklyPauseUntil => 'Hagarika kugeza';

  @override
  String get weeklyPauseHelp => 'Nta kintu kizakugezwaho mbere y\'iyi tariki.';

  @override
  String weeklyPaused(String date) {
    return 'Byahagaritswe kugeza $date';
  }

  @override
  String get weeklyPausedBody =>
      'Inshuro itaha iteganyijwe nyuma y\'iki gihe cyo guhagarika.';

  @override
  String get weeklyResume => 'Komeza ubu';

  @override
  String get weeklyCancel => 'Hagarika igitebo burundu';

  @override
  String get weeklyCancelConfirm =>
      'Guhagarika burundu iki gitebo cya buri cyumweru? Komande zamaze gukorwa ntizihinduka.';

  @override
  String get weeklyCancelReason => 'Impamvu (si ngombwa)';

  @override
  String get weeklyCancelYes => 'Hagarika burundu';

  @override
  String get weeklyCancelled =>
      'Iki gitebo cya buri cyumweru cyahagaritswe burundu.';

  @override
  String get weeklyHistory => 'Inshuro zashize';

  @override
  String get weeklyNoHistory =>
      'Nta kirabaho. Ibyo wagejejweho bizagaragara hano.';

  @override
  String weeklyViewOrder(String number) {
    return 'Reba komande $number';
  }

  @override
  String get weeklyPayNow => 'Ishyura ubu';

  @override
  String weeklyLeftOut(String items) {
    return 'Ibitarashyizwemo (ntibibonetse): $items';
  }

  @override
  String get weeklyReasonCustomer => 'Warayisimbutse.';

  @override
  String get weeklyReasonPaused => 'Yasimbutswe kuko wari wahagaritse.';

  @override
  String get weeklyReasonCancelled => 'Igitebo cyahagaritswe burundu.';

  @override
  String get weeklyReasonZone =>
      'Uwo munsi ntitwagejeje ibicuruzwa mu gace kawe.';

  @override
  String get weeklyReasonNothing => 'Nta gicuruzwa na kimwe cyabonetse.';

  @override
  String get weeklyNotFound => 'Ntitwabonye icyo gitebo cya buri cyumweru.';

  @override
  String get trackTitle => 'Kubikugezaho';

  @override
  String get trackReceived => 'Komande yakiriwe';

  @override
  String get trackPaid => 'Yishyuwe';

  @override
  String get trackPreparing => 'Iri gutegurwa';

  @override
  String get trackReady => 'Yiteguye koherezwa';

  @override
  String get trackOnTheWay => 'Iri mu nzira';

  @override
  String get trackDelivered => 'Yakugezeho';

  @override
  String get trackCodeTitle => 'Kode yo kwakira komande';

  @override
  String get trackCodeBody =>
      'Ha umushoferi iyi kode igihe aguhereza komande yawe. Ntukagire undi uyiha mbere yaho.';

  @override
  String get trackDriver => 'Umushoferi wawe';

  @override
  String get trackDriverFallback => 'Umushoferi wawe';

  @override
  String trackCall(String name) {
    return 'Hamagara $name';
  }

  @override
  String get trackNotStarted => 'Umushoferi wawe arahaguruka vuba.';

  @override
  String trackStopsBefore(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Hasigaye ahantu $count mbere y\'uko akugeraho.',
      one: 'Hasigaye ahantu 1 mbere y\'uko akugeraho.',
    );
    return '$_temp0';
  }

  @override
  String get trackNext => 'Ni wowe utahiwe. Itegure kwakira komande.';

  @override
  String get trackWhereNow => 'Reba aho umushoferi ageze';

  @override
  String trackUpdated(String time) {
    return 'Aho yari ari $time';
  }

  @override
  String trackPaused(String time) {
    return 'Ntituzi aho umushoferi wawe ageze kuva $time. Ashobora kuba ari ahatari rezo.';
  }

  @override
  String get trackFailedTitle => 'Ntitwashoboye kukugezaho komande';

  @override
  String trackFailedBody(String reason) {
    return 'Impamvu: $reason. Tuzaguhamagara dupange indi nshuro yo kuyikugezaho.';
  }

  @override
  String get trackReturned =>
      'Komande yawe yagarutse iwacu. Tuzaguhamagara dupange indi nshuro yo kuyikugezaho.';

  @override
  String get trackRefreshing =>
      'Iyi paji irihindura ubwayo igihe komande yawe iri mu nzira.';

  @override
  String get trackReasonAbsent => 'nta muntu wari uhari';

  @override
  String get trackReasonAddress => 'aderesi ntiyari yo';

  @override
  String get trackReasonRefused => 'komande yanzwe';

  @override
  String get trackReasonUnreachable => 'ntitwashoboye kukubona kuri telefoni';

  @override
  String get trackReasonUnsafe => 'nta mutekano wari uhari wo kuyihageza';

  @override
  String get trackReasonOther => 'umushoferi ntiyashoboye kuyigeza';

  @override
  String trackCallFailed(String phone) {
    return 'Ntibyashobotse gufungura porogaramu yo guhamagara. Hamagara $phone.';
  }

  @override
  String get signInBadPhone =>
      'Andika nimero ya telefoni yo mu Rwanda, urugero 078 812 3456.';

  @override
  String get signInWrongCode => 'Iyo kode si yo. Reba SMS wongere ugerageze.';

  @override
  String get signInCodeExpired =>
      'Iyo kode yarengeje igihe. Ohereza kode nshya.';

  @override
  String get signInTooMany =>
      'Wagerageje inshuro nyinshi. Tegereza iminota mike wongere ugerageze.';

  @override
  String get signInSmsLimit =>
      'Ubu ntidushobora kohereza izindi kode. Ongera ugerageze nyuma.';

  @override
  String get signInUnavailable =>
      'Kwinjira ntibishoboka muri iyi verisiyo ya porogaramu. Yivugurure.';

  @override
  String get signInFailed =>
      'Ntitwashoboye kohereza cyangwa kugenzura kode. Reba niba ufite interineti, wongere ugerageze.';

  @override
  String get accountMenu => 'Konti';

  @override
  String get deleteAccount => 'Siba konti';

  @override
  String get deleteAccountTitle => 'Gusiba konti yawe?';

  @override
  String get deleteAccountBody =>
      'Dusiba izina na nimero ya telefoni byawe, tugahagarika burundu ibitebo byawe bya buri cyumweru, ugasohoka muri konti. Komande zashize ziguma mu nyandiko zacu z\'ibaruramari, ariko ntiziba zigihujwe nawe. Ibi ntibishobora gusubizwaho.';

  @override
  String get keepAccount => 'Gumana konti yanjye';

  @override
  String get accountDeleted => 'Konti yawe yasibwe.';

  @override
  String get back => 'Subira inyuma';

  @override
  String get navTravel => 'Gutembera';

  @override
  String get travelTitle => 'ORELAXER Travel';

  @override
  String get travelEyebrow => 'U Rwanda · Ingendo, amacumbi n\'iby\'ingenzi';

  @override
  String get travelHeadline => 'U Rwanda, mu rugendo ruteguye neza.';

  @override
  String get travelIntro =>
      'Kuva ku gusura inyamaswa no kuruhukira ku kiyaga kugeza ku kumenya umuco n\'amacumbi meza, ORELAXER ibiguhuriza hamwe byose.';

  @override
  String get travelUnavailable => 'Igice cy\'ingendo ntikiboneka ubu';

  @override
  String get planJourney => 'Tegura urugendo rwawe';

  @override
  String get planYourJourney => 'Tegura urugendo rwawe';

  @override
  String get travelChatWhatsApp => 'Tuganire kuri WhatsApp';

  @override
  String get travelReplyNote =>
      'Tugusubiza ubwacu kuri WhatsApp, tukaguha amahitamo n\'ibiciro. Nta kintu gifatwa utaracyemeza.';

  @override
  String get travelWhatsAppMissing =>
      'Umurongo wacu wa WhatsApp uracyashyirwaho. Ongera ugerageze nyuma.';

  @override
  String get travelWhatsAppFailed =>
      'WhatsApp ntiyashoboye gufunguka kuri iyi telefoni.';

  @override
  String get journeyStartsHere => 'Urugendo rwawe mu Rwanda rutangirira hano.';

  @override
  String get discoverEyebrow => 'Menya u Rwanda';

  @override
  String get discoverTitle => 'Igihugu cy\'imisozi igihumbi.';

  @override
  String get experiencesEyebrow => 'Ibyo wakora';

  @override
  String get experiencesTitle => 'Tembera. Wumve. Ryoherwa n\'u Rwanda.';

  @override
  String get experiencesIntro =>
      'Hitamo ibigushimisha. Twita ku mpushya, amasaha, abayobora ba mukerarugendo n\'imodoka, byose bikakorohera.';

  @override
  String get staysEyebrow => 'Amacumbi';

  @override
  String get staysTitle => 'Cumbika neza.';

  @override
  String get staysIntro =>
      'Kuva ku macumbi areba ibirunga kugeza ku yo ku kiyaga n\'inzu zituje zo mu mujyi, tugushakira ahantu horoshya urugendo rwawe rusigaye.';

  @override
  String get staysFind => 'Shaka icumbi';

  @override
  String get transportEyebrow => 'Imodoka n\'ingendo';

  @override
  String get transportTitle => 'Genda utekanye.';

  @override
  String get transportIntro =>
      'Imodoka zizewe kandi zimeze neza kuva ukigera mu Rwanda, mu mihanda y\'imisozi, iyo muri pariki n\'iyo ku kiyaga.';

  @override
  String get transportRequest => 'Saba imodoka';

  @override
  String get inspirationEyebrow => 'Ibitekerezo by\'ingendo';

  @override
  String get inspirationTitle => 'Inkuru zo mu gihugu cy\'imisozi igihumbi.';

  @override
  String get inspirationIntro =>
      'Inama zifatika kandi z\'ukuri zigufasha gutekereza no gutegura igihe uzamara mu Rwanda.';

  @override
  String readingMinutes(int minutes) {
    return 'Gusoma: iminota $minutes';
  }

  @override
  String get travelGallery => 'Amafoto';

  @override
  String travelPhotoBy(String credit) {
    return 'Ifoto: $credit';
  }

  @override
  String travelOptional(String label) {
    return '$label (si ngombwa)';
  }

  @override
  String travelClear(String label) {
    return 'Siba: $label';
  }

  @override
  String get travelChooseDate => 'Hitamo itariki';

  @override
  String travelFewer(String label) {
    return 'Gabanya: $label';
  }

  @override
  String travelMore(String label) {
    return 'Ongera: $label';
  }

  @override
  String get enquireWhatsApp => 'Baza kuri WhatsApp';

  @override
  String get askWhatsApp => 'Baza kuri WhatsApp';

  @override
  String get addToJourney => 'Shyira mu rugendo rwanjye';

  @override
  String get introduction => 'Iriburiro';

  @override
  String get bestTime => 'Igihe cyiza cyo gusura';

  @override
  String get suggestedDuration => 'Igihe wahamara';

  @override
  String get gettingThere => 'Uko wahagera';

  @override
  String get whyVisit => 'Impamvu wahasura';

  @override
  String get mainAttractions => 'Ahantu nyaburanga h\'ingenzi';

  @override
  String get activities => 'Ibikorwa';

  @override
  String get experiencesHere => 'Ibyo wahakorera';

  @override
  String planVisitTo(String place) {
    return 'Tegura gusura $place';
  }

  @override
  String get duration => 'Igihe bimara';

  @override
  String get where => 'Aho biri';

  @override
  String get theExperience => 'Uko biba bimeze';

  @override
  String get whatToExpect => 'Ibyo witega';

  @override
  String get howToPrepare => 'Uko witegura';

  @override
  String get bookingEnquiry => 'Kubaza ibyo gufata umwanya';

  @override
  String get destination => 'Aho ujya';

  @override
  String get allOfRwanda => 'U Rwanda rwose';

  @override
  String get budgetRange => 'Ingengo y\'imari';

  @override
  String get guests => 'Abashyitsi';

  @override
  String guestCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Abashyitsi $count',
      one: 'Umushyitsi 1',
    );
    return '$_temp0';
  }

  @override
  String get noStaysMatch =>
      'Nta macumbi ahuye n\'ibyo wahisemo. Gerageza kwagura amahitamo, cyangwa utubaze: akenshi tubona n\'andi atari muri ibi byiciro.';

  @override
  String suits(String who) {
    return 'Bikwiriye: $who';
  }

  @override
  String get requestThisStay => 'Saba iri cumbi';

  @override
  String get accommodationRequest => 'Gusaba icumbi';

  @override
  String get staysFormTitle => 'Tubwire aho wifuza kuruhukira.';

  @override
  String get staysFormIntro =>
      'Tuzakugezaho amacumbi akubereye, ibiciro byayo by\'ubu n\'ahari imyanya. Nta kintu gifatwa utaremeza ibiciro twaguhaye.';

  @override
  String get typeOfStay => 'Ubwoko bw\'icumbi';

  @override
  String get openToSuggestions => 'Niteguye kumva inama zanyu';

  @override
  String get checkIn => 'Itariki yo kwinjira';

  @override
  String get checkOut => 'Itariki yo gusohoka';

  @override
  String get rooms => 'Ibyumba';

  @override
  String get roomsHint => 'urugero: 2 by\'abantu babiri, 1 cy\'ibitanda bibiri';

  @override
  String get anythingElse => 'Hari ikindi?';

  @override
  String get staysNotesHint =>
      'Aho hareba, korohereza abafite ubumuga, ibyo kurya byihariye, ibirori…';

  @override
  String get sendOnWhatsApp => 'Ohereza kuri WhatsApp';

  @override
  String get ourVehicles => 'Imodoka zacu';

  @override
  String get vehiclesTitle => 'Zisukuye, zimeze neza kandi ziteguye urugendo.';

  @override
  String get transportFormTitle => 'Tubwire iby\'urugendo rwawe.';

  @override
  String get service => 'Serivisi';

  @override
  String get chooseService => 'Hitamo serivisi';

  @override
  String get pickupLocation => 'Aho tugufatira';

  @override
  String get pickupHint => 'Hoteli, aderesi cyangwa ahantu hazwi';

  @override
  String get pickupAirportHint => 'Ikibuga cy\'indege mpuzamahanga cya Kigali';

  @override
  String get transportDestinationHint => 'Hoteli, umujyi cyangwa pariki';

  @override
  String get date => 'Itariki';

  @override
  String get time => 'Isaha';

  @override
  String get timeHint => 'Isaha yo mu Rwanda (CAT, UTC+2)';

  @override
  String get chooseTime => 'Hitamo isaha';

  @override
  String get flightNumber => 'Nimero y\'indege';

  @override
  String get flightHint => 'urugero: WB 101';

  @override
  String get flightHelper => 'Ifasha umushoferi kumenya niba indege yatinze';

  @override
  String get passengers => 'Abagenzi';

  @override
  String get returnTrip => 'Kugenda no kugaruka?';

  @override
  String get yes => 'Yego';

  @override
  String get no => 'Oya';

  @override
  String get luggage => 'Imizigo';

  @override
  String get notes => 'Ibisobanuro';

  @override
  String get transportNotesHint =>
      'Intebe z\'abana, korohereza abafite ubumuga, ahandi ho guhagarara…';

  @override
  String get sendTransportRequest => 'Ohereza ubusabe bw\'imodoka';

  @override
  String get plannerName => 'Umufasha wo gutegura urugendo';

  @override
  String plannerStepOf(int step, int total, String label) {
    return 'Intambwe ya $step kuri $total · $label';
  }

  @override
  String get plannerProgress => 'Aho gutegura bigeze';

  @override
  String get plannerInterests => 'Ibyo ukunda';

  @override
  String get plannerInterestsTitle => 'Ni ibiki bigushishikaje?';

  @override
  String get plannerInterestsHint => 'Hitamo ibyo ushaka byose.';

  @override
  String get plannerDestinations => 'Aho ujya';

  @override
  String get plannerDestinationsTitle => 'Urifuza kujya he?';

  @override
  String get plannerDestinationsHint =>
      'Hitamo ahantu, cyangwa ubitubwire mu magambo yawe.';

  @override
  String get plannerDates => 'Amatariki';

  @override
  String get plannerDatesTitle => 'Uteganya kugenda ryari?';

  @override
  String get plannerDatesHint =>
      'Amatariki agereranyije arahagije; emeza ko ashobora guhinduka niba ari ko bimeze.';

  @override
  String get plannerTravellers => 'Abagenzi';

  @override
  String get plannerTravellersTitle => 'Muzagenda muri abantu bangahe?';

  @override
  String get plannerTravellersHint =>
      'Gusura ingagi byemerewe abafite imyaka 15 kuzamura; tubwire niba hari abato kuri iyo myaka tubiteganye.';

  @override
  String get plannerStyle => 'Uburyo';

  @override
  String get plannerStyleTitle => 'Ukunda urugendo rumeze rute?';

  @override
  String get plannerStyleHint =>
      'Bidufasha kukugira inama ku macumbi n\'umuvuduko bikubereye.';

  @override
  String get plannerArrangements => 'Ibindi byategurwa';

  @override
  String get plannerArrangementsTitle => 'Hari ibindi ukeneye ko dutegura?';

  @override
  String get plannerArrangementsHint =>
      'Si ngombwa: hitamo icyo wifuza ko tugukorera.';

  @override
  String get plannerDetails => 'Ibisobanuro';

  @override
  String get plannerDetailsTitle => 'Hari ikindi twamenya?';

  @override
  String get plannerDetailsHint =>
      'Si ngombwa: ibirori, ibyo kurya byihariye, korohereza abafite ubumuga, umuvuduko, ibyo utifuza gucikwa…';

  @override
  String get plannerContact => 'Aho ubarizwa';

  @override
  String get plannerContactTitle => 'Twakubona dute?';

  @override
  String get plannerContactHint =>
      'Dusubiza kuri WhatsApp. Imeyili si ngombwa.';

  @override
  String get plannerReview => 'Isuzuma';

  @override
  String get plannerReviewTitle => 'Suzuma ubusabe bwawe bw\'urugendo';

  @override
  String get plannerReviewHint =>
      'Reba byose, uhindure icyo ushaka, hanyuma ubutwoherereze kuri WhatsApp.';

  @override
  String get plannerContinue => 'Komeza';

  @override
  String get plannerReviewRequest => 'Suzuma ubusabe';

  @override
  String get plannerSaveReview => 'Bika usuzume';

  @override
  String get plannerSend => 'Ohereza ubusabe bwanjye';

  @override
  String get plannerNotBooking =>
      'Ni ugusaba ubufasha, si ugufata umwanya. Tugusubiza ubwacu tukaguha amahitamo n\'ibiciro.';

  @override
  String get plannerNeedsAttention =>
      'Hari ibigikeneye gukosorwa. Koresha ahanditse Hindura hejuru.';

  @override
  String get plannerNotSure => 'Sindabimenya neza: mungire inama';

  @override
  String get plannerSomewhereElse => 'Ahandi hantu?';

  @override
  String get plannerSomewhereElseHint =>
      'urugero: Congo Nile Trail, Huye, icumbi runaka…';

  @override
  String get plannerNotesHint =>
      'urugero: Turi mu kwezi kwa buki; twifuza icumbi ryo ku kiyaga. Umwe muri twe ntarya inyama. Dukunda kugenda twitonze.';

  @override
  String get arrivalDate => 'Itariki yo kuhagera';

  @override
  String get departureDate => 'Itariki yo gusubirayo';

  @override
  String get datesFlexible => 'Amatariki yanjye ashobora guhinduka';

  @override
  String get adults => 'Abakuru';

  @override
  String get children => 'Abana';

  @override
  String get specialRequirements => 'Ibyihariye ukeneye';

  @override
  String get fullName => 'Amazina yombi';

  @override
  String get countryOfResidence => 'Igihugu utuyemo';

  @override
  String get emailAddress => 'Aderesi ya imeyili';

  @override
  String get whatsappNumber => 'Nimero ya WhatsApp';

  @override
  String get customer => 'Umukiriya';

  @override
  String get travelDates => 'Amatariki y\'urugendo';

  @override
  String get services => 'Serivisi';

  @override
  String get travelStyle => 'Uburyo bw\'urugendo';

  @override
  String get noneSelected => 'Nta cyahiswemo';

  @override
  String get none => 'Nta na kimwe';

  @override
  String nights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Amajoro $count',
      one: 'Ijoro 1',
    );
    return '$_temp0';
  }

  @override
  String get flexible => 'ashobora guhinduka';

  @override
  String get edit => 'Hindura';

  @override
  String editItem(String label) {
    return 'Hindura: $label';
  }

  @override
  String get language => 'Ururimi';

  @override
  String get formPlannerInterests => 'Hitamo nibura ikintu kimwe ukunda.';

  @override
  String get formPlannerDestinations =>
      'Hitamo aho ujya, cyangwa utubwire aho wifuza kujya.';

  @override
  String get formPlannerArrival => 'Shyiramo itariki uzahagereraho.';

  @override
  String get formPlannerArrival2 =>
      'Itariki yo kuhagera ntishobora kuba yararenze.';

  @override
  String get formPlannerDeparture => 'Shyiramo itariki yo gusubirayo.';

  @override
  String get formPlannerDeparture2 =>
      'Itariki yo gusubirayo igomba kuba nyuma y\'iyo kuhagera.';

  @override
  String get formPlannerAdults => 'Hagomba nibura umuntu mukuru umwe.';

  @override
  String get formPlannerChildren =>
      'Andika umubare w\'abana: 0 cyangwa urenga.';

  @override
  String get formPlannerAdults2 =>
      'Ku matsinda arengeje abantu 60, twandikire cyangwa uduhamagare.';

  @override
  String get formPlannerStyle =>
      'Hitamo uburyo bw\'urugendo, cyangwa ureke tukugire inama.';

  @override
  String get formPlannerName => 'Andika amazina yawe yombi.';

  @override
  String get formPlannerCountry => 'Andika igihugu utuyemo.';

  @override
  String get formPlannerEmail =>
      'Iyi aderesi ya imeyili ntisa n\'iyuzuye neza.';

  @override
  String get formPlannerWhatsapp =>
      'Andika nimero ya WhatsApp irimo kode y\'igihugu, urugero +44 7700 900123.';

  @override
  String get formStaysName =>
      'Tubwire izina ryawe kugira ngo tumenye uwo dufasha.';

  @override
  String get formStaysCheckIn =>
      'Itariki yo kwinjira ntishobora kuba yararenze.';

  @override
  String get formStaysCheckOut =>
      'Itariki yo gusohoka igomba kuba nyuma y\'iyo kwinjira.';

  @override
  String get formStaysCheckIn2 =>
      'Shyiramo itariki yo kwinjira, cyangwa usibe iyo gusohoka.';

  @override
  String get formTransportService =>
      'Hitamo ubwoko bw\'imodoka cyangwa serivisi ukeneye.';

  @override
  String get formTransportPickup =>
      'Tuzagufatira he? Hoteli, ikibuga cy\'indege cyangwa aderesi birahagije.';

  @override
  String get formTransportDestination => 'Ujya he?';

  @override
  String get formTransportDate => 'Hitamo itariki.';

  @override
  String get formTransportDate2 => 'Itariki ntishobora kuba yararenze.';

  @override
  String get formTransportTime => 'Hitamo isaha igereranyije.';

  @override
  String get formTransportName => 'Tubwire izina ryawe.';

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
  String get servicesEyebrow => 'Serivisi zacu';

  @override
  String get servicesTitle => 'Umufatanyabikorwa umwe wizewe.';

  @override
  String get servicesIntro =>
      'Ibyo ukeneye byose mu Rwanda, bitegurwa n\'itsinda rimwe ryo mu Rwanda: aho kujya, ibyo gukora, aho gucumbika n\'uko uhagera.';

  @override
  String get seeAll => 'Reba byose';

  @override
  String get stillConnecting =>
      'Turacyahuza. Iyo iduka rimaze igihe ridakoreshwa, bishobora gufata umunota umwe kugira ngo ryongere gukora.';

  @override
  String get inStock => 'Birahari';

  @override
  String get aboutProduct => 'Ibyerekeye iki gicuruzwa';

  @override
  String get deliveredInKigali => 'Tubikugezaho i Kigali';

  @override
  String get deliveredInKigaliHint =>
      'Hitamo agace n\'umunsi wo kubikugezaho usoza komande. Amafaranga yo kubikugezaho ubibona mbere yo kwishyura.';

  @override
  String get payMobileMoney => 'Wishyura na mobile money';

  @override
  String get payMobileMoneyHint =>
      'MTN MoMo cyangwa Airtel Money. Nta karita ikenewe.';

  @override
  String moreFrom(String category) {
    return 'Ibindi muri $category';
  }

  @override
  String get moreProducts => 'Ushobora no gukunda ibi';

  @override
  String searchSeeAll(String query) {
    return 'Reba ibisubizo byose bya “$query”';
  }

  @override
  String get searchUnavailable =>
      'Ibyifuzo ntibiboneka ubu. Kanda ushakishe kugira ngo wongere ugerageze.';

  @override
  String get size => 'Ingano';

  @override
  String get priceFrom => 'Guhera kuri';

  @override
  String get chooseSize => 'Hitamo ingano';

  @override
  String chooseSizeOf(String name) {
    return 'Hitamo ingano ya $name';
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
