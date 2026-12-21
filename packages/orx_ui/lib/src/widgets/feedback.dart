import 'package:flutter/material.dart';

import '../generated/orx_tokens.g.dart';

/// Pulsing placeholder. Excluded from semantics; announce loading on the region instead.
class OrxSkeleton extends StatefulWidget {
  const OrxSkeleton({super.key, this.width, this.height = OrxSpace.s4, this.radius = OrxRadius.sm});

  final double? width;
  final double height;
  final double radius;

  @override
  State<OrxSkeleton> createState() => _OrxSkeletonState();
}

class _OrxSkeletonState extends State<OrxSkeleton> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1200));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Respect the system "reduce motion" setting.
    if (MediaQuery.disableAnimationsOf(context)) {
      _c.stop();
      _c.value = 0.5;
    } else if (!_c.isAnimating) {
      _c.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final base = Theme.of(context).colorScheme.surfaceContainer;
    return ExcludeSemantics(
      child: FadeTransition(
        opacity: Tween<double>(begin: 0.35, end: 0.8).animate(_c),
        child: Container(
          width: widget.width,
          height: widget.height,
          decoration: BoxDecoration(color: base, borderRadius: BorderRadius.circular(widget.radius)),
        ),
      ),
    );
  }
}

/// Empty basket, no orders, no results: says what happened and what to do next.
class OrxEmptyState extends StatelessWidget {
  const OrxEmptyState({super.key, required this.title, this.message, this.icon = Icons.shopping_basket_outlined, this.action});

  final String title;
  final String? message;
  final IconData icon;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s6, vertical: OrxSpace.s12),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          CircleAvatar(
            radius: OrxSpace.s8,
            backgroundColor: theme.colorScheme.surfaceContainer,
            child: Icon(icon, size: 28, color: theme.colorScheme.primary),
          ),
          const SizedBox(height: OrxSpace.s3),
          Text(title, textAlign: TextAlign.center, style: theme.textTheme.titleLarge),
          if (message != null)
            Padding(
              padding: const EdgeInsets.only(top: OrxSpace.s2),
              child: Text(message!, textAlign: TextAlign.center, style: theme.textTheme.bodyLarge?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            ),
          if (action != null) Padding(padding: const EdgeInsets.only(top: OrxSpace.s4), child: action),
        ],
      ),
    );
  }
}
