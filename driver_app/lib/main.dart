import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

void main() => runApp(const OrelaxerDriverApp());

/// ORELAXER delivery driver app.
/// Routes, proof of delivery and live GPS arrive in phase 4; this is the themed shell.
class OrelaxerDriverApp extends StatelessWidget {
  const OrelaxerDriverApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ORELAXER Driver',
      debugShowCheckedModeBanner: false,
      theme: orxTheme(),
      home: const _ShellPlaceholder(),
    );
  }
}

class _ShellPlaceholder extends StatelessWidget {
  const _ShellPlaceholder();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('ORELAXER Driver')),
      body: const Center(
        child: OrxEmptyState(
          title: 'No deliveries yet',
          message: 'Your delivery route will appear here.',
          icon: Icons.local_shipping_outlined,
        ),
      ),
    );
  }
}
