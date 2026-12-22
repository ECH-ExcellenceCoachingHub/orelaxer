import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

void main() => runApp(const OrelaxerCustomerApp());

/// ORELAXER Mall & Travel customer app.
/// Screens arrive in phase 2c (sign-up, Mall, basket, checkout); this is the themed shell.
class OrelaxerCustomerApp extends StatelessWidget {
  const OrelaxerCustomerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ORELAXER',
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
      appBar: AppBar(title: const Text('ORELAXER')),
      body: const Center(
        child: OrxEmptyState(
          title: 'Mall and Travel',
          message: 'The customer app screens are being built.',
          icon: Icons.storefront_outlined,
        ),
      ),
    );
  }
}
