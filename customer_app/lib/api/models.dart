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
  });

  final String id, slug, name, unit, categorySlug;
  final String? description, imageUrl;
  final int priceRwf;
  final bool inStock;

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
      );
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
  const DeliveryZone({required this.id, required this.name, required this.feeRwf});
  final String id, name;
  final int feeRwf;

  factory DeliveryZone.fromJson(Json j) => DeliveryZone(id: j['id'] as String, name: j['name'] as String, feeRwf: j['feeRwf'] as int);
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
  });

  final String id, number, zoneName, address, contactPhone;
  final String? note;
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
        createdAt: DateTime.parse(j['createdAt'] as String),
        lines: [for (final l in j['lines'] as List) OrderLine.fromJson(l as Json)],
        payments: [for (final p in j['payments'] as List) Payment.fromJson(p as Json)],
      );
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
