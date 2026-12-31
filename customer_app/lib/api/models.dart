/// Shapes returned by the ORELAXER API (backend/openapi.json).
/// Money is whole RWF (int). Status fields use the shared enums from orx_ui,
/// so order, payment and delivery status stay three separate values.
library;

import 'package:orx_ui/orx_ui.dart';

typedef Json = Map<String, dynamic>;

class Category {
  const Category({required this.id, required this.slug, required this.name});
  final String id, slug, name;

  factory Category.fromJson(Json j) => Category(id: j['id'] as String, slug: j['slug'] as String, name: j['name'] as String);
}

class Product {
  const Product({
    required this.id,
    required this.slug,
    required this.name,
    required this.unit,
    required this.priceRwf,
    required this.inStock,
    required this.categorySlug,
    this.description,
    this.imageUrl,
    this.sizes = const [],
    this.store,
    this.media = const [],
    this.isNew = false,
  });

  final String id, slug, name, unit, categorySlug;
  final String? description, imageUrl;
  final int priceRwf;
  final bool inStock;

  /// Every size on sale, this one included, cheapest first. Under two: no choice to make.
  final List<ProductSize> sizes;

  bool get hasSizes => sizes.length > 1;

  /// The store selling it; null when the store isn't shown to customers.
  final StoreRef? store;

  /// Extra photos and the video, after [imageUrl]. Only on the product page; empty in lists.
  final List<ProductMedia> media;

  /// Added to the shop in the last few days.
  final bool isNew;

  /// In stock in at least one size.
  bool get anyInStock => hasSizes ? sizes.any((s) => s.inStock) : inStock;

  int get lowestPriceRwf => hasSizes ? sizes.map((s) => s.priceRwf).reduce((a, b) => a < b ? a : b) : priceRwf;

  /// The same product in another of its sizes: that size's id, amount, price and stock.
  Product inSize(ProductSize s) => Product(
    id: s.id,
    slug: s.slug,
    name: name,
    unit: s.unit,
    priceRwf: s.priceRwf,
    inStock: s.inStock,
    categorySlug: categorySlug,
    description: description,
    imageUrl: imageUrl,
    sizes: sizes,
    store: store,
    media: media,
    isNew: isNew,
  );

  factory Product.fromJson(Json j) => Product(
        id: j['id'] as String,
        slug: j['slug'] as String,
        name: j['name'] as String,
        unit: j['unit'] as String,
        priceRwf: j['priceRwf'] as int,
        inStock: j['inStock'] as bool,
        categorySlug: j['categorySlug'] as String,
        description: j['description'] as String?,
        imageUrl: j['imageUrl'] as String?,
        sizes: [for (final s in j['sizes'] as List? ?? const []) ProductSize.fromJson(s as Json)],
        store: j['store'] == null ? null : StoreRef.fromJson(j['store'] as Json),
        media: [for (final m in j['media'] as List? ?? const []) ProductMedia.fromJson(m as Json)],
        isNew: j['isNew'] as bool? ?? false,
      );
}

/// The store selling a product, as products carry it.
class StoreRef {
  const StoreRef({required this.slug, required this.name, this.logoUrl});
  final String slug, name;
  final String? logoUrl;

  factory StoreRef.fromJson(Json j) => StoreRef(slug: j['slug'] as String, name: j['name'] as String, logoUrl: j['logoUrl'] as String?);
}

/// A store that provides the goods: its page in the app.
class Store extends StoreRef {
  const Store({required super.slug, required super.name, super.logoUrl, this.area, this.coverUrl, this.description, this.productCount = 0});
  final String? area, coverUrl, description;
  final int productCount;

  factory Store.fromJson(Json j) => Store(
        slug: j['slug'] as String,
        name: j['name'] as String,
        logoUrl: j['logoUrl'] as String?,
        area: j['area'] as String?,
        coverUrl: j['coverUrl'] as String?,
        description: j['description'] as String?,
        productCount: j['productCount'] as int? ?? 0,
      );
}

/// One extra photo, or the product's video, on its page.
class ProductMedia {
  const ProductMedia({required this.id, required this.isVideo, required this.url, this.durationSec, this.bytes});
  final String id, url;
  final bool isVideo;
  final int? durationSec, bytes;

  factory ProductMedia.fromJson(Json j) => ProductMedia(
        id: j['id'] as String,
        isVideo: j['kind'] == 'video',
        url: j['url'] as String,
        durationSec: j['durationSec'] as int?,
        bytes: j['bytes'] as int?,
      );
}

/// A notification in the app's inbox: a new product, or news about one of the customer's orders.
class InboxItem {
  const InboxItem({required this.id, required this.isOrder, required this.title, required this.body, required this.createdAt, this.imageUrl, this.productSlug, this.orderId});
  final String id, title, body;
  final bool isOrder;
  final String? imageUrl, productSlug, orderId;
  final DateTime createdAt;

  factory InboxItem.fromJson(Json j) => InboxItem(
        id: j['id'] as String,
        isOrder: j['kind'] == 'order',
        title: j['title'] as String,
        body: j['body'] as String,
        imageUrl: j['imageUrl'] as String?,
        productSlug: j['productSlug'] as String?,
        orderId: j['orderId'] as String?,
        createdAt: DateTime.parse(j['createdAt'] as String),
      );
}

/// One size a product comes in, e.g. 3 L. Each size is bought as its own product id.
class ProductSize {
  const ProductSize({required this.id, required this.slug, required this.unit, required this.priceRwf, required this.inStock});
  final String id, slug, unit;
  final int priceRwf;
  final bool inStock;

  factory ProductSize.fromJson(Json j) =>
      ProductSize(id: j['id'] as String, slug: j['slug'] as String, unit: j['unit'] as String, priceRwf: j['priceRwf'] as int, inStock: j['inStock'] as bool);
}

class ProductPage {
  const ProductPage({required this.items, required this.total, required this.page, required this.pageSize});
  final List<Product> items;
  final int total, page, pageSize;

  bool get hasMore => page * pageSize < total;

  factory ProductPage.fromJson(Json j) => ProductPage(
        items: [for (final p in j['items'] as List) Product.fromJson(p as Json)],
        total: j['total'] as int,
        page: j['page'] as int,
        pageSize: j['pageSize'] as int,
      );
}

class DeliveryZone {
  const DeliveryZone({required this.id, required this.name, required this.feeRwf, this.deliveryDays = const []});
  final String id, name;
  final int feeRwf;

  /// ISO weekdays (1 Monday … 7 Sunday) with weekly-basket deliveries, set by admin.
  final List<int> deliveryDays;

  factory DeliveryZone.fromJson(Json j) => DeliveryZone(
        id: j['id'] as String,
        name: j['name'] as String,
        feeRwf: j['feeRwf'] as int,
        deliveryDays: [for (final d in (j['deliveryDays'] as List?) ?? const []) d as int],
      );
}

class BasketLine {
  const BasketLine({
    required this.productId,
    required this.slug,
    required this.name,
    required this.unit,
    required this.unitPriceRwf,
    required this.quantity,
    required this.available,
    this.imageUrl,
  });

  final String productId, slug, name, unit;
  final String? imageUrl;
  final int unitPriceRwf, quantity;
  final bool available;

  BasketLine withQuantity(int q) => BasketLine(
        productId: productId,
        slug: slug,
        name: name,
        unit: unit,
        unitPriceRwf: unitPriceRwf,
        quantity: q,
        available: available,
        imageUrl: imageUrl,
      );

  factory BasketLine.fromJson(Json j) => BasketLine(
        productId: j['productId'] as String,
        slug: j['slug'] as String,
        name: j['name'] as String,
        unit: j['unit'] as String,
        unitPriceRwf: j['unitPriceRwf'] as int,
        quantity: j['quantity'] as int,
        available: j['available'] as bool,
        imageUrl: j['imageUrl'] as String?,
      );
}

class Basket {
  const Basket({required this.lines, required this.subtotalRwf, required this.itemCount, required this.readyForCheckout});
  final List<BasketLine> lines;
  final int subtotalRwf, itemCount;
  final bool readyForCheckout;

  static const empty = Basket(lines: [], subtotalRwf: 0, itemCount: 0, readyForCheckout: false);

  int quantityOf(String productId) {
    for (final l in lines) {
      if (l.productId == productId) return l.quantity;
    }
    return 0;
  }

  factory Basket.fromJson(Json j) => Basket(
        lines: [for (final l in j['lines'] as List) BasketLine.fromJson(l as Json)],
        subtotalRwf: j['subtotalRwf'] as int,
        itemCount: j['itemCount'] as int,
        readyForCheckout: j['readyForCheckout'] as bool,
      );
}

enum PaymentMethod {
  mtnMomo('mtn_momo'),
  airtelMoney('airtel_money');

  const PaymentMethod(this.wire);
  final String wire;

  static PaymentMethod fromWire(String w) => values.firstWhere((m) => m.wire == w);

  /// 078/079 are MTN, 072/073 Airtel. The API checks again.
  static PaymentMethod? guess(String phone) {
    final d = phone.replaceAll(RegExp(r'\D'), '').replaceFirst(RegExp(r'^250'), '').replaceFirst(RegExp(r'^0'), '');
    if (RegExp(r'^7[89]').hasMatch(d)) return mtnMomo;
    if (RegExp(r'^7[23]').hasMatch(d)) return airtelMoney;
    return null;
  }
}

class Payment {
  const Payment({
    required this.id,
    required this.method,
    required this.amountRwf,
    required this.status,
    required this.payerPhone,
    required this.createdAt,
    this.failureReason,
    this.paidAt,
  });

  final String id;
  final PaymentMethod method;
  final int amountRwf;
  final PaymentStatus status;

  /// Masked by the API.
  final String payerPhone;
  final String? failureReason;
  final DateTime createdAt;
  final DateTime? paidAt;

  factory Payment.fromJson(Json j) => Payment(
        id: j['id'] as String,
        method: PaymentMethod.fromWire(j['method'] as String),
        amountRwf: j['amountRwf'] as int,
        status: PaymentStatus.fromWire(j['status'] as String),
        payerPhone: j['payerPhone'] as String,
        failureReason: j['failureReason'] as String?,
        createdAt: DateTime.parse(j['createdAt'] as String),
        paidAt: j['paidAt'] == null ? null : DateTime.parse(j['paidAt'] as String),
      );
}

class OrderLine {
  const OrderLine({required this.productId, required this.productName, required this.unit, required this.unitPriceRwf, required this.quantity, required this.lineTotalRwf});
  final String productId, productName, unit;
  final int unitPriceRwf, quantity, lineTotalRwf;

  factory OrderLine.fromJson(Json j) => OrderLine(
        productId: j['productId'] as String,
        productName: j['productName'] as String,
        unit: j['unit'] as String,
        unitPriceRwf: j['unitPriceRwf'] as int,
        quantity: j['quantity'] as int,
        lineTotalRwf: j['lineTotalRwf'] as int,
      );
}

class Order {
  const Order({
    required this.id,
    required this.number,
    required this.status,
    required this.paymentStatus,
    required this.deliveryStatus,
    required this.subtotalRwf,
    required this.deliveryFeeRwf,
    required this.totalRwf,
    required this.zoneName,
    required this.address,
    required this.contactPhone,
    required this.createdAt,
    required this.lines,
    required this.payments,
    this.note,
    this.deliveryDate,
  });

  final String id, number, zoneName, address, contactPhone;
  final String? note;

  /// Kigali date ("2026-12-25") for orders from a weekly basket.
  final String? deliveryDate;
  final OrderStatus status;
  final PaymentStatus paymentStatus;
  final DeliveryStatus deliveryStatus;
  final int subtotalRwf, deliveryFeeRwf, totalRwf;
  final DateTime createdAt;
  final List<OrderLine> lines;

  /// Newest first.
  final List<Payment> payments;

  static const openPaymentStates = {PaymentStatus.unpaid, PaymentStatus.failed, PaymentStatus.expired};

  bool get cancelled => status == OrderStatus.cancelled;
  bool get canPay => !cancelled && (paymentStatus == PaymentStatus.pending || openPaymentStates.contains(paymentStatus));
  bool get canCancel => status == OrderStatus.placed && openPaymentStates.contains(paymentStatus);
  int get itemCount => lines.fold(0, (n, l) => n + l.quantity);

  factory Order.fromJson(Json j) => Order(
        id: j['id'] as String,
        number: j['number'] as String,
        status: OrderStatus.fromWire(j['status'] as String),
        paymentStatus: PaymentStatus.fromWire(j['paymentStatus'] as String),
        deliveryStatus: DeliveryStatus.fromWire(j['deliveryStatus'] as String),
        subtotalRwf: j['subtotalRwf'] as int,
        deliveryFeeRwf: j['deliveryFeeRwf'] as int,
        totalRwf: j['totalRwf'] as int,
        zoneName: j['zoneName'] as String,
        address: j['address'] as String,
        contactPhone: j['contactPhone'] as String,
        note: j['note'] as String?,
        deliveryDate: j['deliveryDate'] as String?,
        createdAt: DateTime.parse(j['createdAt'] as String),
        lines: [for (final l in j['lines'] as List) OrderLine.fromJson(l as Json)],
        payments: [for (final p in j['payments'] as List) Payment.fromJson(p as Json)],
      );
}

/// Public settings set by admin (GET /v1/settings).
class PublicSettings {
  const PublicSettings({required this.weeklyBasketsEnabled, required this.recurringCutoffHours, this.supportPhone, this.supportWhatsapp, this.supportEmail});
  final bool weeklyBasketsEnabled;

  /// The edit deadline is this many hours before the delivery day starts.
  final int recurringCutoffHours;
  final String? supportPhone, supportWhatsapp, supportEmail;

  factory PublicSettings.fromJson(Json j) => PublicSettings(
        weeklyBasketsEnabled: j['weeklyBasketsEnabled'] as bool,
        recurringCutoffHours: j['recurringCutoffHours'] as int,
        supportPhone: j['supportPhone'] as String?,
        supportWhatsapp: j['supportWhatsapp'] as String?,
        supportEmail: j['supportEmail'] as String?,
      );
}

enum Frequency {
  weekly('weekly', 1),
  fortnightly('fortnightly', 2),
  fourWeekly('four_weekly', 4);

  const Frequency(this.wire, this.weeks);
  final String wire;
  final int weeks;

  static Frequency fromWire(String w) => values.firstWhere((f) => f.wire == w);
}

/// One item of a weekly basket or of one delivery, at today's price.
class RecurringLine {
  const RecurringLine({
    required this.productId,
    required this.slug,
    required this.name,
    required this.unit,
    required this.priceRwf,
    required this.available,
    required this.quantity,
    required this.lineTotalRwf,
    this.imageUrl,
  });

  final String productId, slug, name, unit;
  final String? imageUrl;
  final int priceRwf, quantity, lineTotalRwf;
  final bool available;

  factory RecurringLine.fromJson(Json j) => RecurringLine(
        productId: j['productId'] as String,
        slug: j['slug'] as String,
        name: j['name'] as String,
        unit: j['unit'] as String,
        priceRwf: j['priceRwf'] as int,
        available: j['available'] as bool,
        quantity: j['quantity'] as int,
        lineTotalRwf: j['lineTotalRwf'] as int,
        imageUrl: j['imageUrl'] as String?,
      );
}

class RecurringOrderSummary {
  const RecurringOrderSummary({required this.id, required this.number, required this.status, required this.paymentStatus, required this.deliveryStatus, required this.totalRwf});
  final String id, number;
  final OrderStatus status;
  final PaymentStatus paymentStatus;
  final DeliveryStatus deliveryStatus;
  final int totalRwf;

  bool get canPay => status != OrderStatus.cancelled && (paymentStatus == PaymentStatus.pending || Order.openPaymentStates.contains(paymentStatus));

  factory RecurringOrderSummary.fromJson(Json j) => RecurringOrderSummary(
        id: j['id'] as String,
        number: j['number'] as String,
        status: OrderStatus.fromWire(j['status'] as String),
        paymentStatus: PaymentStatus.fromWire(j['paymentStatus'] as String),
        deliveryStatus: DeliveryStatus.fromWire(j['deliveryStatus'] as String),
        totalRwf: j['totalRwf'] as int,
      );
}

class RecurringDelivery {
  const RecurringDelivery({
    required this.id,
    required this.deliveryDate,
    required this.cutoffAt,
    required this.editable,
    required this.status,
    required this.customised,
    required this.leftOut,
    required this.items,
    required this.subtotalRwf,
    required this.deliveryFeeRwf,
    required this.totalRwf,
    this.reason,
    this.order,
  });

  final String id;

  /// Kigali date, "2026-12-25".
  final String deliveryDate;
  final DateTime cutoffAt;

  /// Upcoming and before its deadline.
  final bool editable;
  final RecurringDeliveryStatus status;

  /// Items changed for this delivery only.
  final bool customised;

  /// customer, paused, cancelled, zone_unavailable or nothing_available.
  final String? reason;
  final List<String> leftOut;
  final List<RecurringLine> items;

  /// Estimate: available items at today's prices, plus the zone fee.
  final int subtotalRwf, deliveryFeeRwf, totalRwf;
  final RecurringOrderSummary? order;

  factory RecurringDelivery.fromJson(Json j) {
    final estimate = j['estimate'] as Json;
    return RecurringDelivery(
      id: j['id'] as String,
      deliveryDate: j['deliveryDate'] as String,
      cutoffAt: DateTime.parse(j['cutoffAt'] as String),
      editable: j['editable'] as bool,
      status: RecurringDeliveryStatus.fromWire(j['status'] as String),
      customised: j['customised'] as bool,
      reason: j['reason'] as String?,
      leftOut: [for (final s in j['leftOut'] as List) s as String],
      items: [for (final l in j['items'] as List) RecurringLine.fromJson(l as Json)],
      subtotalRwf: estimate['subtotalRwf'] as int,
      deliveryFeeRwf: estimate['deliveryFeeRwf'] as int,
      totalRwf: estimate['totalRwf'] as int,
      order: j['order'] == null ? null : RecurringOrderSummary.fromJson(j['order'] as Json),
    );
  }
}

/// A weekly basket: the items every delivery contains, the schedule, the next
/// delivery and the most recent past ones. Each delivery is paid on its own.
class RecurringBasket {
  const RecurringBasket({
    required this.id,
    required this.name,
    required this.frequency,
    required this.deliveryDay,
    required this.zone,
    required this.address,
    required this.contactPhone,
    required this.status,
    required this.items,
    required this.past,
    this.note,
    this.pausedUntil,
    this.next,
  });

  final String id, name, address, contactPhone;
  final String? note;
  final Frequency frequency;

  /// ISO weekday, 1 Monday … 7 Sunday.
  final int deliveryDay;
  final DeliveryZone zone;
  final RecurringStatus status;

  /// "2027-01-15" while paused.
  final String? pausedUntil;
  final List<RecurringLine> items;
  final RecurringDelivery? next;

  /// Newest first.
  final List<RecurringDelivery> past;

  factory RecurringBasket.fromJson(Json j) => RecurringBasket(
        id: j['id'] as String,
        name: j['name'] as String,
        frequency: Frequency.fromWire(j['frequency'] as String),
        deliveryDay: j['deliveryDay'] as int,
        zone: DeliveryZone.fromJson(j['zone'] as Json),
        address: j['address'] as String,
        contactPhone: j['contactPhone'] as String,
        note: j['note'] as String?,
        status: RecurringStatus.fromWire(j['status'] as String),
        pausedUntil: j['pausedUntil'] as String?,
        items: [for (final l in j['items'] as List) RecurringLine.fromJson(l as Json)],
        next: j['next'] == null ? null : RecurringDelivery.fromJson(j['next'] as Json),
        past: [for (final d in j['past'] as List) RecurringDelivery.fromJson(d as Json)],
      );
}

/// The fields of a weekly basket the customer chooses.
class RecurringBasketInput {
  const RecurringBasketInput({
    required this.name,
    required this.frequency,
    required this.deliveryDay,
    required this.zoneId,
    required this.address,
    required this.items,
    this.contactPhone,
    this.note,
  });

  final String name, zoneId, address;
  final String? contactPhone, note;
  final Frequency frequency;
  final int deliveryDay;

  /// productId → quantity.
  final Map<String, int> items;

  Json toJson() => {
        'name': name,
        'frequency': frequency.wire,
        'deliveryDay': deliveryDay,
        'zoneId': zoneId,
        'address': address,
        if (contactPhone != null && contactPhone!.isNotEmpty) 'contactPhone': contactPhone,
        'note': note ?? '',
        'items': itemsJson(items),
      };

  static List<Json> itemsJson(Map<String, int> items) => [
        for (final e in items.entries) {'productId': e.key, 'quantity': e.value},
      ];
}

class User {
  const User({required this.id, required this.phone, this.name});
  final String id, phone;
  final String? name;

  factory User.fromJson(Json j) => User(id: j['id'] as String, phone: j['phone'] as String, name: j['name'] as String?);
}

/// +250788123456 → 0788 123 456, the way people write it.
String localPhone(String e164) {
  final d = e164.replaceFirst(RegExp(r'^\+250'), '0');
  return d.length == 10 ? '${d.substring(0, 4)} ${d.substring(4, 7)} ${d.substring(7)}' : e164;
}

/* ── Delivery tracking (phase 4) ─────────────────────────────────────────── */

DateTime? _optionalTime(Object? v) => v == null ? null : DateTime.parse(v as String);

/// One step of the delivery timeline: received, paid, preparing, ready, out_for_delivery, delivered.
class TimelineStep {
  const TimelineStep({required this.key, required this.done, this.at});
  final String key;
  final bool done;
  final DateTime? at;

  factory TimelineStep.fromJson(Json j) => TimelineStep(key: j['key'] as String, done: j['done'] as bool, at: _optionalTime(j['at']));
}

/// The driver, shown only while the order is on the way.
class TrackingDriver {
  const TrackingDriver({required this.phone, this.name});
  final String? name;
  final String phone;

  factory TrackingDriver.fromJson(Json j) => TrackingDriver(name: j['name'] as String?, phone: j['phone'] as String);
}

class GpsPoint {
  const GpsPoint({required this.lat, required this.lng, required this.recordedAt});
  final double lat, lng;
  final DateTime recordedAt;

  factory GpsPoint.fromJson(Json j) =>
      GpsPoint(lat: (j['lat'] as num).toDouble(), lng: (j['lng'] as num).toDouble(), recordedAt: DateTime.parse(j['recordedAt'] as String));
}

enum TripState {
  notStarted('not_started'),
  onTheWay('on_the_way'),
  next('next'),
  paused('paused');

  const TripState(this.wire);
  final String wire;
  static TripState fromWire(String w) => values.firstWhere((s) => s.wire == w, orElse: () => onTheWay);
}

/// Where the trip carrying the order is. The driver's position is given only
/// when this order is the next stop, so other customers' addresses stay private.
class TripView {
  const TripView({required this.state, required this.stopsBefore, this.position, this.lastSeenAt});
  final TripState state;
  final int stopsBefore;
  final GpsPoint? position;
  final DateTime? lastSeenAt;

  factory TripView.fromJson(Json j) => TripView(
        state: TripState.fromWire(j['state'] as String),
        stopsBefore: j['stopsBefore'] as int,
        position: j['position'] == null ? null : GpsPoint.fromJson(j['position'] as Json),
        lastSeenAt: _optionalTime(j['lastSeenAt']),
      );
}

/// DL-010 to DL-018: a paid order's delivery as the customer sees it.
class Tracking {
  const Tracking({
    required this.orderId,
    required this.deliveryStatus,
    required this.timeline,
    this.deliveryCode,
    this.driver,
    this.trip,
    this.failReason,
  });

  final String orderId;
  final DeliveryStatus deliveryStatus;
  final List<TimelineStep> timeline;

  /// Given to the driver at the door; shown while a driver has the order.
  final String? deliveryCode;
  final TrackingDriver? driver;
  final TripView? trip;
  final String? failReason;

  /// Still moving: worth checking again for news.
  bool get live => const [DeliveryStatus.scheduled, DeliveryStatus.assigned, DeliveryStatus.outForDelivery].contains(deliveryStatus);

  factory Tracking.fromJson(Json j) => Tracking(
        orderId: j['orderId'] as String,
        deliveryStatus: DeliveryStatus.fromWire(j['deliveryStatus'] as String),
        timeline: [for (final s in j['timeline'] as List) TimelineStep.fromJson(s as Json)],
        deliveryCode: j['deliveryCode'] as String?,
        driver: j['driver'] == null ? null : TrackingDriver.fromJson(j['driver'] as Json),
        trip: j['trip'] == null ? null : TripView.fromJson(j['trip'] as Json),
        failReason: j['failReason'] as String?,
      );
}
