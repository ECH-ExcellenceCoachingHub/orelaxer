import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../l10n/app_localizations.dart';
import 'messages.dart';
import 'planner_screen.dart';
import 'travel_models.dart';
import 'widgets.dart';

void _push(BuildContext context, Widget screen) => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => screen));

Widget _heading(BuildContext context, String text) => Padding(
  padding: const EdgeInsets.only(top: OrxSpace.s4, bottom: OrxSpace.s2),
  child: Text(text, style: Theme.of(context).textTheme.titleLarge),
);

/// One destination, laid out like its page on the website.
class DestinationScreen extends StatelessWidget {
  const DestinationScreen({super.key, required this.content, required this.destination});
  final TravelContent content;
  final Destination destination;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final d = destination;
    final related = [for (final slug in d.experiences) ?content.experience(slug)];
    return PhotoPage(
      title: d.shortName,
      hero: d.hero,
      children: [
        Text(d.region.toUpperCase(), style: OrxTypography.of(context).eyebrow),
        const SizedBox(height: OrxSpace.s1),
        Text(d.name, style: text.headlineMedium),
        const SizedBox(height: OrxSpace.s2),
        Text(d.tagline, style: text.titleMedium),
        const SizedBox(height: OrxSpace.s4),
        OrxButton(
          label: l.enquireWhatsApp,
          icon: Icons.chat_outlined,
          expand: true,
          onPressed: () => openWhatsApp(context, content, destinationMessage(d.name)),
        ),
        const SizedBox(height: OrxSpace.s2),
        OrxButton(
          label: l.planJourney,
          variant: OrxButtonVariant.secondary,
          expand: true,
          onPressed: () => _push(context, PlannerScreen(content: content, destinations: [d.name])),
        ),
        _heading(context, l.introduction),
        Paragraphs(d.intro),
        Fact(label: l.bestTime, value: d.bestTimeHeadline, detail: d.bestTimeText),
        Fact(label: l.suggestedDuration, value: d.duration),
        Fact(label: l.gettingThere, value: d.gettingThere),
        BulletList(title: l.whyVisit, items: d.whyVisit),
        if (d.attractions.isNotEmpty) ...[
          _heading(context, l.mainAttractions),
          for (final a in d.attractions)
            Padding(
              padding: const EdgeInsets.only(bottom: OrxSpace.s3),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(a.name, style: text.titleMedium),
                  Text(a.text, style: text.bodyLarge),
                ],
              ),
            ),
        ],
        BulletList(title: l.activities, items: d.activities),
        if (related.isNotEmpty) ...[
          _heading(context, l.experiencesHere),
          for (final e in related)
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: ClipRRect(
                borderRadius: BorderRadius.circular(OrxRadius.sm),
                child: SizedBox(
                  width: OrxSpace.s16,
                  child: TravelPhoto(image: e.hero, thumb: true, aspectRatio: 1),
                ),
              ),
              title: Text(e.name),
              subtitle: Text(e.tagline, maxLines: 2, overflow: TextOverflow.ellipsis),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => _push(context, ExperienceScreen(content: content, experience: e)),
            ),
        ],
        const SizedBox(height: OrxSpace.s4),
        Gallery(images: d.gallery),
        WhatsAppCta(content: content, title: l.planVisitTo(d.shortName), message: destinationMessage(d.name), label: l.enquireWhatsApp),
      ],
    );
  }
}

/// One experience, laid out like its page on the website.
class ExperienceScreen extends StatelessWidget {
  const ExperienceScreen({super.key, required this.content, required this.experience});
  final TravelContent content;
  final Experience experience;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final e = experience;
    final places = [for (final slug in e.where) ?content.destination(slug)];
    final where = places.map((d) => d.shortName).join(', ');
    return PhotoPage(
      title: e.name,
      hero: e.hero,
      children: [
        Text(e.category.toUpperCase(), style: OrxTypography.of(context).eyebrow),
        const SizedBox(height: OrxSpace.s1),
        Text(e.name, style: text.headlineMedium),
        const SizedBox(height: OrxSpace.s2),
        Text(e.tagline, style: text.titleMedium),
        const SizedBox(height: OrxSpace.s4),
        OrxButton(
          label: l.askWhatsApp,
          icon: Icons.chat_outlined,
          expand: true,
          onPressed: () => openWhatsApp(context, content, experienceMessage(e.name, places.isEmpty ? null : places.first.name)),
        ),
        const SizedBox(height: OrxSpace.s2),
        OrxButton(
          label: l.addToJourney,
          variant: OrxButtonVariant.secondary,
          expand: true,
          onPressed: () => _push(
            context,
            PlannerScreen(
              content: content,
              interests: [if (content.interests.contains(e.interest)) e.interest],
              destinations: [for (final d in places) d.name],
            ),
          ),
        ),
        const SizedBox(height: OrxSpace.s4),
        Fact(label: l.duration, value: e.duration),
        Fact(label: l.where, value: where),
        _heading(context, l.theExperience),
        Paragraphs(e.description),
        BulletList(title: l.whatToExpect, items: e.expect),
        BulletList(title: l.howToPrepare, items: e.prepare),
        if (e.note != null && e.note!.isNotEmpty) OrxBanner(message: e.note),
        if (content.permitNote.isNotEmpty && e.note == null) OrxBanner(message: content.permitNote),
        const SizedBox(height: OrxSpace.s4),
        Gallery(images: e.gallery),
        WhatsAppCta(
          content: content,
          title: l.bookingEnquiry,
          message: experienceMessage(e.name, places.isEmpty ? null : places.first.name),
          label: l.askWhatsApp,
        ),
      ],
    );
  }
}

/// A travel story from the website's inspiration pages.
class ArticleScreen extends StatelessWidget {
  const ArticleScreen({super.key, required this.content, required this.article});
  final TravelContent content;
  final Article article;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final a = article;
    return PhotoPage(
      title: a.category,
      hero: a.hero,
      children: [
        Text('${a.category} · ${l.readingMinutes(a.readingMinutes)}'.toUpperCase(), style: OrxTypography.of(context).eyebrow),
        const SizedBox(height: OrxSpace.s1),
        Text(a.title, style: text.headlineMedium),
        const SizedBox(height: OrxSpace.s2),
        Text(a.dek, style: text.titleMedium),
        if (a.hero.caption != null)
          Padding(
            padding: const EdgeInsets.only(top: OrxSpace.s2),
            child: Text([a.hero.caption!, if (a.hero.credit != null) l.travelPhotoBy(a.hero.credit!)].join(' · '), style: text.bodySmall),
          ),
        const SizedBox(height: OrxSpace.s4),
        for (final s in a.body) ...[if (s.heading != null) _heading(context, s.heading!), Paragraphs(s.paragraphs)],
        WhatsAppCta(content: content, title: l.planYourJourney, message: articleMessage(a.title)),
      ],
    );
  }
}

/// All destinations ("Destinations" in Our services).
class DestinationListScreen extends StatelessWidget {
  const DestinationListScreen({super.key, required this.content});
  final TravelContent content;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return _ListPage(
      title: l.discoverEyebrow,
      heading: l.discoverTitle,
      items: [
        for (final d in content.destinations) (d.hero, d.region, d.name, d.tagline, () => _push(context, DestinationScreen(content: content, destination: d))),
      ],
    );
  }
}

/// All experiences ("Experiences" in Our services).
class ExperienceListScreen extends StatelessWidget {
  const ExperienceListScreen({super.key, required this.content});
  final TravelContent content;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    return _ListPage(
      title: l.experiencesEyebrow,
      heading: l.experiencesTitle,
      intro: l.experiencesIntro,
      items: [
        for (final e in content.experiences) (e.hero, e.category, e.name, e.tagline, () => _push(context, ExperienceScreen(content: content, experience: e))),
      ],
    );
  }
}

class _ListPage extends StatelessWidget {
  const _ListPage({required this.title, required this.heading, required this.items, this.intro});
  final String title, heading;
  final String? intro;
  final List<(TravelImage, String, String, String, VoidCallback)> items;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: ListView(
        padding: const EdgeInsets.only(bottom: OrxSpace.s8),
        children: [
          SectionHeading(eyebrow: title, title: heading, intro: intro),
          for (final (image, eyebrow, name, tagline, onTap) in items)
            Padding(
              padding: const EdgeInsets.fromLTRB(OrxSpace.s4, 0, OrxSpace.s4, OrxSpace.s4),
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
                        padding: const EdgeInsets.all(OrxSpace.s4),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(eyebrow.toUpperCase(), style: OrxTypography.of(context).eyebrow),
                            const SizedBox(height: OrxSpace.s1),
                            Text(name, style: text.titleLarge),
                            const SizedBox(height: OrxSpace.s1),
                            Text(tagline, style: text.bodyMedium),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
