import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../generated/orx_tokens.g.dart';
import '../money.dart';
import '../theme/orx_status_colors.dart';
import '../theme/orx_theme.dart';

enum OrxButtonVariant { primary, secondary, tertiary, danger }

/// Sentence-case button. 48px minimum target. `loading` blocks repeat presses (e.g. starting a payment).
class OrxButton extends StatelessWidget {
  const OrxButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = OrxButtonVariant.primary,
    this.icon,
    this.loading = false,
    this.expand = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final OrxButtonVariant variant;
  final IconData? icon;
  final bool loading;
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final onTap = loading ? null : onPressed;
    final scheme = Theme.of(context).colorScheme;
    final lead = loading
        ? const SizedBox.square(dimension: 18, child: CircularProgressIndicator(strokeWidth: 2))
        : (icon == null ? null : Icon(icon, size: 20));
    final child = Text(label);
    final Widget button = switch (variant) {
      OrxButtonVariant.primary => lead == null
          ? FilledButton(onPressed: onTap, child: child)
          : FilledButton.icon(onPressed: onTap, icon: lead, label: child),
      OrxButtonVariant.danger => FilledButton.icon(
          onPressed: onTap,
          style: FilledButton.styleFrom(backgroundColor: scheme.error, foregroundColor: scheme.onError),
          icon: lead ?? const SizedBox.shrink(),
          label: child,
        ),
      OrxButtonVariant.secondary => lead == null
          ? OutlinedButton(onPressed: onTap, child: child)
          : OutlinedButton.icon(onPressed: onTap, icon: lead, label: child),
      OrxButtonVariant.tertiary => lead == null
          ? TextButton(onPressed: onTap, child: child)
          : TextButton.icon(onPressed: onTap, icon: lead, label: child),
    };
    final wrapped = Semantics(button: true, enabled: onTap != null, child: button);
    return expand ? SizedBox(width: double.infinity, child: wrapped) : wrapped;
  }
}

/// "RWF 12,500" in the price style with tabular figures.
class OrxPrice extends StatelessWidget {
  const OrxPrice({super.key, required this.amount, this.was, this.unit, this.estimateLabel});

  final int amount;
  final int? was;
  final String? unit;

  /// e.g. "Estimated" for produce confirmed at procurement, or "From".
  final String? estimateLabel;

  @override
  Widget build(BuildContext context) {
    final typo = OrxTypography.of(context);
    return Wrap(
      crossAxisAlignment: WrapCrossAlignment.end,
      spacing: OrxSpace.s2,
      children: [
        if (estimateLabel != null) Text(estimateLabel!, style: typo.caption),
        Text(formatRwf(amount), style: typo.price),
        if (was != null && was! > amount)
          Text(formatRwf(was!), semanticsLabel: 'Was ${formatRwf(was!)}', style: typo.caption.copyWith(decoration: TextDecoration.lineThrough)),
        if (unit != null) Text(unit!, style: typo.caption),
      ],
    );
  }
}

/// Pill − n + control. Each button is a 48px target.
class OrxQuantityStepper extends StatelessWidget {
  const OrxQuantityStepper({
    super.key,
    required this.value,
    required this.onChanged,
    required this.itemName,
    this.min = 0,
    this.max = 99,
  });

  final int value;
  final ValueChanged<int> onChanged;
  final String itemName;
  final int min;
  final int max;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      decoration: BoxDecoration(
        color: scheme.surface,
        borderRadius: BorderRadius.circular(OrxRadius.full),
        border: Border.all(color: scheme.outline),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          IconButton(
            tooltip: 'Decrease quantity of $itemName',
            onPressed: value > min ? () => onChanged(value - 1) : null,
            icon: const Icon(Icons.remove),
            color: scheme.primary,
          ),
          Semantics(
            liveRegion: true,
            label: 'Quantity of $itemName',
            value: '$value',
            child: ConstrainedBox(
              constraints: const BoxConstraints(minWidth: OrxSpace.s8),
              child: Text(
                '$value',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w600, fontFeatures: const [FontFeature.tabularFigures()]),
              ),
            ),
          ),
          IconButton(
            tooltip: 'Increase quantity of $itemName',
            onPressed: value < max ? () => onChanged(value + 1) : null,
            icon: const Icon(Icons.add),
            color: scheme.primary,
          ),
        ],
      ),
    );
  }
}

/// Labelled text field with hint and error, styled by the theme's InputDecorationTheme.
class OrxTextField extends StatelessWidget {
  const OrxTextField({
    super.key,
    required this.label,
    this.controller,
    this.hint,
    this.helper,
    this.error,
    this.keyboardType,
    this.autofillHints,
    this.onChanged,
  });

  final String label;
  final TextEditingController? controller;
  final String? hint;
  final String? helper;
  final String? error;
  final TextInputType? keyboardType;
  final Iterable<String>? autofillHints;
  final ValueChanged<String>? onChanged;

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
        const SizedBox(height: OrxSpace.s2),
        TextField(
          controller: controller,
          keyboardType: keyboardType,
          autofillHints: autofillHints,
          onChanged: onChanged,
          style: textTheme.bodyLarge,
          decoration: InputDecoration(hintText: hint, helperText: helper, helperMaxLines: 3, errorText: error, errorMaxLines: 3),
        ),
      ],
    );
  }
}

/// One-time code entry. A single hidden-text field drives the boxes, so paste and SMS autofill work.
class OrxOtpInput extends StatefulWidget {
  const OrxOtpInput({super.key, required this.label, this.length = 6, this.onCompleted, this.error});

  final String label;
  final int length;
  final ValueChanged<String>? onCompleted;
  final String? error;

  @override
  State<OrxOtpInput> createState() => _OrxOtpInputState();
}

class _OrxOtpInputState extends State<OrxOtpInput> {
  final _controller = TextEditingController();
  final _focus = FocusNode();

  @override
  void dispose() {
    _controller.dispose();
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final status = OrxStatusColors.of(context);
    final code = _controller.text;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(widget.label, style: theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
        const SizedBox(height: OrxSpace.s2),
        Stack(
          children: [
            Row(
              children: [
                for (var i = 0; i < widget.length; i++)
                  Padding(
                    padding: const EdgeInsets.only(right: OrxSpace.s2),
                    child: Container(
                      width: OrxSize.touchMin,
                      height: OrxSize.touchMin,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: theme.colorScheme.surface,
                        borderRadius: BorderRadius.circular(OrxRadius.sm),
                        border: Border.all(
                          color: widget.error != null
                              ? status.error
                              : (_focus.hasFocus && i == code.length ? theme.colorScheme.primary : theme.colorScheme.outline),
                          width: _focus.hasFocus && i == code.length ? 2 : 1,
                        ),
                      ),
                      child: Text(i < code.length ? code[i] : '', style: theme.textTheme.titleLarge),
                    ),
                  ),
              ],
            ),
            Positioned.fill(
              child: Opacity(
                opacity: 0,
                child: TextField(
                  controller: _controller,
                  focusNode: _focus,
                  autofocus: false,
                  keyboardType: TextInputType.number,
                  autofillHints: const [AutofillHints.oneTimeCode],
                  inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(widget.length)],
                  onChanged: (v) {
                    setState(() {});
                    if (v.length == widget.length) widget.onCompleted?.call(v);
                  },
                  showCursor: false,
                  decoration: const InputDecoration(border: InputBorder.none, filled: false),
                ),
              ),
            ),
          ],
        ),
        if (widget.error != null)
          Padding(
            padding: const EdgeInsets.only(top: OrxSpace.s2),
            child: Text(widget.error!, style: theme.textTheme.bodySmall?.copyWith(color: status.error)),
          ),
      ],
    );
  }
}
