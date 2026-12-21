/// Money is whole Rwandan francs (int). Display: currency first, comma thousands, no decimals.
String formatRwf(int amount) {
  final digits = amount.abs().toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
  return '${amount < 0 ? '−' : ''}RWF $digits';
}
