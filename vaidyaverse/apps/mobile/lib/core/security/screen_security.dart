import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Applies Android FLAG_SECURE to reduce system screenshots and screen recording.
/// This cannot prevent external cameras from recording the screen.
class ScreenSecurity {
  static const _channel = MethodChannel('vaidyaverse/screen_security');

  static bool _warningShown = false;

  static Future<void> enableSecureMode() async {
    try {
      await _channel.invokeMethod('enableSecureMode');
    } catch (_) {
      // Platform may not support this in every debug environment.
    }
  }

  static Future<void> disableSecureMode() async {
    try {
      await _channel.invokeMethod('disableSecureMode');
    } catch (_) {}
  }

  static void showRedistributionWarningIfNeeded(
    ScaffoldMessengerState? scaffoldMessenger,
  ) {
    if (_warningShown || scaffoldMessenger == null) {
      return;
    }

    _warningShown = true;
    scaffoldMessenger.showSnackBar(
      const SnackBar(
        content: Text(
          'Copying, recording, or redistributing medical content from VaidyaVerse is strictly prohibited.',
        ),
      ),
    );
  }
}
