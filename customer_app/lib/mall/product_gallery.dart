import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:orx_ui/orx_ui.dart';
import 'package:video_player/video_player.dart';

import '../api/models.dart';
import '../l10n/app_localizations.dart';
import 'common.dart';

/// "1:15".
String formatDuration(int seconds) => '${seconds ~/ 60}:${(seconds % 60).toString().padLeft(2, '0')}';

/// "12.4 MB", so customers on mobile data know what a video costs before playing it.
String formatBytes(int bytes) => bytes >= 1024 * 1024 ? '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB' : '${(bytes / 1024).ceil()} KB';

/// One thing to show: the main photo, an extra photo, or the video.
class GalleryItem {
  const GalleryItem.photo(this.image) : video = null;
  const GalleryItem.video(ProductMedia this.video, {this.image});

  /// The photo; for the video, its poster (the product's main photo).
  final ImageProvider? image;
  final ProductMedia? video;
  bool get isVideo => video != null;

  /// The main photo first, then the extra photos and the video in the shop's order.
  static List<GalleryItem> of(Product p) {
    final main = productImage(p.imageUrl);
    return [
      if (main != null) GalleryItem.photo(main),
      for (final m in p.media)
        if (m.isVideo && m.url.startsWith('https://'))
          GalleryItem.video(m, image: main)
        else if (!m.isVideo && productImage(m.url) != null)
          GalleryItem.photo(productImage(m.url)),
    ];
  }
}

String _videoLabel(L l, ProductMedia v) => v.durationSec != null && v.bytes != null ? l.videoDetails(formatDuration(v.durationSec!), formatBytes(v.bytes!)) : l.playVideo;

/// The photos at the top of the product page: swipe between them, tap to see one full screen.
class ProductGallery extends StatefulWidget {
  const ProductGallery({super.key, required this.items, required this.name, this.bottomInset = 0});
  final List<GalleryItem> items;
  final String name;

  /// Room left at the bottom for the page's rounded edge, which sits over the photo.
  final double bottomInset;

  @override
  State<ProductGallery> createState() => _ProductGalleryState();
}

class _ProductGalleryState extends State<ProductGallery> {
  final _pages = PageController();
  int _page = 0;

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  void _openViewer(int index) => Navigator.of(context).push(
    MaterialPageRoute<void>(fullscreenDialog: true, builder: (_) => GalleryViewer(items: widget.items, initial: index, name: widget.name)),
  );

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final items = widget.items;
    if (items.isEmpty) return const NoPhoto();
    return Stack(
      fit: StackFit.expand,
      children: [
        PageView.builder(
          controller: _pages,
          itemCount: items.length,
          onPageChanged: (i) => setState(() => _page = i),
          itemBuilder: (context, i) {
            final item = items[i];
            return Semantics(
              button: true,
              label: item.isVideo ? _videoLabel(l, item.video!) : (items.length > 1 ? '${widget.name}. ${l.photoOfTotal(i + 1, items.length)}' : widget.name),
              child: GestureDetector(
                onTap: () => _openViewer(i),
                child: item.isVideo ? _VideoTile(item: item) : Image(image: item.image!, fit: BoxFit.cover, errorBuilder: (_, _, _) => const NoPhoto()),
              ),
            );
          },
        ),
        if (items.length > 1)
          Positioned(
            left: 0,
            right: 0,
            bottom: widget.bottomInset + OrxSpace.s3,
            child: ExcludeSemantics(child: _Dots(count: items.length, current: _page)),
          ),
      ],
    );
  }
}

/// The video in the strip: its poster with a play button, length and size.
class _VideoTile extends StatelessWidget {
  const _VideoTile({required this.item});
  final GalleryItem item;

  @override
  Widget build(BuildContext context) {
    final v = item.video!;
    return Stack(
      fit: StackFit.expand,
      children: [
        ColoredBox(
          color: OrxColors.volcanicInk,
          child: item.image != null ? Opacity(opacity: 0.6, child: Image(image: item.image!, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox())) : null,
        ),
        const Center(child: _PlayButton()),
        if (v.durationSec != null || v.bytes != null)
          Positioned(
            right: OrxSpace.s3,
            top: MediaQuery.paddingOf(context).top + OrxSpace.s3,
            child: _Badge(text: [if (v.durationSec != null) formatDuration(v.durationSec!), if (v.bytes != null) formatBytes(v.bytes!)].join(' · ')),
          ),
      ],
    );
  }
}

class _PlayButton extends StatelessWidget {
  const _PlayButton();

  @override
  Widget build(BuildContext context) => Container(
    width: 64,
    height: 64,
    decoration: BoxDecoration(shape: BoxShape.circle, color: OrxColors.mistWhite.withValues(alpha: 0.92)),
    child: const Icon(Icons.play_arrow_rounded, size: 40, color: OrxColors.kivuBlue),
  );
}

class _Badge extends StatelessWidget {
  const _Badge({required this.text});
  final String text;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s2, vertical: OrxSpace.s1),
    decoration: BoxDecoration(color: OrxColors.volcanicInk.withValues(alpha: 0.75), borderRadius: BorderRadius.circular(OrxRadius.full)),
    child: Text(text, style: Theme.of(context).textTheme.labelMedium?.copyWith(color: OrxColors.mistWhite)),
  );
}

class _Dots extends StatelessWidget {
  const _Dots({required this.count, required this.current});
  final int count, current;

  @override
  Widget build(BuildContext context) => Row(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      for (var i = 0; i < count; i++)
        AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          margin: const EdgeInsets.symmetric(horizontal: 3),
          width: i == current ? 18 : 7,
          height: 7,
          decoration: BoxDecoration(
            color: i == current ? OrxColors.mistWhite : OrxColors.mistWhite.withValues(alpha: 0.55),
            borderRadius: BorderRadius.circular(OrxRadius.full),
            boxShadow: OrxShadows.elevation1,
          ),
        ),
    ],
  );
}

/// Full screen, on black: pinch to zoom a photo; the video plays when tapped.
class GalleryViewer extends StatefulWidget {
  const GalleryViewer({super.key, required this.items, required this.initial, required this.name});
  final List<GalleryItem> items;
  final int initial;
  final String name;

  @override
  State<GalleryViewer> createState() => _GalleryViewerState();
}

class _GalleryViewerState extends State<GalleryViewer> {
  late final _pages = PageController(initialPage: widget.initial);
  late int _page = widget.initial;

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final n = widget.items.length;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: Colors.black,
        appBar: AppBar(
          backgroundColor: Colors.black,
          foregroundColor: OrxColors.mistWhite,
          surfaceTintColor: Colors.transparent,
          leading: const CloseButton(),
          title: n > 1 ? Text(l.photoOfTotal(_page + 1, n)) : null,
        ),
        body: PageView.builder(
          controller: _pages,
          itemCount: n,
          onPageChanged: (i) => setState(() => _page = i),
          itemBuilder: (context, i) {
            final item = widget.items[i];
            if (item.isVideo) return _VideoPage(key: ValueKey(item.video!.id), item: item, active: i == _page);
            return InteractiveViewer(
              maxScale: 4,
              child: Center(
                child: Image(
                  image: item.image!,
                  fit: BoxFit.contain,
                  semanticLabel: n > 1 ? '${widget.name}. ${l.photoOfTotal(i + 1, n)}' : widget.name,
                  errorBuilder: (_, _, _) => const Icon(Icons.broken_image_outlined, color: OrxColors.mistWhite, size: 48),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

/// The video, loaded only once the customer presses play (it can be several MB).
class _VideoPage extends StatefulWidget {
  const _VideoPage({super.key, required this.item, required this.active});
  final GalleryItem item;

  /// The page on screen; swiping away pauses it.
  final bool active;

  @override
  State<_VideoPage> createState() => _VideoPageState();
}

class _VideoPageState extends State<_VideoPage> {
  VideoPlayerController? _video;
  bool _failed = false;

  @override
  void didUpdateWidget(_VideoPage old) {
    super.didUpdateWidget(old);
    if (!widget.active) _video?.pause();
  }

  @override
  void dispose() {
    _video?.dispose();
    super.dispose();
  }

  Future<void> _play() async {
    setState(() => _failed = false);
    final video = VideoPlayerController.networkUrl(Uri.parse(widget.item.video!.url));
    setState(() => _video = video);
    try {
      await video.initialize();
      await video.setLooping(true);
      await video.play();
    } catch (_) {
      if (!mounted) return;
      await video.dispose();
      setState(() {
        _video = null;
        _failed = true;
      });
      return;
    }
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final v = widget.item.video!;
    final video = _video;

    if (video != null && video.value.isInitialized) {
      return GestureDetector(
        onTap: () => setState(() => video.value.isPlaying ? video.pause() : video.play()),
        child: Stack(
          alignment: Alignment.center,
          children: [
            AspectRatio(aspectRatio: video.value.aspectRatio, child: VideoPlayer(video)),
            ValueListenableBuilder<VideoPlayerValue>(
              valueListenable: video,
              builder: (context, value, _) => value.isPlaying
                  ? const SizedBox.shrink()
                  : Semantics(button: true, label: l.playVideo, child: const _PlayButton()),
            ),
            Positioned(
              left: OrxSpace.s4,
              right: OrxSpace.s4,
              bottom: MediaQuery.paddingOf(context).bottom + OrxSpace.s4,
              child: VideoProgressIndicator(
                video,
                allowScrubbing: true,
                colors: const VideoProgressColors(playedColor: OrxColors.mistWhite, bufferedColor: Colors.white38, backgroundColor: Colors.white12),
              ),
            ),
          ],
        ),
      );
    }

    return Stack(
      fit: StackFit.expand,
      children: [
        if (widget.item.image != null) Opacity(opacity: 0.45, child: Image(image: widget.item.image!, fit: BoxFit.contain, excludeFromSemantics: true, errorBuilder: (_, _, _) => const SizedBox())),
        Center(
          child: Padding(
            padding: const EdgeInsets.all(OrxSpace.s6),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (video != null)
                  const CircularProgressIndicator(color: OrxColors.mistWhite)
                else
                  Semantics(
                    button: true,
                    label: _videoLabel(l, v),
                    child: GestureDetector(onTap: _play, child: const _PlayButton()),
                  ),
                const SizedBox(height: OrxSpace.s4),
                if (_failed)
                  Text(l.videoUnavailable, textAlign: TextAlign.center, style: theme.textTheme.bodyMedium?.copyWith(color: OrxColors.mistWhite))
                else if (v.bytes != null && video == null)
                  Text(l.videoDataHint(formatBytes(v.bytes!)), textAlign: TextAlign.center, style: theme.textTheme.bodyMedium?.copyWith(color: OrxColors.mistWhite)),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
