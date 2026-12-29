import 'package:flutter/material.dart';
import 'package:orx_ui/orx_ui.dart';

import '../l10n/app_localizations.dart';
import 'messages.dart';
import 'travel_models.dart';
import 'widgets.dart';
import 'form_messages.dart';

/// Transport, as on the website: the services, the vehicles, and a request
/// form that opens WhatsApp with the details filled in.
class TransportScreen extends StatefulWidget {
  const TransportScreen({super.key, required this.content, this.service = ''});
  final TravelContent content;

  /// The service picked on the Travel tab, e.g. "Private car hire".
  final String service;

  @override
  State<TransportScreen> createState() => _TransportScreenState();
}

class _TransportScreenState extends State<TransportScreen> {
  final _formKey = GlobalKey();
  final _pickup = TextEditingController();
  final _destination = TextEditingController();
  final _flight = TextEditingController();
  final _name = TextEditingController();
  final _notes = TextEditingController();
  late String _service = widget.content.transport.any((s) => s.name == widget.service) ? widget.service : '';
  String _date = '';
  String _time = '';
  int _passengers = 2;
  late String _luggage = widget.content.luggage.length > 1 ? widget.content.luggage[1] : '';
  bool _returnTrip = false;
  bool _showErrors = false;

  @override
  void dispose() {
    for (final c in [_pickup, _destination, _flight, _name, _notes]) {
      c.dispose();
    }
    super.dispose();
  }

  bool get _isAirport => _service.toLowerCase().contains('airport');

  Map<String, String> _errors() {
    final e = <String, String>{};
    if (_service.isEmpty) e['service'] = 'Choose the kind of transport you need.';
    if (_pickup.text.trim().isEmpty) e['pickup'] = 'Where should we pick you up? A hotel, the airport or an address is fine.';
    if (_destination.text.trim().isEmpty) e['destination'] = 'Where are you going?';
    if (_date.isEmpty) {
      e['date'] = 'Choose a date.';
    } else if (_date.compareTo(kigaliToday()) < 0) {
      e['date'] = "The date can't be in the past.";
    }
    if (_time.isEmpty) e['time'] = 'Choose an approximate time.';
    if (_name.text.trim().isEmpty) e['name'] = 'Please tell us your name.';
    return e;
  }

  void _choose(String service) {
    setState(() => _service = service);
    final ctx = _formKey.currentContext;
    if (ctx != null) Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 400));
  }

  Future<void> _pickTime() async {
    final parts = _time.split(':');
    final initial = parts.length == 2 ? TimeOfDay(hour: int.parse(parts[0]), minute: int.parse(parts[1])) : const TimeOfDay(hour: 9, minute: 0);
    final picked = await showTimePicker(
      context: context,
      initialTime: initial,
      builder: (context, child) => MediaQuery(data: MediaQuery.of(context).copyWith(alwaysUse24HourFormat: true), child: child!),
    );
    if (picked != null) {
      setState(() => _time = '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}');
    }
  }

  void _send() {
    if (_errors().isNotEmpty) {
      setState(() => _showErrors = true);
      return;
    }
    final request = TransportRequest()
      ..service = _service
      ..pickup = _pickup.text
      ..destination = _destination.text
      ..date = _date
      ..time = _time
      ..passengers = _passengers
      ..luggage = _luggage
      ..returnTrip = _returnTrip
      ..flightNumber = _isAirport ? _flight.text : ''
      ..name = _name.text
      ..notes = _notes.text;
    openWhatsApp(context, widget.content, buildTransportMessage(request));
  }

  @override
  Widget build(BuildContext context) {
    final l = L.of(context);
    final text = Theme.of(context).textTheme;
    final c = widget.content;
    final errors = _showErrors ? formMessages(l, _errors()) : const <String, String>{};
    void refresh(String _) => _showErrors ? setState(() {}) : null;

    return Scaffold(
      appBar: AppBar(title: Text(l.transportEyebrow)),
      body: ListView(
        padding: const EdgeInsets.only(bottom: OrxSpace.s8),
        children: [
          TravelPhoto(image: c.transport.first.image, aspectRatio: 16 / 9),
          SectionHeading(eyebrow: l.transportEyebrow, title: l.transportTitle, intro: l.transportIntro),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                for (final s in c.transport)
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
                                Text(s.name, style: text.titleLarge),
                                const SizedBox(height: OrxSpace.s2),
                                Text(s.summary, style: text.bodyMedium),
                                const SizedBox(height: OrxSpace.s2),
                                for (final d in s.details) Text('•  $d', style: text.bodySmall),
                                const SizedBox(height: OrxSpace.s3),
                                OrxButton(label: l.transportRequest, variant: OrxButtonVariant.secondary, onPressed: () => _choose(s.name)),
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

          if (c.vehicles.isNotEmpty) ...[
            SectionHeading(eyebrow: l.ourVehicles, title: l.vehiclesTitle),
            TileRow(
              children: [for (final v in c.vehicles) TravelTile(image: v.image, title: v.name, summary: v.use, onTap: () => _choose(_serviceFor(v)))],
            ),
          ],

          Container(
            key: _formKey,
            child: SectionHeading(eyebrow: l.transportRequest, title: l.transportFormTitle),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: OrxSpace.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                DropdownButtonFormField<String>(
                  key: ValueKey(_service),
                  initialValue: _service,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: l.service, errorText: errors['service']),
                  items: [
                    DropdownMenuItem(value: '', child: Text(l.chooseService)),
                    for (final s in c.transport) DropdownMenuItem(value: s.name, child: Text(s.name)),
                  ],
                  onChanged: (v) => setState(() => _service = v ?? ''),
                ),
                const SizedBox(height: OrxSpace.s4),
                OrxTextField(
                  label: l.pickupLocation,
                  controller: _pickup,
                  hint: _isAirport ? l.pickupAirportHint : l.pickupHint,
                  error: errors['pickup'],
                  onChanged: refresh,
                ),
                const SizedBox(height: OrxSpace.s4),
                OrxTextField(
                  label: l.destination,
                  controller: _destination,
                  hint: l.transportDestinationHint,
                  error: errors['destination'],
                  onChanged: refresh,
                ),
                const SizedBox(height: OrxSpace.s4),
                DateField(label: l.date, value: _date, error: errors['date'], onChanged: (v) => setState(() => _date = v)),
                const SizedBox(height: OrxSpace.s4),
                InkWell(
                  onTap: _pickTime,
                  child: InputDecorator(
                    decoration: InputDecoration(labelText: l.time, helperText: l.timeHint, errorText: errors['time'], suffixIcon: const Icon(Icons.schedule)),
                    child: Text(_time.isEmpty ? l.chooseTime : _time),
                  ),
                ),
                if (_isAirport) ...[
                  const SizedBox(height: OrxSpace.s4),
                  OrxTextField(label: l.travelOptional(l.flightNumber), controller: _flight, hint: l.flightHint, helper: l.flightHelper),
                ],
                const SizedBox(height: OrxSpace.s4),
                CountField(label: l.passengers, value: _passengers, min: 1, max: 60, onChanged: (v) => setState(() => _passengers = v)),
                const SizedBox(height: OrxSpace.s4),
                Text(l.returnTrip, style: text.titleMedium),
                const SizedBox(height: OrxSpace.s2),
                Wrap(
                  spacing: OrxSpace.s2,
                  children: [
                    ChoiceChip(label: Text(l.no), selected: !_returnTrip, onSelected: (_) => setState(() => _returnTrip = false)),
                    ChoiceChip(label: Text(l.yes), selected: _returnTrip, onSelected: (_) => setState(() => _returnTrip = true)),
                  ],
                ),
                const SizedBox(height: OrxSpace.s4),
                Text(l.luggage, style: text.titleMedium),
                const SizedBox(height: OrxSpace.s2),
                Wrap(
                  spacing: OrxSpace.s2,
                  runSpacing: OrxSpace.s2,
                  children: [for (final o in c.luggage) ChoiceChip(label: Text(o), selected: _luggage == o, onSelected: (_) => setState(() => _luggage = o))],
                ),
                const SizedBox(height: OrxSpace.s4),
                OrxTextField(label: l.yourName, controller: _name, autofillHints: const [AutofillHints.name], error: errors['name'], onChanged: refresh),
                const SizedBox(height: OrxSpace.s4),
                NotesField(label: l.travelOptional(l.notes), controller: _notes, hint: l.transportNotesHint),
                const SizedBox(height: OrxSpace.s4),
                OrxButton(label: l.sendTransportRequest, icon: Icons.chat_outlined, expand: true, onPressed: _send),
                const SizedBox(height: OrxSpace.s2),
                Text(l.travelReplyNote, style: text.bodySmall),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// The transport service a vehicle belongs to, when the website names one.
  String _serviceFor(Vehicle v) => widget.content.transport.any((s) => s.name == v.service) ? v.service : _service;
}
