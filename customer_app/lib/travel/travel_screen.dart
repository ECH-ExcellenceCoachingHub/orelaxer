import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../language.dart';
import 'detail_screens.dart';
import 'messages.dart';
import 'planner_screen.dart';
import 'stays_screen.dart';
import 'transport_screen.dart';
import 'travel_models.dart';
import 'widgets.dart';
import '../mall/common.dart' show LoadingView;

/// The Travel tab: the website's travel side in the app. Everything is a
/// request to the travel team on WhatsApp, never a booking or a payment.
class TravelScreen extends StatefulWidget {
  const TravelScreen({super.key});

  @override
  State<TravelScreen> createState() => _TravelScreenState();
}

class _TravelScreenState extends State<TravelScreen> {
  Future<TravelContent>? _content;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _content ??= AppScope.of(context).travel.load();
  }

  void _retry() => setState(() => _content = AppScope.of(context).travel.load(refresh: true));

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(l.travelTitle), actions: const [LanguageButton()]),
      body: FutureBuilder<TravelContent>(
        future: _content,
        builder: (context, snap) {
          if (snap.hasError) {
            return ListView(
              children: [
                OrxEmptyState(
                  icon: Icons.cloud_off_outlined,
                  title: l.travelUnavailable,
                  message: l.unavailableHint,
                  action: OrxButton(label: l.retry, onPressed: _retry),
                ),
              ],
            );
          }
          if (snap.connectionState != ConnectionState.done) return const LoadingView();
          return RefreshIndicator(
            onRefresh: () async {
              _retry();
              await _content;
            },
            child: _TravelHome(content: snap.data!),
          );
        },
      ),
    );
  }
}

void _push(BuildContext context, Widget screen) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => screen));

/// Opens what the website's service page shows.
void _openService(BuildContext context, TravelContent c, TravelService s) {
  switch (s.href) {
    case '/discover':
      _push(context, DestinationListScreen(content: c));
    case '/experiences':
      _push(context, ExperienceListScreen(content: c));
    case '/accommodation':
      _push(context, StaysScreen(content: c));
    case '/transport':
      _push(context, TransportScreen(content: c));
    case '/plan':
      _push(context, PlannerScreen(content: c));
    default:
      // Visitor support and anything new: talk to the team.
      openWhatsApp(context, c, generalMessage());
  }
}

class _TravelHome extends StatelessWidget {
  const _TravelHome({required this.content});
  final TravelContent content;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final c = content;
    return ListView(
      padding: const EdgeInsets.only(bottom: OrxSpace.s8),
      children: [
        // Opening, as on the home page.
        if (c.destinations.isNotEmpty) TravelPhoto(image: c.destinations.first.hero, aspectRatio: 16 / 9),
        Padding(
          padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s6, OrxSpace.s4, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(l.travelEyebrow.toUpperCase(), style: OrxTypography.of(context).eyebrow),
              const SizedBox(height: OrxSpace.s1),
              Text(l.travelHeadline, style: text.headlineMedium),
              const SizedBox(height: OrxSpace.s2),
              Text(l.travelIntro, style: text.bodyLarge),
              const SizedBox(height: OrxSpace.s4),
              OrxButton(
                label: l.planJourney,
                icon: Icons.map_outlined,
                expand: true,
                onPressed: () => _push(context, PlannerScreen(content: c)),
              ),
              const SizedBox(height: OrxSpace.s2),
              OrxButton(
                label: l.travelChatWhatsApp,
                icon: Icons.chat_outlined,
                variant: OrxButtonVariant.secondary,
                expand: true,
                onPressed: () => openWhatsApp(context, c, generalMessage()),
              ),
            ],
          ),
        ),

        if (c.services.isNotEmpty) ...[
          SectionHeading(eyebrow: l.servicesEyebrow, title: l.servicesTitle, intro: l.servicesIntro),
          TileRow(
            children: [for (final s in c.services) TravelTile(image: s.image, title: s.name, summary: s.summary, onTap: () => _openService(context, c, s))],
          ),
        ],

        if (c.destinations.isNotEmpty) ...[
          SectionHeading(
            eyebrow: l.discoverEyebrow,
            title: l.discoverTitle,
            action: TextButton(
              onPressed: () => _push(context, DestinationListScreen(content: c)),
              child: Text(l.seeAll),
            ),
          ),
          TileRow(
            children: [
              for (final d in c.destinations)
                TravelTile(
                  image: d.hero,
                  eyebrow: d.region,
                  title: d.name,
                  summary: d.tagline,
                  onTap: () => _push(context, DestinationScreen(content: c, destination: d)),
                ),
            ],
          ),
        ],

        if (c.experiences.isNotEmpty) ...[
          SectionHeading(
            eyebrow: l.experiencesEyebrow,
            title: l.experiencesTitle,
            intro: l.experiencesIntro,
            action: TextButton(
              onPressed: () => _push(context, ExperienceListScreen(content: c)),
              child: Text(l.seeAll),
            ),
          ),
          TileRow(
            children: [
              for (final e in c.experiences)
                TravelTile(
                  image: e.hero,
                  eyebrow: e.category,
                  title: e.name,
                  summary: e.tagline,
                  onTap: () => _push(context, ExperienceScreen(content: c, experience: e)),
                ),
            ],
          ),
        ],

        if (c.stays.isNotEmpty)
          _ServicePanel(
            eyebrow: l.staysEyebrow,
            title: l.staysTitle,
            intro: l.staysIntro,
            // Not the opening photo again.
            image: c.stays.firstWhere((s) => s.image.url != c.destinations.firstOrNull?.hero.url, orElse: () => c.stays.first).image,
            button: l.staysFind,
            onTap: () => _push(context, StaysScreen(content: c)),
          ),

        if (c.transport.isNotEmpty) _TransportList(content: c),

        if (c.articles.isNotEmpty) ...[
          SectionHeading(eyebrow: l.inspirationEyebrow, title: l.inspirationTitle, intro: l.inspirationIntro),
          TileRow(
            children: [
              for (final a in c.articles)
                TravelTile(
                  image: a.hero,
                  eyebrow: '${a.category} · ${l.readingMinutes(a.readingMinutes)}',
                  title: a.title,
                  summary: a.dek,
                  onTap: () => _push(context, ArticleScreen(content: c, article: a)),
                ),
            ],
          ),
        ],

        Padding(
          padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s8, OrxSpace.s4, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (c.permitNote.isNotEmpty) OrxBanner(message: c.permitNote),
              WhatsAppCta(content: c, title: l.journeyStartsHere, message: generalMessage()),
            ],
          ),
        ),
      ],
    );
  }
}

/// Accommodation and transport: a photo, the website's words and one button.
class _ServicePanel extends StatelessWidget {
  const _ServicePanel({required this.eyebrow, required this.title, required this.intro, required this.image, required this.button, required this.onTap});
  final String eyebrow, title, intro, button;
  final TravelImage image;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SectionHeading(eyebrow: eyebrow, title: title, intro: intro),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
          child: Card(
            margin: EdgeInsets.zero,
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: onTap,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TravelPhoto(image: image, thumb: true, aspectRatio: 16 / 9),
                  Padding(
                    padding: const EdgeInsets.all(OrxSpace.s3),
                    child: Row(
                      children: [
                        Expanded(child: Text(button, style: Theme.of(context).textTheme.titleMedium)),
                        const Icon(Icons.arrow_forward),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

/// Transport, as on the website: every service, car hire included; each opens
/// the request form with that service chosen.
class _TransportList extends StatelessWidget {
  const _TransportList({required this.content});
  final TravelContent content;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final c = content;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SectionHeading(eyebrow: l.transportEyebrow, title: l.transportTitle, intro: l.transportIntro),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
          child: Card(
            margin: EdgeInsets.zero,
            clipBehavior: Clip.antiAlias,
            child: Column(
              children: [
                for (final t in c.transport) ...[
                  ListTile(
                    leading: Icon(travelIcon(t.icon)),
                    title: Text(t.name),
                    subtitle: Text(t.summary, maxLines: 2, overflow: TextOverflow.ellipsis),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => _push(context, TransportScreen(content: c, service: t.name)),
                  ),
                  if (t != c.transport.last) const Divider(height: 1),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: OrxSpace.s3),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
          child: OrxButton(
            label: l.transportRequest,
            variant: OrxButtonVariant.secondary,
            expand: true,
            onPressed: () => _push(context, TransportScreen(content: c)),
          ),
        ),
      ],
    );
  }
}
