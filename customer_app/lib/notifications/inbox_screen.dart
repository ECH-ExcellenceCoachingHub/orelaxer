import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../mall/common.dart';
import '../mall/order_screen.dart';
import '../mall/product_screen.dart';
import 'push_service.dart';

/// The bell in the Shop's app bar, with the number of unread notifications.
class NotificationsButton extends StatelessWidget {
  const NotificationsButton({super.key});

  @override
  Widget build(BuildContext context) {
    final notifications = AppScope.of(context).notifications;
    final l = L.of(context);
    return ListenableBuilder(
      listenable: notifications,
      builder: (context, _) {
        final unread = notifications.unread;
        return IconButton(
          tooltip: unread > 0 ? l.notificationsUnread(unread) : l.notificationsTitle,
          icon: Badge(
            isLabelVisible: unread > 0,
            label: Text(unread > 9 ? '9+' : '$unread'),
            child: Icon(unread > 0 ? Icons.notifications : Icons.notifications_outlined),
          ),
          onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const InboxScreen())),
        );
      },
    );
  }
}

/// New products and order updates, newest first. Opening it marks everything as seen.
class InboxScreen extends StatefulWidget {
  const InboxScreen({super.key});

  @override
  State<InboxScreen> createState() => _InboxScreenState();
}

class _InboxScreenState extends State<InboxScreen> {
  bool _loading = true;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loading) _load();
  }

  Future<void> _load() async {
    final n = AppScope.of(context).notifications;
    await n.refreshInbox();
    await n.markSeen();
    if (mounted) setState(() => _loading = false);
  }

  void _open(InboxItem item) {
    final nav = Navigator.of(context);
    if (item.productSlug != null) {
      nav.push(MaterialPageRoute<void>(builder: (_) => ProductScreen(slug: item.productSlug!)));
    } else if (item.orderId != null) {
      nav.push(MaterialPageRoute<void>(builder: (_) => OrderScreen(orderId: item.orderId!)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scope = AppScope.of(context);
    return Scaffold(
      appBar: AppBar(
        title: Text(l.notificationsTitle),
        actions: [
          IconButton(
            tooltip: l.notificationSettings,
            icon: const Icon(Icons.settings_outlined),
            onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const NotificationSettingsScreen())),
          ),
        ],
      ),
      body: ListenableBuilder(
        listenable: scope.notifications,
        builder: (context, _) {
          final items = scope.notifications.inbox;
          if (items == null) {
            return _loading ? const LoadingView() : ErrorView(error: Exception(), onRetry: () => setState(() => _loading = true));
          }
          return RefreshIndicator(
            onRefresh: scope.notifications.refreshInbox,
            child: ListView(
              children: [
                const _PermissionBanner(),
                if (items.isEmpty)
                  OrxEmptyState(
                    icon: Icons.notifications_none,
                    title: l.inboxEmpty,
                    message: scope.session.signedIn ? l.inboxEmptyHint : '${l.inboxEmptyHint} ${l.inboxSignInHint}',
                  )
                else
                  for (final item in items) ...[_InboxTile(item: item, onTap: () => _open(item)), const Divider(height: 1)],
              ],
            ),
          );
        },
      ),
    );
  }
}

class _InboxTile extends StatelessWidget {
  const _InboxTile({required this.item, required this.onTap});
  final InboxItem item;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final image = productImage(item.imageUrl);
    final opens = item.productSlug != null || item.orderId != null;
    return InkWell(
      onTap: opens ? onTap : null,
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s4),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(OrxRadius.md),
              child: SizedBox.square(
                dimension: 56,
                child: image != null
                    ? Image(image: image, fit: BoxFit.cover, excludeFromSemantics: true, errorBuilder: (_, _, _) => const NoPhoto())
                    : ColoredBox(
                        color: OrxColors.warmSand,
                        child: Icon(item.isOrder ? Icons.local_shipping_outlined : Icons.storefront_outlined, color: OrxColors.kivuBlue),
                      ),
              ),
            ),
            const SizedBox(width: OrxSpace.s3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(item.title, style: theme.textTheme.titleSmall),
                  const SizedBox(height: OrxSpace.s1),
                  Text(item.body, style: theme.textTheme.bodyMedium),
                  const SizedBox(height: OrxSpace.s1),
                  Text(formatDateTime(item.createdAt), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ],
              ),
            ),
            if (opens) Icon(Icons.chevron_right, color: theme.colorScheme.onSurfaceVariant),
          ],
        ),
      ),
    );
  }
}

/// Says when notifications are off, with the way to turn them on.
class _PermissionBanner extends StatelessWidget {
  const _PermissionBanner();

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final n = AppScope.of(context).notifications;
    return switch (n.permission) {
      PushPermission.granted || PushPermission.unavailable => const SizedBox.shrink(),
      PushPermission.denied => Padding(
        padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s4, OrxSpace.s4, 0),
        child: OrxBanner(tone: OrxBannerTone.info, message: l.notificationsBlocked),
      ),
      PushPermission.notAsked => Padding(
        padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s4, OrxSpace.s4, 0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            OrxBanner(tone: OrxBannerTone.info, title: l.notificationsOff, message: l.notificationsOffHint),
            const SizedBox(height: OrxSpace.s2),
            OrxButton(label: l.turnOnNotifications, icon: Icons.notifications_active_outlined, variant: OrxButtonVariant.secondary, onPressed: n.enable),
          ],
        ),
      ),
    };
  }
}

/// New products on or off, order updates on or off.
class NotificationSettingsScreen extends StatelessWidget {
  const NotificationSettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final n = AppScope.of(context).notifications;
    return Scaffold(
      appBar: AppBar(title: Text(l.notificationSettings)),
      body: ListenableBuilder(
        listenable: n,
        builder: (context, _) {
          final usable = n.permission == PushPermission.granted;
          return ListView(
            children: [
              if (n.permission == PushPermission.unavailable)
                Padding(padding: const EdgeInsets.all(OrxSpace.s4), child: OrxBanner(tone: OrxBannerTone.info, message: l.notificationsUnavailable))
              else
                const _PermissionBanner(),
              SwitchListTile(
                value: n.prefs.newProducts,
                onChanged: usable ? n.setNewProducts : null,
                title: Text(l.settingNewProducts),
                subtitle: Text(l.settingNewProductsHint),
              ),
              SwitchListTile(
                value: n.prefs.orderUpdates,
                onChanged: usable ? n.setOrderUpdates : null,
                title: Text(l.settingOrderUpdates),
                subtitle: Text(l.settingOrderUpdatesHint),
              ),
            ],
          );
        },
      ),
    );
  }
}

/// Once, after the first order: offer order updates, then let the phone ask.
/// Asking here, with the reason in view, is why most people say yes.
Future<void> offerNotifications(BuildContext context) async {
  final n = AppScope.of(context).notifications;
  if (!n.shouldAsk) return;
  final l = L.of(context);
  final yes = await showModalBottomSheet<bool>(
    context: context,
    showDragHandle: true,
    builder: (context) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(OrxSpace.s4, 0, OrxSpace.s4, OrxSpace.s4),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Icon(Icons.notifications_active_outlined, size: 40, color: OrxColors.kivuBlue),
            const SizedBox(height: OrxSpace.s3),
            Text(l.askNotificationsTitle, style: Theme.of(context).textTheme.titleLarge, textAlign: TextAlign.center),
            const SizedBox(height: OrxSpace.s2),
            Text(l.askNotificationsBody, style: Theme.of(context).textTheme.bodyMedium, textAlign: TextAlign.center),
            const SizedBox(height: OrxSpace.s4),
            OrxButton(label: l.askNotificationsAllow, expand: true, onPressed: () => Navigator.of(context).pop(true)),
            const SizedBox(height: OrxSpace.s2),
            OrxButton(label: l.askNotificationsLater, variant: OrxButtonVariant.tertiary, expand: true, onPressed: () => Navigator.of(context).pop(false)),
          ],
        ),
      ),
    ),
  );
  if (yes == true) {
    await n.enable();
  } else {
    await n.declineAsk();
  }
}
