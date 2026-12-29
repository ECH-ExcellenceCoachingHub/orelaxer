import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../api/api_client.dart';
import 'travel_models.dart';

/// The website the travel content comes from. Override with
/// --dart-define=ORX_SITE_URL=http://10.0.2.2:3000 to use a local copy.
const siteUrlFromEnvironment = String.fromEnvironment('ORX_SITE_URL', defaultValue: 'https://www.orelaxer.com');

/// Loads the website's travel content once and keeps it for the session.
class TravelRepository {
  TravelRepository({String siteUrl = siteUrlFromEnvironment, http.Client? client})
    : _siteUrl = siteUrl.replaceAll(RegExp(r'/+$'), ''),
      _client = client ?? http.Client();

  final String _siteUrl;
  final http.Client _client;
  Future<TravelContent>? _content;

  Future<TravelContent> load({bool refresh = false}) {
    if (refresh || _content == null) {
      final f = _fetch();
      _content = f;
      // A failed load is tried again next time.
      f.then(
        (_) {},
        onError: (Object _) {
          if (identical(_content, f)) _content = null;
        },
      );
    }
    return _content!;
  }

  Future<TravelContent> _fetch() async {
    final http.Response res;
    try {
      res = await _client.get(Uri.parse('$_siteUrl/api/app/travel'), headers: {'accept': 'application/json'}).timeout(const Duration(seconds: 30));
    } catch (_) {
      throw const ApiException(0, 'Travel content could not be loaded.');
    }
    if (res.statusCode != 200) throw ApiException(res.statusCode, 'Travel content could not be loaded.');
    return TravelContent.fromJson(jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>);
  }
}
