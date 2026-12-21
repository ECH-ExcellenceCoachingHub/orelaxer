import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orx_ui/orx_ui.dart';

Widget host(Widget child, {bool desktop = false}) =>
    MaterialApp(theme: orxTheme(desktop: desktop), home: Scaffold(body: SingleChildScrollView(child: child)));

void main() {
  group('theme', () {
    test('uses the token colours and the JSON radius values', () {
      final t = orxTheme();
      expect(t.colorScheme.primary, OrxColors.kivuBlue);
      expect(t.scaffoldBackgroundColor, OrxColors.mistWhite);
      expect(OrxRadius.sm, 6);
      expect(OrxRadius.md, 8);
      expect(OrxRadius.lg, 12);
      final card = t.cardTheme.shape! as RoundedRectangleBorder;
      expect(card.borderRadius, BorderRadius.circular(OrxRadius.md));
      final input = t.inputDecorationTheme.enabledBorder! as OutlineInputBorder;
      expect(input.borderRadius, BorderRadius.circular(OrxRadius.sm));
      expect(input.borderSide.color, OrxColors.controlBorder);
    });

    test('type sizes come from the tokens, with larger desktop editorial sizes', () {
      expect(orxTheme().textTheme.bodyLarge!.fontSize, OrxType.body.size);
      expect(orxTheme().textTheme.displayMedium!.fontSize, 36);
      expect(orxTheme(desktop: true).textTheme.displayMedium!.fontSize, 64);
      expect(orxTheme(desktop: true).textTheme.bodyLarge!.fontSize, 16);
    });

    test('price style uses tabular figures', () {
      final typo = orxTheme().extension<OrxTypography>()!;
      expect(typo.price.fontFeatures, contains(const FontFeature.tabularFigures()));
    });

    test('status colour extension lerps and copies', () {
      const a = OrxStatusColors();
      expect(a.copyWith(success: OrxColors.error).success, OrxColors.error);
      expect(a.lerp(a, 0.5).success, OrxColors.success);
      expect(a.tone(OrxTone.recurring).tint, OrxColors.recurringTint);
    });
  });

  group('statuses', () {
    test('wire values round-trip and unknown values throw', () {
      expect(PaymentStatus.fromWire('paid'), PaymentStatus.paid);
      expect(DeliveryStatus.fromWire('out_for_delivery'), DeliveryStatus.outForDelivery);
      expect(() => OrderStatus.fromWire('paid'), throwsArgumentError);
    });

    test('order, payment, delivery and booking are separate vocabularies', () {
      expect(OrderStatus.values.map((s) => s.wire), isNot(contains('paid')));
      expect(PaymentStatus.values.map((s) => s.wire), isNot(contains('delivered')));
      expect(BookingStatus.values.map((s) => s.wire), contains('quoted'));
    });
  });

  test('formatRwf', () {
    expect(formatRwf(12500), 'RWF 12,500');
    expect(formatRwf(1250000), 'RWF 1,250,000');
    expect(formatRwf(0), 'RWF 0');
    expect(formatRwf(-1500), '−RWF 1,500');
  });

  testWidgets('status chip shows a word and an icon, with the field name for screen readers', (tester) async {
    await tester.pumpWidget(host(const OrxStatusChip(status: PaymentStatus.paid, kindLabel: 'Payment')));
    expect(find.text('PAID'), findsOneWidget);
    expect(find.byIcon(Icons.check), findsOneWidget);
    expect(find.bySemanticsLabel('Payment: Paid'), findsOneWidget);
  });

  testWidgets('quantity stepper respects bounds', (tester) async {
    var value = 1;
    await tester.pumpWidget(host(StatefulBuilder(
      builder: (context, setState) => OrxQuantityStepper(value: value, min: 1, max: 2, itemName: 'Avocados', onChanged: (v) => setState(() => value = v)),
    )));
    await tester.tap(find.byTooltip('Decrease quantity of Avocados'));
    await tester.pump();
    expect(value, 1);
    await tester.tap(find.byTooltip('Increase quantity of Avocados'));
    await tester.pump();
    expect(value, 2);
    await tester.tap(find.byTooltip('Increase quantity of Avocados'));
    await tester.pump();
    expect(value, 2);
  });

  testWidgets('loading button blocks repeat presses', (tester) async {
    var presses = 0;
    await tester.pumpWidget(host(OrxButton(label: 'Pay', loading: true, onPressed: () => presses++)));
    await tester.tap(find.text('Pay'), warnIfMissed: false);
    expect(presses, 0);
  });

  testWidgets('product card marks out-of-stock items in words', (tester) async {
    await tester.pumpWidget(host(SizedBox(
      width: 200,
      child: OrxProductCard(name: 'Sorghum flour', price: 3800, available: false, onTap: () {}),
    )));
    expect(find.text('OUT OF STOCK'), findsOneWidget);
    expect(find.text('RWF 3,800'), findsOneWidget);
  });

  testWidgets('places stays never show a price', (tester) async {
    await tester.pumpWidget(host(OrxStayCard.places(name: 'Lakeside listing', area: 'Rubavu', rating: 4.4, onTap: () {})));
    expect(find.textContaining('On request'), findsOneWidget);
    expect(find.textContaining('RWF'), findsNothing);
  });

  testWidgets('date strip only selects available days', (tester) async {
    DateTime? picked;
    final days = [
      OrxStripDay(date: DateTime(2027, 1, 5), available: true),
      OrxStripDay(date: DateTime(2027, 1, 6), available: false, note: 'No delivery in this area'),
    ];
    await tester.pumpWidget(host(OrxDateStrip(
      days: days,
      selected: null,
      onSelected: (d) => picked = d,
      weekdayLabel: (d) => const ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d.weekday - 1],
      monthLabel: (_) => 'Jan',
    )));
    await tester.tap(find.text('6'));
    expect(picked, isNull);
    await tester.tap(find.text('5'));
    expect(picked, DateTime(2027, 1, 5));
  });

  testWidgets('OTP input completes once every digit is entered', (tester) async {
    String? done;
    await tester.pumpWidget(host(OrxOtpInput(label: 'Code', onCompleted: (c) => done = c)));
    await tester.enterText(find.byType(TextField), '12ab3456');
    await tester.pump();
    expect(done, '123456');
  });

  testWidgets('timeline describes state in words', (tester) async {
    await tester.pumpWidget(host(const OrxDeliveryTimeline(steps: [
      OrxTimelineStep(label: 'Packed', state: OrxStepState.done),
      OrxTimelineStep(label: 'On the way', state: OrxStepState.current),
    ])));
    expect(find.bySemanticsLabel('On the way, in progress'), findsOneWidget);
  });
}
