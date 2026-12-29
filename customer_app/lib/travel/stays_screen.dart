import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../l10n/app_localizations.dart';
import 'messages.dart';
import 'travel_models.dart';
import 'widgets.dart';
import 'form_messages.dart';

/// Accommodation, as on the website: filter the kinds of stay, pick one,
/// and send the request to the travel team on WhatsApp.
class StaysScreen extends StatefulWidget {
  const StaysScreen({super.key, required this.content});
  final TravelContent content;

  @override
  State<StaysScreen> createState() => _StaysScreenState();
}

class _StaysScreenState extends State<StaysScreen> {
  static const _any = 'Any';

  final _formKey = GlobalKey();
  final _name = TextEditingController();
  final _rooms = TextEditingController();
  final _notes = TextEditingController();
  String _destination = '';
  String _budget = _any;
  int _guests = 2;
  String _type = '';
  String _checkIn = '';
  String _checkOut = '';
  bool _showErrors = false;

  @override
  void dispose() {
    _name.dispose();
    _rooms.dispose();
    _notes.dispose();
    super.dispose();
  }

  Map<String, String> _errors() {
    final today = kigaliToday();
    final e = <String, String>{};
    if (_name.text.trim().isEmpty) e['name'] = "Please tell us your name so we know who we're helping.";
    if (_checkIn.isNotEmpty && _checkIn.compareTo(today) < 0) e['checkIn'] = "Check-in can't be in the past.";
    if (_checkIn.isNotEmpty && _checkOut.isNotEmpty && _checkOut.compareTo(_checkIn) <= 0) e['checkOut'] = 'Check-out must be after check-in.';
    if (_checkOut.isNotEmpty && _checkIn.isEmpty) e['checkIn'] = 'Add a check-in date, or clear the check-out date.';
    return e;
  }

  void _choose(String stay) {
    setState(() => _type = stay);
    final ctx = _formKey.currentContext;
    if (ctx != null) Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 400));
  }

  void _send() {
    if (_errors().isNotEmpty) {
      setState(() => _showErrors = true);
      return;
    }
    final c = widget.content;
    final request = StayRequest()
      ..destination = c.destination(_destination)?.name ?? ''
      ..type = _type
      ..budget = _budget == _any ? '' : _budget
      ..guests = _guests
      ..rooms = _rooms.text
      ..checkIn = _checkIn
      ..checkOut = _checkOut
      ..name = _name.text
      ..notes = _notes.text;
    openWhatsApp(context, c, buildStayMessage(request));
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final c = widget.content;
    final results = c.stays
        .where(
          (s) => (_destination.isEmpty || s.destinations.contains(_destination)) && (_budget == _any || s.budgets.contains(_budget)) && _guests <= s.maxGuests,
        )
        .toList();
    final errors = _showErrors ? formMessages(l, _errors()) : const <String, String>{};
    final destName = c.destination(_destination)?.name ?? '';

    return Scaffold(
      appBar: AppBar(title: Text(l.staysEyebrow)),
      body: ListView(
        padding: const EdgeInsets.only(bottom: OrxSpace.s8),
        children: [
          TravelPhoto(image: c.stays.first.image, aspectRatio: 16 / 9),
          SectionHeading(eyebrow: l.staysEyebrow, title: l.staysTitle, intro: l.staysIntro),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                DropdownButtonFormField<String>(
                  initialValue: _destination,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: l.destination),
                  items: [
                    DropdownMenuItem(value: '', child: Text(l.allOfRwanda)),
                    for (final d in c.destinations) DropdownMenuItem(value: d.slug, child: Text(d.name)),
                  ],
                  onChanged: (v) => setState(() => _destination = v ?? ''),
                ),
                const SizedBox(height: OrxSpace.s4),
                Text(l.budgetRange, style: text.titleMedium),
                const SizedBox(height: OrxSpace.s2),
                Wrap(
                  spacing: OrxSpace.s2,
                  runSpacing: OrxSpace.s2,
                  children: [
                    for (final b in [_any, ...c.budgets]) ChoiceChip(label: Text(b), selected: _budget == b, onSelected: (_) => setState(() => _budget = b)),
                  ],
                ),
                const SizedBox(height: OrxSpace.s4),
                CountField(label: l.guests, value: _guests, min: 1, max: 40, onChanged: (v) => setState(() => _guests = v)),
                const SizedBox(height: OrxSpace.s4),
                if (results.isEmpty) OrxBanner(message: l.noStaysMatch),
                for (final s in results)
                  Padding(
                    padding: const EdgeInsets.only(bottom: OrxSpace.s4),
                    child: Card(
                      margin: EdgeInsets.zero,
                      clipBehavior: Clip.antiAlias,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          TravelPhoto(image: s.image, thumb: true, aspectRatio: 16 / 9),
                          Padding(
                            padding: const EdgeInsets.all(OrxSpace.s4),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(s.budgets.join(' · ').toUpperCase(), style: OrxTypography.of(context).eyebrow),
                                const SizedBox(height: OrxSpace.s1),
                                Text(s.name, style: text.titleLarge),
                                const SizedBox(height: OrxSpace.s2),
                                Text(s.summary, style: text.bodyMedium),
                                const SizedBox(height: OrxSpace.s2),
                                Text(l.suits(s.suits), style: text.bodySmall),
                                const SizedBox(height: OrxSpace.s3),
                                OrxButton(label: l.requestThisStay, variant: OrxButtonVariant.secondary, onPressed: () => _choose(s.name)),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),

          // The request form.
          Container(
            key: _formKey,
            child: SectionHeading(eyebrow: l.accommodationRequest, title: l.staysFormTitle, intro: l.staysFormIntro),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                DropdownButtonFormField<String>(
                  key: ValueKey(_type),
                  initialValue: _type,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: l.typeOfStay),
                  items: [
                    DropdownMenuItem(value: '', child: Text(l.openToSuggestions)),
                    for (final s in c.stays) DropdownMenuItem(value: s.name, child: Text(s.name)),
                  ],
                  onChanged: (v) => setState(() => _type = v ?? ''),
                ),
                const SizedBox(height: OrxSpace.s4),
                DateField(label: l.checkIn, value: _checkIn, optional: true, error: errors['checkIn'], onChanged: (v) => setState(() => _checkIn = v)),
                const SizedBox(height: OrxSpace.s4),
                DateField(
                  label: l.checkOut,
                  value: _checkOut,
                  optional: true,
                  first: _checkIn,
                  error: errors['checkOut'],
                  onChanged: (v) => setState(() => _checkOut = v),
                ),
                const SizedBox(height: OrxSpace.s4),
                OrxTextField(label: l.travelOptional(l.rooms), controller: _rooms, hint: l.roomsHint),
                const SizedBox(height: OrxSpace.s4),
                OrxTextField(
                  label: l.yourName,
                  controller: _name,
                  autofillHints: const [AutofillHints.name],
                  error: errors['name'],
                  onChanged: (_) => _showErrors ? setState(() {}) : null,
                ),
                const SizedBox(height: OrxSpace.s4),
                NotesField(label: l.travelOptional(l.anythingElse), controller: _notes, hint: l.staysNotesHint),
                const SizedBox(height: OrxSpace.s4),
                Text([l.guestCount(_guests), if (destName.isNotEmpty) destName, if (_budget != _any) _budget].join(' · '), style: text.bodySmall),
                const SizedBox(height: OrxSpace.s3),
                OrxButton(label: l.sendOnWhatsApp, icon: Icons.chat_outlined, expand: true, onPressed: _send),
                const SizedBox(height: OrxSpace.s2),
                Text(l.travelReplyNote, style: text.bodySmall),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
