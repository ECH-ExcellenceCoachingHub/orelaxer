import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';

import '../api/models.dart';

enum LocationAccess { granted, denied, deniedForever, serviceOff }

/// Text of the Android notification that keeps tracking alive with the screen off.
typedef TrackingNotice = ({String title, String text});

/// Where GPS fixes come from: the phone, or a fake in tests.
abstract interface class LocationSource {
  Future<LocationAccess> requestAccess();
  Stream<GpsFix> watch(TrackingNotice notice);
  Future<void> openSettings(LocationAccess access);
}

/// The phone's GPS through geolocator. On Android a foreground service keeps
/// fixes coming while the app is in the background; on iOS the blue
/// location indicator shows instead.
class DeviceLocationSource implements LocationSource {
  const DeviceLocationSource();

  /// Fewer points when standing still; a moving car still reports every few seconds.
  static const _distanceFilterM = 15;

  @override
  Future<LocationAccess> requestAccess() async {
    if (!await Geolocator.isLocationServiceEnabled()) return LocationAccess.serviceOff;
    var p = await Geolocator.checkPermission();
    if (p == LocationPermission.denied) p = await Geolocator.requestPermission();
    return switch (p) {
      LocationPermission.always || LocationPermission.whileInUse => LocationAccess.granted,
      LocationPermission.deniedForever => LocationAccess.deniedForever,
      _ => LocationAccess.denied,
    };
  }

  @override
  Stream<GpsFix> watch(TrackingNotice notice) {
    final LocationSettings settings = switch (defaultTargetPlatform) {
      TargetPlatform.android => AndroidSettings(
          accuracy: LocationAccuracy.high,
          distanceFilter: _distanceFilterM,
          intervalDuration: const Duration(seconds: 10),
          foregroundNotificationConfig: ForegroundNotificationConfig(
            notificationTitle: notice.title,
            notificationText: notice.text,
            notificationChannelName: notice.title,
            enableWakeLock: true,
            setOngoing: true,
          ),
        ),
      TargetPlatform.iOS => AppleSettings(
          accuracy: LocationAccuracy.high,
          distanceFilter: _distanceFilterM,
          activityType: ActivityType.automotiveNavigation,
          pauseLocationUpdatesAutomatically: false,
          showBackgroundLocationIndicator: true,
          allowBackgroundLocationUpdates: true,
        ),
      _ => const LocationSettings(accuracy: LocationAccuracy.high, distanceFilter: _distanceFilterM),
    };
    return Geolocator.getPositionStream(locationSettings: settings).map(
      (p) => GpsFix(lat: p.latitude, lng: p.longitude, accuracyM: p.accuracy, recordedAt: p.timestamp.toUtc()),
    );
  }

  @override
  Future<void> openSettings(LocationAccess access) async {
    if (access == LocationAccess.serviceOff) {
      await Geolocator.openLocationSettings();
    } else {
      await Geolocator.openAppSettings();
    }
  }
}
