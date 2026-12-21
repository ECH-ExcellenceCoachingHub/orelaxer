/// ORELAXER design system for Flutter: the customer app and the driver app share it.
///
/// Wrap the app in `MaterialApp(theme: orxTheme())`. Screens read colours and text styles from
/// `Theme.of(context)`, `OrxStatusColors.of(context)` and `OrxTypography.of(context)`; never literals.
/// AppBar, TabBar, DataTable, NavigationBar, sheets and dialogs are styled through the theme,
/// so use the Material widgets directly.
library;

export 'src/generated/orx_statuses.g.dart';
export 'src/generated/orx_tokens.g.dart';
export 'src/money.dart';
export 'src/theme/orx_status_colors.dart';
export 'src/theme/orx_theme.dart';
export 'src/widgets/cards.dart';
export 'src/widgets/controls.dart';
export 'src/widgets/feedback.dart';
export 'src/widgets/schedule.dart';
export 'src/widgets/status.dart';
