import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import 'api/models.dart';
import 'api/session.dart';
import 'app_scope.dart';
import 'l10n/app_localizations.dart';
import 'sign_in_screen.dart';
import 'trips/trips_screen.dart';

/// Signed out → sign-in; signed in as a driver → trips; anyone else is turned away.
class DriverHome extends StatelessWidget {
  const DriverHome({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return ListenableBuilder(
      listenable: scope.session,
      builder: (context, _) {
        final session = scope.session;
        return switch (session.state) {
          SessionState.restoring => const Scaffold(body: Center(child: CircularProgressIndicator())),
          SessionState.signedOut => const SignInScreen(),
          SessionState.signedIn when session.user?.isDriver ?? false => const TripsScreen(),
          SessionState.signedIn => const _NotDriver(),
        };
      },
    );
  }
}

class _NotDriver extends StatelessWidget {
  const _NotDriver();

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scope = AppScope.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(l.appTitle)),
      body: OrxEmptyState(
        icon: Icons.no_accounts_outlined,
        title: l.notDriverTitle,
        message: l.notDriverBody(localPhone(scope.session.user?.phone ?? '')),
        action: OrxButton(label: l.signOut, variant: OrxButtonVariant.secondary, onPressed: scope.api.signOut),
      ),
    );
  }
}
