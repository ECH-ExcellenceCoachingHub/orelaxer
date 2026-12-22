import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orx_ui/orx_ui.dart';
import 'package:orelaxer_driver/main.dart';

void main() {
  testWidgets('app starts with the ORELAXER theme', (tester) async {
    await tester.pumpWidget(const OrelaxerDriverApp());
    final app = tester.widget<MaterialApp>(find.byType(MaterialApp));
    expect(app.theme!.colorScheme.primary, OrxColors.kivuBlue);
    expect(find.byType(OrxEmptyState), findsOneWidget);
  });
}
