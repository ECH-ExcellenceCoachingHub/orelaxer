import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../common.dart';
import '../l10n/app_localizations.dart';
import 'run_screen.dart';

/// DLV-001: the trip on the road now and those planned for the coming days.
class TripsScreen extends StatefulWidget {
  const TripsScreen({super.key});

  @override
  State<TripsScreen> createState() => _TripsScreenState();
}

class _TripsScreenState extends State<TripsScreen> {
  Future<List<Run>>? _runs;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _runs ??= AppScope.of(context).api.runs();
  }

  Future<void> _reload() async {
    final next = AppScope.of(context).api.runs();
    setState(() {
      _runs = next;
    });
    await next.catchError((_) => <Run>[]);
  }

  Future<void> _open(Run run) async {
    await Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => RunScreen(runId: run.id)));
    if (mounted) await _reload();
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scope = AppScope.of(context);
    return Scaffold(
      appBar: AppBar(
        title: Text(l.tripsTitle),
        actions: [IconButton(tooltip: l.signOut, icon: const Icon(Icons.logout), onPressed: scope.api.signOut)],
      ),
      body: Loader<List<Run>>(
        future: _runs,
        onRetry: _reload,
        builder: (context, runs) => RefreshIndicator(
          onRefresh: _reload,
          child: runs.isEmpty
              ? ListView(children: [OrxEmptyState(icon: Icons.local_shipping_outlined, title: l.tripsEmpty, message: l.tripsEmptyHint)])
              : ListView.separated(
                  padding: const EdgeInsets.all(OrxSpace.s4),
                  itemCount: runs.length,
                  separatorBuilder: (_, _) => const SizedBox(height: OrxSpace.s3),
                  itemBuilder: (context, i) => _RunCard(run: runs[i], onTap: () => _open(runs[i])),
                ),
        ),
      ),
    );
  }
}

class _RunCard extends StatelessWidget {
  const _RunCard({required this.run, required this.onTap});
  final Run run;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final first = run.stops.firstOrNull?.order.zoneName;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(OrxSpace.s4),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(dayLabel(context, run.date), style: theme.textTheme.titleMedium),
                    const SizedBox(height: OrxSpace.s1),
                    Text(
                      [l.stopCount(run.stops.length), if (run.status != TripStatus.planned) l.stopsDone(run.done, run.stops.length), ?first].join(' · '),
                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                    ),
                    const SizedBox(height: OrxSpace.s2),
                    OrxStatusChip(status: run.status),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
    );
  }
}
