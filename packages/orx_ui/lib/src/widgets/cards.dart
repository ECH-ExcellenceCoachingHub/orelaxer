import 'package:flutter/material.dart';

import '../generated/orx_statuses.g.dart';
import '../generated/orx_tokens.g.dart';
import '../money.dart';
import '../theme/orx_theme.dart';
import 'controls.dart';
import 'status.dart';

Widget _image(ImageProvider? image, {BoxFit fit = BoxFit.cover, Color? background}) => Builder(
      builder: (context) => Container(
        color: background ?? Theme.of(context).colorScheme.surfaceContainer,
        // No photo yet, or it won't load: a quiet placeholder rather than an empty square.
        child: image == null
            ? _placeholder(context)
            : Image(image: image, fit: fit, excludeFromSemantics: true, errorBuilder: (context, error, stack) => _placeholder(context)),
      ),
    );

Widget _placeholder(BuildContext context) =>
    Center(child: Icon(Icons.shopping_basket_outlined, size: OrxSpace.s8, color: Theme.of(context).colorScheme.outlineVariant));

/// Mall product tile: white image surface, hairline border, no shadow.
/// `action` is an add button or OrxQuantityStepper supplied by the screen.
class OrxProductCard extends StatelessWidget {
  const OrxProductCard({
    super.key,
    required this.name,
    required this.price,
    required this.available,
    required this.onTap,
    this.size,
    this.image,
    this.was,
    this.estimate = false,
    this.weekly = false,
    this.isNew = false,
    this.action,
    this.outOfStockLabel = 'Out of stock',
    this.weeklyLabel = 'Weekly',
    this.estimateLabel = 'Estimated',
    this.newLabel = 'New',
  });

  final String name;
  final int price;
  final bool available;
  final VoidCallback onTap;
  final String? size;
  final ImageProvider? image;
  final int? was;
  final bool estimate;
  final bool weekly;

  /// Recently added to the shop. Out of stock and weekly take the corner first.
  final bool isNew;
  final Widget? action;
  final String outOfStockLabel, weeklyLabel, estimateLabel, newLabel;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AspectRatio(
              aspectRatio: 1,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Opacity(
                    opacity: available ? 1 : 0.5,
                    child: Padding(
                      padding: const EdgeInsets.all(OrxSpace.s3),
                      child: _image(image, fit: BoxFit.contain, background: Theme.of(context).colorScheme.surface),
                    ),
                  ),
                  Positioned(
                    top: OrxSpace.s2,
                    left: OrxSpace.s2,
                    child: !available
                        ? OrxTag(tone: OrxTone.error, icon: OrxStatusIcon.cross, label: outOfStockLabel)
                        : weekly
                            ? OrxTag(tone: OrxTone.recurring, icon: OrxStatusIcon.repeat, label: weeklyLabel)
                            : isNew
                                ? OrxTag(tone: OrxTone.info, icon: OrxStatusIcon.dot, label: newLabel)
                                : const SizedBox.shrink(),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(OrxSpace.s3),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(name, style: textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600), maxLines: 2, overflow: TextOverflow.ellipsis),
                  if (size != null) Text(size!, style: textTheme.bodySmall),
                  const SizedBox(height: OrxSpace.s2),
                  // Price and action share a line when they fit; on narrow tiles the action wraps below.
                  Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.end,
                    spacing: OrxSpace.s2,
                    runSpacing: OrxSpace.s2,
                    children: [
                      OrxPrice(amount: price, was: was, estimateLabel: estimate ? estimateLabel : null),
                      if (action != null) action!,
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class OrxCategoryTile extends StatelessWidget {
  const OrxCategoryTile({super.key, required this.name, required this.onTap, this.image});

  final String name;
  final VoidCallback onTap;
  final ImageProvider? image;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(OrxRadius.md),
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s2),
        child: Column(
          children: [
            AspectRatio(
              aspectRatio: 1,
              child: ClipRRect(borderRadius: BorderRadius.circular(OrxRadius.md), child: _image(image)),
            ),
            const SizedBox(height: OrxSpace.s2),
            Text(name, textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
          ],
        ),
      ),
    );
  }
}

/// One line in the basket or weekly basket.
class OrxBasketLine extends StatelessWidget {
  const OrxBasketLine({
    super.key,
    required this.name,
    required this.unitPrice,
    required this.quantity,
    this.size,
    this.image,
    this.stepper,
    this.onRemove,
    this.weekly = false,
    this.estimate = false,
    this.weeklyLabel = 'Weekly',
    this.eachLabel = 'each',
    this.removeLabel = 'Remove',
  });

  final String name;
  final int unitPrice;
  final int quantity;
  final String? size;
  final ImageProvider? image;
  final Widget? stepper;
  final VoidCallback? onRemove;
  final bool weekly, estimate;
  final String weeklyLabel, eachLabel, removeLabel;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: OrxSpace.s3),
      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: Theme.of(context).colorScheme.outlineVariant))),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox.square(
            dimension: OrxSpace.s16,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(OrxRadius.sm),
              child: _image(image, fit: BoxFit.contain, background: Theme.of(context).colorScheme.surface),
            ),
          ),
          const SizedBox(width: OrxSpace.s3),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(name, style: textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
                          if (size != null) Text(size!, style: textTheme.bodySmall),
                        ],
                      ),
                    ),
                    OrxPrice(amount: unitPrice * quantity),
                  ],
                ),
                const SizedBox(height: OrxSpace.s1),
                Wrap(
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: OrxSpace.s2,
                  runSpacing: OrxSpace.s2,
                  children: [
                    if (weekly) OrxTag(tone: OrxTone.recurring, icon: OrxStatusIcon.repeat, label: weeklyLabel),
                    if (quantity > 1) Text('${formatRwf(unitPrice)} $eachLabel', style: textTheme.bodySmall),
                    if (onRemove != null) IconButton(tooltip: '$removeLabel $name', onPressed: onRemove, icon: const Icon(Icons.delete_outline)),
                    if (stepper != null) stepper!,
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Editorial travel card. Cormorant is allowed (travel is editorial), never below the quote size.
class OrxTravelCard extends StatelessWidget {
  const OrxTravelCard({super.key, required this.title, required this.image, required this.onTap, this.eyebrow, this.summary, this.meta = const []});

  final String title;
  final ImageProvider image;
  final VoidCallback onTap;
  final String? eyebrow;
  final String? summary;
  final List<String> meta;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AspectRatio(aspectRatio: 4 / 3, child: _image(image)),
            Padding(
              padding: const EdgeInsets.all(OrxSpace.s4),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (eyebrow != null) Text(eyebrow!.toUpperCase(), style: OrxTypography.of(context).eyebrow),
                  const SizedBox(height: OrxSpace.s1),
                  Text(title, style: textTheme.headlineSmall?.copyWith(fontStyle: FontStyle.normal)),
                  if (summary != null) Padding(padding: const EdgeInsets.only(top: OrxSpace.s2), child: Text(summary!, style: textTheme.bodyMedium)),
                  if (meta.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(top: OrxSpace.s2),
                      child: Text(meta.join(' · '), style: textTheme.bodySmall),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

enum OrxStaySource { partner, places }

/// A stay. Partner hotels show an agreed "from" rate; Google Places listings are information only:
/// "On request", never a cached price.
class OrxStayCard extends StatelessWidget {
  const OrxStayCard.partner({super.key, required this.name, required this.area, required int fromPerNight, required this.onTap, this.image})
      : source = OrxStaySource.partner,
        fromPerNight = fromPerNight,
        rating = null;

  const OrxStayCard.places({super.key, required this.name, required this.area, required this.onTap, this.image, this.rating})
      : source = OrxStaySource.places,
        fromPerNight = null;

  final OrxStaySource source;
  final String name;
  final String area;
  final int? fromPerNight;
  final double? rating;
  final ImageProvider? image;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(OrxSpace.s3),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox.square(
                dimension: 96,
                child: ClipRRect(borderRadius: BorderRadius.circular(OrxRadius.sm), child: _image(image)),
              ),
              const SizedBox(width: OrxSpace.s3),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (source == OrxStaySource.partner)
                      const OrxTag(tone: OrxTone.info, icon: OrxStatusIcon.check, label: 'ORELAXER partner'),
                    Text(name, style: textTheme.titleMedium),
                    Text(area, style: textTheme.bodySmall),
                    const SizedBox(height: OrxSpace.s2),
                    if (source == OrxStaySource.partner)
                      OrxPrice(amount: fromPerNight!, unit: 'per night', estimateLabel: 'From')
                    else
                      Text(
                        rating == null ? 'On request' : 'On request · Google rating ${rating!.toStringAsFixed(1)}',
                        style: textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Dashboard figure (driver summary, supplier stats). Trend described in words.
class OrxKpi extends StatelessWidget {
  const OrxKpi({super.key, required this.label, required this.value, this.hint});

  final String label;
  final String value;
  final String? hint;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(OrxSpace.s4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label.toUpperCase(), style: textTheme.labelMedium),
            const SizedBox(height: OrxSpace.s2),
            Text(value, style: textTheme.titleLarge?.copyWith(fontFeatures: const [FontFeature.tabularFigures()])),
            if (hint != null) Text(hint!, style: textTheme.bodySmall),
          ],
        ),
      ),
    );
  }
}
