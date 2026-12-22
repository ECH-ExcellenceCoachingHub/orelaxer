import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../api/api_client.dart';
import '../api/models.dart';
import '../app_scope.dart';
import '../l10n/app_localizations.dart';
import '../mall/common.dart';
import 'items_editor.dart';
import 'schedule.dart';
import 'weekly_basket_screen.dart';

/// WB-003 to WB-006: start a weekly basket, or (with [basket]) change one.
/// A new basket starts from what is already in the Mall basket.
class WeeklyFormScreen extends StatefulWidget {
  const WeeklyFormScreen({super.key, this.basket});
  final RecurringBasket? basket;

  @override
  State<WeeklyFormScreen> createState() => _WeeklyFormScreenState();
}

class _WeeklyFormScreenState extends State<WeeklyFormScreen> {
  Future<(List<DeliveryZone>, PublicSettings)>? _load;
  final _name = TextEditingController();
  final _address = TextEditingController();
  final _phone = TextEditingController();
  final _note = TextEditingController();
  Frequency _frequency = Frequency.weekly;
  String? _zoneId;
  int? _day;
  List<WeeklyItem> _items = [];
  bool _saving = false;
  String? _error, _nameError, _zoneError, _dayError, _addressError, _itemsError;

  bool get _editing => widget.basket != null;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_load != null) return;
    final scope = AppScope.of(context);
    _load = _fetch();
    final b = widget.basket;
    if (b != null) {
      _name.text = b.name;
      _address.text = b.address;
      _phone.text = localPhone(b.contactPhone);
      _note.text = b.note ?? '';
      _frequency = b.frequency;
      _zoneId = b.zone.id;
      _day = b.deliveryDay;
      _items = [for (final l in b.items) WeeklyItem.fromLine(l)];
    } else {
      _name.text = L.of(context).weeklyDefaultName;
      _items = [for (final l in scope.basket.basket.lines) WeeklyItem.fromBasketLine(l)];
    }
  }

  Future<(List<DeliveryZone>, PublicSettings)> _fetch() async {
    final api = AppScope.of(context).api;
    final results = await Future.wait([api.deliveryZones(), api.settings()]);
    return (results[0] as List<DeliveryZone>, results[1] as PublicSettings);
  }

  @override
  void dispose() {
    _name.dispose();
    _address.dispose();
    _phone.dispose();
    _note.dispose();
    super.dispose();
  }

  DeliveryZone? _zoneIn(List<DeliveryZone> zones) {
    for (final z in zones) {
      if (z.id == _zoneId) return z;
    }
    return null;
  }

  Future<void> _submit(List<DeliveryZone> zones) async {
    final l = L.of(context);
    final zone = _zoneIn(zones);
    setState(() {
      _nameError = _name.text.trim().length < 2 ? l.weeklyNameRequired : null;
      _zoneError = zone == null ? l.zoneRequired : null;
      _dayError = zone != null && (_day == null || !zone.deliveryDays.contains(_day)) ? l.weeklyDayRequired : null;
      _addressError = _address.text.trim().length < 5 ? l.addressRequired : null;
      _itemsError = _items.isEmpty ? l.weeklyNoItems : null;
      _error = null;
    });
    if ([_nameError, _zoneError, _dayError, _addressError, _itemsError].any((e) => e != null)) return;

    final input = RecurringBasketInput(
      name: _name.text.trim(),
      frequency: _frequency,
      deliveryDay: _day!,
      zoneId: zone!.id,
      address: _address.text.trim(),
      contactPhone: _phone.text.trim(),
      note: _note.text.trim(),
      items: itemsToMap(_items),
    );
    final api = AppScope.of(context).api;
    setState(() => _saving = true);
    try {
      if (_editing) {
        final saved = await api.updateRecurringBasket(widget.basket!.id, input);
        if (mounted) Navigator.of(context).pop(saved);
      } else {
        final created = await api.createRecurringBasket(input);
        if (!mounted) return;
        Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => WeeklyBasketScreen(basketId: created.id, initial: created, justCreated: true)));
      }
    } on ApiException catch (e) {
      setState(() => _error = errorMessage(context, e));
    } catch (e) {
      setState(() => _error = errorMessage(context, e));
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final theme = Theme.of(context);
    final label = theme.textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600);
    return Scaffold(
      appBar: AppBar(title: Text(_editing ? l.weeklyEditTitle(widget.basket!.name) : l.weeklyNewTitle)),
      body: Loader<(List<DeliveryZone>, PublicSettings)>(
        future: _load,
        onRetry: () => setState(() {
          _load = _fetch();
        }),
        builder: (context, data) {
          final (zones, settings) = data;
          if (zones.isEmpty) return OrxEmptyState(icon: Icons.local_shipping_outlined, title: l.noZones, message: l.noZonesHint);
          final zone = _zoneIn(zones);
          final subtotal = itemsSubtotal(_items);
          final first = !_editing && _day != null && zone != null && zone.deliveryDays.contains(_day)
              ? previewFirstDelivery(weeklyClock(), _day!, settings.recurringCutoffHours)
              : null;
          return ListView(
            padding: const EdgeInsets.all(OrxSpace.s4),
            children: [
              if (_editing) ...[Text(l.weeklyEditIntro, style: theme.textTheme.bodyMedium), const SizedBox(height: OrxSpace.s4)],
              if (!_editing && !settings.weeklyBasketsEnabled) ...[OrxBanner(tone: OrxBannerTone.warning, message: l.weeklyUnavailable), const SizedBox(height: OrxSpace.s4)],
              if (_error != null) ...[OrxBanner(tone: OrxBannerTone.error, message: _error), const SizedBox(height: OrxSpace.s4)],
              OrxTextField(label: l.weeklyName, helper: l.weeklyNameHint, error: _nameError, controller: _name),
              const SizedBox(height: OrxSpace.s4),
              Text(l.weeklyHowOften, style: label),
              const SizedBox(height: OrxSpace.s2),
              Wrap(
                spacing: OrxSpace.s2,
                runSpacing: OrxSpace.s2,
                children: [
                  for (final f in Frequency.values)
                    ChoiceChip(label: Text(frequencyName(l, f)), selected: _frequency == f, onSelected: (_) => setState(() => _frequency = f)),
                ],
              ),
              const SizedBox(height: OrxSpace.s4),
              Text(l.deliveryZone, style: label),
              const SizedBox(height: OrxSpace.s2),
              DropdownButtonFormField<String>(
                initialValue: zone?.id,
                isExpanded: true,
                hint: Text(l.chooseZone),
                decoration: InputDecoration(helperText: l.weeklyZoneHint, errorText: _zoneError),
                items: [for (final z in zones) DropdownMenuItem(value: z.id, child: Text('${z.name} · ${formatRwf(z.feeRwf)}'))],
                onChanged: (id) => setState(() {
                  _zoneId = id;
                  _zoneError = null;
                  if (!(_zoneIn(zones)?.deliveryDays.contains(_day) ?? false)) _day = null;
                }),
              ),
              const SizedBox(height: OrxSpace.s4),
              Text(l.weeklyDay, style: label),
              const SizedBox(height: OrxSpace.s2),
              if (zone == null)
                Text(l.weeklyChooseZoneFirst, style: theme.textTheme.bodySmall)
              else if (zone.deliveryDays.isEmpty)
                OrxBanner(tone: OrxBannerTone.warning, message: l.weeklyNoDays)
              else ...[
                Wrap(
                  spacing: OrxSpace.s2,
                  runSpacing: OrxSpace.s2,
                  children: [
                    for (final d in zone.deliveryDays)
                      ChoiceChip(
                        label: Text(weekdayName(d)),
                        selected: _day == d,
                        onSelected: (_) => setState(() {
                          _day = d;
                          _dayError = null;
                        }),
                      ),
                  ],
                ),
                const SizedBox(height: OrxSpace.s1),
                Text(_dayError ?? l.weeklyDayHint, style: theme.textTheme.bodySmall?.copyWith(color: _dayError != null ? theme.colorScheme.error : null)),
              ],
              const SizedBox(height: OrxSpace.s4),
              OrxTextField(label: l.address, helper: l.addressHint, error: _addressError, controller: _address, autofillHints: const [AutofillHints.fullStreetAddress]),
              const SizedBox(height: OrxSpace.s4),
              OrxTextField(label: l.contactPhone, helper: l.weeklyPhoneHint, controller: _phone, keyboardType: TextInputType.phone, autofillHints: const [AutofillHints.telephoneNumber]),
              const SizedBox(height: OrxSpace.s4),
              OrxTextField(label: l.note, controller: _note),
              const SizedBox(height: OrxSpace.s6),
              Text(l.items, style: theme.textTheme.titleLarge),
              Text(l.weeklyItemsHint, style: theme.textTheme.bodySmall),
              const SizedBox(height: OrxSpace.s2),
              WeeklyItemsEditor(
                items: _items,
                error: _itemsError,
                onChanged: (items) => setState(() {
                  _items = items;
                  if (items.isNotEmpty) _itemsError = null;
                }),
              ),
              const SizedBox(height: OrxSpace.s6),
              Text(l.weeklySummary, style: theme.textTheme.titleLarge),
              const SizedBox(height: OrxSpace.s2),
              if (first != null) ...[
                AmountRow(label: l.weeklyFirstDelivery, value: formatDay(first.date)),
                Text(l.weeklyChangesClose(formatDateTime(first.cutoffAt)), style: theme.textTheme.bodySmall),
                const SizedBox(height: OrxSpace.s2),
              ],
              AmountRow(label: l.weeklySubtotal, value: formatRwf(subtotal)),
              AmountRow(label: l.deliveryFee, value: zone == null ? l.chooseZone : formatRwf(zone.feeRwf)),
              const Divider(),
              AmountRow(label: l.weeklyTotal, value: formatRwf(subtotal + (zone?.feeRwf ?? 0)), strong: true),
              Text(l.weeklyEstimateNote, style: theme.textTheme.bodySmall),
              const SizedBox(height: OrxSpace.s4),
              OrxButton(
                label: _editing ? l.weeklySave : l.weeklyCreate,
                expand: true,
                loading: _saving,
                onPressed: !_editing && !settings.weeklyBasketsEnabled ? null : () => _submit(zones),
              ),
            ],
          );
        },
      ),
    );
  }
}
