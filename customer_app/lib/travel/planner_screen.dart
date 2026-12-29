import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../l10n/app_localizations.dart';
import 'messages.dart';
import 'travel_models.dart';
import 'widgets.dart';
import '../dates.dart';
import 'form_messages.dart';

/// The website's smart journey planner: eight short steps and a review,
/// then the whole request goes to the travel team on WhatsApp.
class PlannerScreen extends StatefulWidget {
  const PlannerScreen({super.key, required this.content, this.interests = const [], this.destinations = const []});
  final TravelContent content;

  /// Filled in from the page the customer came from ("Add to my journey").
  final List<String> interests;
  final List<String> destinations;

  @override
  State<PlannerScreen> createState() => _PlannerScreenState();
}

class _PlannerScreenState extends State<PlannerScreen> {
  static const _summary = 8;

  final r = JourneyRequest();
  final _other = TextEditingController();
  final _notes = TextEditingController();
  final _name = TextEditingController();
  final _country = TextEditingController();
  final _email = TextEditingController();
  final _whatsapp = TextEditingController();
  int _step = 0;
  bool _returnToSummary = false;
  Map<String, String> _errors = const {};

  @override
  void initState() {
    super.initState();
    r.interests = [...widget.interests];
    r.destinations = [...widget.destinations];
  }

  @override
  void dispose() {
    for (final c in [_other, _notes, _name, _country, _email, _whatsapp]) {
      c.dispose();
    }
    super.dispose();
  }

  void _sync() {
    r
      ..otherDestination = _other.text
      ..notes = _notes.text
      ..name = _name.text
      ..country = _country.text
      ..email = _email.text
      ..whatsapp = _whatsapp.text;
  }

  Map<String, String> _allErrors() {
    final today = kigaliToday();
    final e = <String, String>{};
    for (final s in [7, 4, 3, 2, 1, 0]) {
      e.addAll(validateStep(s, r, today));
    }
    return e;
  }

  void _goTo(int step) => setState(() {
    _errors = const {};
    _step = step;
  });

  void _next() {
    _sync();
    final e = validateStep(_step, r, kigaliToday());
    if (e.isNotEmpty) {
      setState(() => _errors = formMessages(L.of(context), e));
      return;
    }
    if (_returnToSummary) {
      _returnToSummary = false;
      _goTo(_summary);
    } else {
      _goTo(_step + 1);
    }
  }

  void _edit(int step) {
    _returnToSummary = true;
    _goTo(step);
  }

  List<(String, String)> _steps(L l) => [
    (l.plannerInterests, l.plannerInterestsTitle),
    (l.plannerDestinations, l.plannerDestinationsTitle),
    (l.plannerDates, l.plannerDatesTitle),
    (l.plannerTravellers, l.plannerTravellersTitle),
    (l.plannerStyle, l.plannerStyleTitle),
    (l.plannerArrangements, l.plannerArrangementsTitle),
    (l.plannerDetails, l.plannerDetailsTitle),
    (l.plannerContact, l.plannerContactTitle),
    (l.plannerReview, l.plannerReviewTitle),
  ];

  List<String> _hints(L l) => [
    l.plannerInterestsHint,
    l.plannerDestinationsHint,
    l.plannerDatesHint,
    l.plannerTravellersHint,
    l.plannerStyleHint,
    l.plannerArrangementsHint,
    l.plannerDetailsHint,
    l.plannerContactHint,
    l.plannerReviewHint,
  ];

  void _toggle(List<String> list, String v) => setState(() => list.contains(v) ? list.remove(v) : list.add(v));

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final steps = _steps(l);
    final (label, title) = steps[_step];

    return PopScope(
      canPop: _step == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _goTo(_step - 1);
      },
      child: Scaffold(
        appBar: AppBar(title: Text(l.plannerName)),
        body: ListView(
          padding: const EdgeInsets.all(OrxSpace.s4),
          children: [
            Text(l.plannerStepOf(_step + 1, steps.length, label).toUpperCase(), style: OrxTypography.of(context).eyebrow),
            const SizedBox(height: OrxSpace.s2),
            LinearProgressIndicator(value: (_step + 1) / steps.length, semanticsLabel: l.plannerProgress),
            const SizedBox(height: OrxSpace.s4),
            Text(title, style: text.headlineSmall),
            const SizedBox(height: OrxSpace.s1),
            Text(_hints(l)[_step], style: text.bodyMedium),
            const SizedBox(height: OrxSpace.s4),
            ..._body(context, l),
            const SizedBox(height: OrxSpace.s6),
            if (_step < _summary) ...[
              OrxButton(
                label: _returnToSummary ? l.plannerSaveReview : (_step == _summary - 1 ? l.plannerReviewRequest : l.plannerContinue),
                expand: true,
                onPressed: _next,
              ),
              if (_step > 0) ...[
                const SizedBox(height: OrxSpace.s2),
                OrxButton(label: l.back, variant: OrxButtonVariant.tertiary, expand: true, onPressed: () => _goTo(_step - 1)),
              ],
            ] else ...[
              Text(l.plannerNotBooking, style: text.bodySmall),
              const SizedBox(height: OrxSpace.s3),
              OrxButton(label: l.plannerSend, icon: Icons.chat_outlined, expand: true, onPressed: _send),
              const SizedBox(height: OrxSpace.s2),
              OrxButton(label: l.back, variant: OrxButtonVariant.tertiary, expand: true, onPressed: () => _goTo(_step - 1)),
            ],
          ],
        ),
      ),
    );
  }

  void _send() {
    _sync();
    final e = _allErrors();
    if (e.isNotEmpty) {
      setState(() => _errors = formMessages(L.of(context), e));
      return;
    }
    openWhatsApp(context, widget.content, buildJourneyMessage(r));
  }

  Widget _error(String? message) {
    if (message == null) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: OrxSpace.s2),
      child: Text(message, style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.error)),
    );
  }

  List<Widget> _body(BuildContext context, L l) {
    final c = widget.content;
    void refresh(String _) => _errors.isNotEmpty ? setState(_sync) : _sync();
    switch (_step) {
      case 0:
        return [ChoiceChips(options: c.interests, selected: r.interests.toSet(), onToggle: (v) => _toggle(r.interests, v)), _error(_errors['interests'])];
      case 1:
        return [
          ChoiceChips(
            options: [for (final d in c.destinations) d.name, l.plannerNotSure],
            selected: r.destinations.toSet(),
            onToggle: (v) => _toggle(r.destinations, v),
          ),
          const SizedBox(height: OrxSpace.s4),
          OrxTextField(label: l.travelOptional(l.plannerSomewhereElse), controller: _other, hint: l.plannerSomewhereElseHint, onChanged: refresh),
          _error(_errors['destinations']),
        ];
      case 2:
        return [
          DateField(label: l.arrivalDate, value: r.arrival, error: _errors['arrival'], onChanged: (v) => setState(() => r.arrival = v)),
          const SizedBox(height: OrxSpace.s4),
          DateField(
            label: l.departureDate,
            value: r.departure,
            first: r.arrival,
            error: _errors['departure'],
            onChanged: (v) => setState(() => r.departure = v),
          ),
          CheckboxListTile(
            contentPadding: EdgeInsets.zero,
            controlAffinity: ListTileControlAffinity.leading,
            value: r.datesFlexible,
            title: Text(l.datesFlexible),
            onChanged: (v) => setState(() => r.datesFlexible = v ?? false),
          ),
        ];
      case 3:
        return [
          CountField(label: l.adults, value: r.adults, min: 1, max: 60, error: _errors['adults'], onChanged: (v) => setState(() => r.adults = v)),
          const SizedBox(height: OrxSpace.s4),
          CountField(label: l.children, value: r.children, min: 0, max: 59, error: _errors['children'], onChanged: (v) => setState(() => r.children = v)),
        ];
      case 4:
        return [
          Wrap(
            spacing: OrxSpace.s2,
            runSpacing: OrxSpace.s2,
            children: [for (final s in c.travelStyles) ChoiceChip(label: Text(s), selected: r.style == s, onSelected: (_) => setState(() => r.style = s))],
          ),
          _error(_errors['style']),
        ];
      case 5:
        return [ChoiceChips(options: c.arrangements, selected: r.arrangements.toSet(), onToggle: (v) => _toggle(r.arrangements, v))];
      case 6:
        return [NotesField(label: l.specialRequirements, controller: _notes, hint: l.plannerNotesHint)];
      case 7:
        return [
          OrxTextField(label: l.fullName, controller: _name, autofillHints: const [AutofillHints.name], error: _errors['name'], onChanged: refresh),
          const SizedBox(height: OrxSpace.s4),
          OrxTextField(
            label: l.countryOfResidence,
            controller: _country,
            autofillHints: const [AutofillHints.countryName],
            error: _errors['country'],
            onChanged: refresh,
          ),
          const SizedBox(height: OrxSpace.s4),
          OrxTextField(
            label: l.travelOptional(l.emailAddress),
            controller: _email,
            keyboardType: TextInputType.emailAddress,
            autofillHints: const [AutofillHints.email],
            error: _errors['email'],
            onChanged: refresh,
          ),
          const SizedBox(height: OrxSpace.s4),
          OrxTextField(
            label: l.whatsappNumber,
            controller: _whatsapp,
            hint: '+44 7700 900123',
            keyboardType: TextInputType.phone,
            autofillHints: const [AutofillHints.telephoneNumber],
            error: _errors['whatsapp'],
            onChanged: refresh,
          ),
        ];
      default:
        return [_Summary(request: r, errors: _errors, onEdit: _edit), if (_errors.isNotEmpty) _error(l.plannerNeedsAttention)];
    }
  }
}

class _Summary extends StatelessWidget {
  const _Summary({required this.request, required this.errors, required this.onEdit});
  final JourneyRequest request;
  final Map<String, String> errors;
  final ValueChanged<int> onEdit;

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final r = request;
    final destinations = [...r.destinations, if (r.otherDestination.trim().isNotEmpty) r.otherDestination.trim()];
    final nights = nightsBetween(r.arrival, r.departure);
    String dash(String s) => s.isEmpty ? '-' : s;
    final contact = [dash(r.country), dash(r.whatsapp), if (r.email.isNotEmpty) r.email].join(' · ');
    final dates = r.arrival.isNotEmpty && r.departure.isNotEmpty
        ? ['${AppDates.dayWithYear(DateTime.parse(r.arrival))} → ${AppDates.dayWithYear(DateTime.parse(r.departure))}', if (nights != null) l.nights(nights), if (r.datesFlexible) l.flexible].join(' · ')
        : '-';
    final rows = <(String, String, int, String?)>[
      (l.customer, '${dash(r.name)}\n$contact', 7, errors['name'] ?? errors['country'] ?? errors['whatsapp'] ?? errors['email']),
      (l.travelDates, dates, 2, errors['arrival'] ?? errors['departure']),
      (l.plannerTravellers, travellersLabel(r.adults, r.children), 3, errors['adults']),
      (l.plannerInterests, r.interests.isEmpty ? '-' : r.interests.join(', '), 0, errors['interests']),
      (l.plannerDestinations, destinations.isEmpty ? '-' : destinations.join(', '), 1, errors['destinations']),
      (l.services, r.arrangements.isEmpty ? l.noneSelected : r.arrangements.join(', '), 5, null),
      (l.travelStyle, dash(r.style), 4, errors['style']),
      (l.specialRequirements, r.notes.trim().isEmpty ? l.none : r.notes.trim(), 6, null),
    ];
    return Column(
      children: [
        for (final (label, value, step, error) in rows) ...[
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.symmetric(vertical: OrxSpace.s3),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(label.toUpperCase(), style: OrxTypography.of(context).eyebrow),
                      const SizedBox(height: OrxSpace.s1),
                      Text(value, style: text.bodyLarge),
                      if (error != null) Text(error, style: text.bodySmall?.copyWith(color: Theme.of(context).colorScheme.error)),
                    ],
                  ),
                ),
                TextButton(
                  onPressed: () => onEdit(step),
                  child: Text(l.edit, semanticsLabel: l.editItem(label)),
                ),
              ],
            ),
          ),
        ],
        const Divider(height: 1),
      ],
    );
  }
}
