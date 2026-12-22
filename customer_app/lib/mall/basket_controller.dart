import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../api/models.dart';

/// The signed-in customer's basket. Quantity changes show at once and are
/// replaced by the API's basket when it answers; a failed change rolls back.
class BasketController extends ChangeNotifier {
  BasketController(this.api) {
    api.session.addListener(_onSession);
    _onSession();
  }

  final ApiClient api;
  Basket _basket = Basket.empty;
  final _pending = <String, int>{};
  final _seq = <String, int>{};
  bool loading = false;
  Object? error;
  bool _wasSignedIn = false;

  Basket get basket => _basket;

  int quantityOf(String productId) => _pending[productId] ?? _basket.quantityOf(productId);

  /// Item count including changes still on their way.
  int get itemCount {
    var n = _basket.itemCount;
    _pending.forEach((id, q) => n += q - _basket.quantityOf(id));
    return n;
  }

  void _onSession() {
    final signedIn = api.session.signedIn;
    if (signedIn && !_wasSignedIn) load();
    if (!signedIn && _wasSignedIn) {
      _basket = Basket.empty;
      _pending.clear();
      notifyListeners();
    }
    _wasSignedIn = signedIn;
  }

  Future<void> load() async {
    if (!api.session.signedIn) return;
    loading = true;
    error = null;
    notifyListeners();
    try {
      _basket = await api.basket();
    } on SignedOutException {
      _basket = Basket.empty;
    } catch (e) {
      error = e;
    } finally {
      loading = false;
      notifyListeners();
    }
  }

  /// Throws [SignedOutException] or [ApiException]; the screen says what went wrong.
  Future<void> setQuantity(String productId, int quantity) async {
    final seq = (_seq[productId] ?? 0) + 1;
    _seq[productId] = seq;
    _pending[productId] = quantity;
    notifyListeners();
    try {
      final next = await api.setQuantity(productId, quantity);
      _basket = next;
      if (_seq[productId] == seq) _pending.remove(productId);
    } catch (_) {
      if (_seq[productId] == seq) _pending.remove(productId);
      rethrow;
    } finally {
      notifyListeners();
    }
  }

  /// After checkout the API has emptied the basket.
  void clearLocal() {
    _basket = Basket.empty;
    _pending.clear();
    notifyListeners();
  }

  @override
  void dispose() {
    api.session.removeListener(_onSession);
    super.dispose();
  }
}
