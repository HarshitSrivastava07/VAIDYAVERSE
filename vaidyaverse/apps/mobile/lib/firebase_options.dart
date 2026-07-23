import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart'
    show defaultTargetPlatform, kIsWeb, TargetPlatform;

class DefaultFirebaseOptions {
  static bool get isSupportedPlatform {
    if (kIsWeb) {
      return true;
    }

    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return true;
      default:
        return false;
    }
  }

  static bool get isConfigured {
    const placeholderValues = [
      'replace-with-firebase-api-key',
      'replace-with-firebase-web-app-id',
      'replace-with-firebase-android-app-id',
      'replace-with-sender-id',
      'replace-with-project-id',
    ];

    bool isPlatformConfigured(FirebaseOptions options) {
      return !placeholderValues.contains(options.apiKey) &&
          !placeholderValues.contains(options.appId) &&
          !placeholderValues.contains(options.messagingSenderId) &&
          !placeholderValues.contains(options.projectId);
    }

    if (!isSupportedPlatform) {
      return false;
    }

    if (kIsWeb) {
      return isPlatformConfigured(web);
    }

    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return isPlatformConfigured(android);
      default:
        return false;
    }
  }

  static FirebaseOptions get currentPlatform {
    if (!isSupportedPlatform) {
      throw UnsupportedError(
        'DefaultFirebaseOptions are not configured for '
        '$defaultTargetPlatform.',
      );
    }

    if (kIsWeb) {
      return web;
    }

    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        return android;
      default:
        throw UnsupportedError(
          'DefaultFirebaseOptions are not configured for '
          '$defaultTargetPlatform.',
        );
    }
  }

  static const FirebaseOptions web = FirebaseOptions(
    apiKey: 'replace-with-firebase-api-key',
    appId: 'replace-with-firebase-web-app-id',
    messagingSenderId: 'replace-with-sender-id',
    projectId: 'replace-with-project-id',
    authDomain: 'replace-with-project-id.firebaseapp.com',
    storageBucket: 'replace-with-project-id.appspot.com',
  );

  static const FirebaseOptions android = FirebaseOptions(
    apiKey: 'replace-with-firebase-api-key',
    appId: 'replace-with-firebase-android-app-id',
    messagingSenderId: 'replace-with-sender-id',
    projectId: 'replace-with-project-id',
    storageBucket: 'replace-with-project-id.appspot.com',
  );
}
