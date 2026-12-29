import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../l10n/app_localizations.dart';
import '../mall/order_tracking.dart' show openExternal;
import 'messages.dart';
import 'travel_models.dart';
import '../dates.dart';

/// Opens WhatsApp with [message] ready to send to the travel team.
Future<void> openWhatsApp(BuildContext context, TravelContent content, String message) async {
  final l = L.of(context);
  final uri = whatsappUrl(message, content.whatsappNumber);
  if (uri == null) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(l.travelWhatsAppMissing)));
    return;
  }
  await openExternal(context, uri, l.travelWhatsAppFailed);
}

/// A website photo. A photo that can't load leaves a quiet placeholder.
class TravelPhoto extends StatelessWidget {
  const TravelPhoto({super.key, required this.image, this.thumb = false, this.aspectRatio});
  final TravelImage image;
  final bool thumb;
  final double? aspectRatio;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final placeholder = ColoredBox(
      color: scheme.surfaceContainer,
      child: Center(child: Icon(Icons.landscape_outlined, color: scheme.outlineVariant)),
    );
    final img = Semantics(
      image: true,
      label: image.alt,
      child: Image.network(
        thumb ? image.thumb : image.url,
        fit: BoxFit.cover,
        excludeFromSemantics: true,
        errorBuilder: (_, _, _) => placeholder,
        loadingBuilder: (_, child, progress) => progress == null ? child : placeholder,
      ),
    );
    return AspectRatio(aspectRatio: aspectRatio ?? image.aspectRatio, child: img);
  }
}

/// Eyebrow, heading and intro, as each section of the website opens.
class SectionHeading extends StatelessWidget {
  const SectionHeading({super.key, required this.eyebrow, required this.title, this.intro, this.action});
  final String eyebrow;
  final String title;
  final String? intro;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.fromLTRB(OrxSpace.s4, OrxSpace.s8, OrxSpace.s4, OrxSpace.s3),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(eyebrow.toUpperCase(), style: OrxTypography.of(context).eyebrow),
          const SizedBox(height: OrxSpace.s1),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(child: Text(title, style: text.headlineSmall)),
              ?action,
            ],
          ),
          if (intro != null)
            Padding(
              padding: const EdgeInsets.only(top: OrxSpace.s2),
              child: Text(intro!, style: text.bodyMedium),
            ),
        ],
      ),
    );
  }
}

/// A photo card in a sideways row (destinations, experiences, stories).
class TravelTile extends StatelessWidget {
  const TravelTile({super.key, required this.image, required this.title, required this.onTap, this.eyebrow, this.summary});
  final TravelImage image;
  final String title;
  final String? eyebrow;
  final String? summary;
  final VoidCallback onTap;

  static const width = 260.0;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return SizedBox(
      width: width,
      child: Card(
        clipBehavior: Clip.antiAlias,
        margin: EdgeInsets.zero,
        child: InkWell(
          onTap: onTap,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              TravelPhoto(image: image, thumb: true, aspectRatio: 4 / 3),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(OrxSpace.s3),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (eyebrow != null) Text(eyebrow!.toUpperCase(), style: OrxTypography.of(context).eyebrow, maxLines: 1, overflow: TextOverflow.ellipsis),
                      Text(title, style: text.titleMedium, maxLines: 2, overflow: TextOverflow.ellipsis),
                      if (summary != null)
                        Flexible(
                          child: Padding(
                            padding: const EdgeInsets.only(top: OrxSpace.s1),
                            child: Text(summary!, style: text.bodySmall, maxLines: 3, overflow: TextOverflow.ellipsis),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// A sideways-scrolling row of [TravelTile]s.
class TileRow extends StatelessWidget {
  const TileRow({super.key, required this.children});
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    // Room for the 4:3 photo plus eyebrow, two-line title and summary at the phone's text size.
    final textHeight = MediaQuery.textScalerOf(context).scale(1) * 150;
    return SizedBox(
      height: TravelTile.width * 3 / 4 + textHeight,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
        itemCount: children.length,
        separatorBuilder: (_, _) => const SizedBox(width: OrxSpace.s3),
        itemBuilder: (_, i) => children[i],
      ),
    );
  }
}

/// Paragraphs of body text.
class Paragraphs extends StatelessWidget {
  const Paragraphs(this.paragraphs, {super.key});
  final List<String> paragraphs;

  @override
  Widget build(BuildContext context) {
    final style = Theme.of(context).textTheme.bodyLarge;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final p in paragraphs)
          Padding(
            padding: const EdgeInsets.only(bottom: OrxSpace.s3),
            child: Text(p, style: style),
          ),
      ],
    );
  }
}

/// A short heading over a bulleted list.
class BulletList extends StatelessWidget {
  const BulletList({super.key, required this.title, required this.items});
  final String title;
  final List<String> items;

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) return const SizedBox.shrink();
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: OrxSpace.s4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: text.titleLarge),
          const SizedBox(height: OrxSpace.s2),
          for (final item in items)
            Padding(
              padding: const EdgeInsets.only(bottom: OrxSpace.s2),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ExcludeSemantics(child: Text('•  ', style: text.bodyLarge)),
                  Expanded(child: Text(item, style: text.bodyLarge)),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// A labelled fact, such as "Best time" or "Duration".
class Fact extends StatelessWidget {
  const Fact({super.key, required this.label, required this.value, this.detail});
  final String label;
  final String value;
  final String? detail;

  @override
  Widget build(BuildContext context) {
    if (value.isEmpty) return const SizedBox.shrink();
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: OrxSpace.s4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label.toUpperCase(), style: OrxTypography.of(context).eyebrow),
          const SizedBox(height: OrxSpace.s1),
          Text(value, style: text.titleMedium),
          if (detail != null && detail!.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: OrxSpace.s1),
              child: Text(detail!, style: text.bodyMedium),
            ),
        ],
      ),
    );
  }
}

/// Photos with their captions and credits, as the website's galleries show them.
class Gallery extends StatelessWidget {
  const Gallery({super.key, required this.images});
  final List<TravelImage> images;

  @override
  Widget build(BuildContext context) {
    if (images.isEmpty) return const SizedBox.shrink();
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(l.travelGallery, style: text.titleLarge),
        const SizedBox(height: OrxSpace.s3),
        for (final img in images)
          Padding(
            padding: const EdgeInsets.only(bottom: OrxSpace.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(OrxRadius.md),
                  child: TravelPhoto(image: img),
                ),
                if (img.caption != null || img.credit != null)
                  Padding(
                    padding: const EdgeInsets.only(top: OrxSpace.s1),
                    child: Text(
                      [if (img.caption != null) img.caption!, if (img.credit != null) l.travelPhotoBy(img.credit!)].join(' · '),
                      style: text.bodySmall,
                    ),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}

/// The full-width WhatsApp call to action at the end of a page.
class WhatsAppCta extends StatelessWidget {
  const WhatsAppCta({super.key, required this.content, required this.message, required this.title, this.label});
  final TravelContent content;
  final String message;
  final String title;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final scheme = Theme.of(context).colorScheme;
    return Container(
      margin: const EdgeInsets.only(top: OrxSpace.s4),
      padding: const EdgeInsets.all(OrxSpace.s4),
      decoration: BoxDecoration(color: scheme.surfaceContainer, borderRadius: BorderRadius.circular(OrxRadius.md)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(title, style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: OrxSpace.s1),
          Text(l.travelReplyNote, style: Theme.of(context).textTheme.bodyMedium),
          const SizedBox(height: OrxSpace.s3),
          OrxButton(label: label ?? l.travelChatWhatsApp, icon: Icons.chat_outlined, expand: true, onPressed: () => openWhatsApp(context, content, message)),
        ],
      ),
    );
  }
}

/// A page with a large photo at the top and the content below.
class PhotoPage extends StatelessWidget {
  const PhotoPage({super.key, required this.title, required this.hero, required this.children});
  final String title;
  final TravelImage hero;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: ListView(
        children: [
          TravelPhoto(image: hero, aspectRatio: 3 / 2),
          Padding(
            padding: const EdgeInsets.all(OrxSpace.s4),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: children),
          ),
        ],
      ),
    );
  }
}

/// Chips to pick one or many options.
class ChoiceChips extends StatelessWidget {
  const ChoiceChips({super.key, required this.options, required this.selected, required this.onToggle});
  final List<String> options;
  final Set<String> selected;
  final ValueChanged<String> onToggle;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: OrxSpace.s2,
      runSpacing: OrxSpace.s2,
      children: [for (final o in options) FilterChip(label: Text(o), selected: selected.contains(o), onSelected: (_) => onToggle(o))],
    );
  }
}

/// A date field that opens the calendar. [value] is yyyy-mm-dd or empty.
class DateField extends StatelessWidget {
  const DateField({super.key, required this.label, required this.value, required this.onChanged, this.first, this.error, this.optional = false});
  final String label;
  final String value;
  final ValueChanged<String> onChanged;
  final String? first;
  final String? error;
  final bool optional;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final today = DateTime.parse(kigaliToday());
    final firstDate = first != null && first!.isNotEmpty ? DateTime.parse(first!) : today;
    return InkWell(
      onTap: () async {
        final current = value.isNotEmpty ? DateTime.parse(value) : null;
        final picked = await showDatePicker(
          context: context,
          firstDate: firstDate.isBefore(today) ? firstDate : today,
          lastDate: today.add(const Duration(days: 365 * 3)),
          initialDate: current != null && !current.isBefore(firstDate) ? current : firstDate,
        );
        if (picked != null) onChanged(isoDate(picked));
      },
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: optional ? l.travelOptional(label) : label,
          errorText: error,
          suffixIcon: value.isNotEmpty && optional
              ? IconButton(tooltip: l.travelClear(label), icon: const Icon(Icons.close), onPressed: () => onChanged(''))
              : const Icon(Icons.calendar_today_outlined),
        ),
        child: Text(value.isEmpty ? l.travelChooseDate : AppDates.dayWithYear(DateTime.parse(value))),
      ),
    );
  }
}

/// − n + for counts like travellers and guests.
class CountField extends StatelessWidget {
  const CountField({super.key, required this.label, required this.value, required this.onChanged, this.min = 0, this.max = 60, this.error});
  final String label;
  final int value;
  final ValueChanged<int> onChanged;
  final int min;
  final int max;
  final String? error;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(child: Text(label, style: text.titleMedium)),
            IconButton.outlined(tooltip: l.travelFewer(label), icon: const Icon(Icons.remove), onPressed: value > min ? () => onChanged(value - 1) : null),
            SizedBox(
              width: OrxSpace.s12,
              child: Text('$value', textAlign: TextAlign.center, style: text.titleLarge, semanticsLabel: '$label: $value'),
            ),
            IconButton.outlined(tooltip: l.travelMore(label), icon: const Icon(Icons.add), onPressed: value < max ? () => onChanged(value + 1) : null),
          ],
        ),
        if (error != null) Text(error!, style: text.bodySmall?.copyWith(color: Theme.of(context).colorScheme.error)),
      ],
    );
  }
}

/// A multi-line text box in the design system's field style.
class NotesField extends StatelessWidget {
  const NotesField({super.key, required this.label, required this.controller, this.hint});
  final String label;
  final TextEditingController controller;
  final String? hint;

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      minLines: 3,
      maxLines: 6,
      textCapitalization: TextCapitalization.sentences,
      decoration: InputDecoration(labelText: label, hintText: hint, alignLabelWithHint: true),
    );
  }
}

/// The website's icon names as Material icons.
IconData travelIcon(String name) => switch (name) {
  'flight' => Icons.flight_land_outlined,
  'transport' => Icons.directions_car_outlined,
  'safari' => Icons.airport_shuttle_outlined,
  'location' => Icons.place_outlined,
  'planning' => Icons.map_outlined,
  'trekking' => Icons.hiking_outlined,
  'stay' => Icons.hotel_outlined,
  'support' => Icons.support_agent_outlined,
  _ => Icons.explore_outlined,
};
