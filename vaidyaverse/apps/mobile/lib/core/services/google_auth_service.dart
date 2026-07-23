import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:google_sign_in/google_sign_in.dart';

class GoogleAuthService {
  GoogleAuthService._();

  static final GoogleSignIn _googleSignIn = GoogleSignIn(
    scopes: const ['email', 'profile'],
  );

  static bool get isSupported =>
      kIsWeb || defaultTargetPlatform == TargetPlatform.android;

  static Future<UserCredential?> signIn(FirebaseAuth auth) async {
    if (!isSupported) {
      throw const GoogleAuthFlowException(
        'Google Sign-In is supported in the Android and web apps, not the Windows desktop build.',
      );
    }

    if (kIsWeb) {
      final provider = GoogleAuthProvider()
        ..addScope('email')
        ..addScope('profile');
      return auth.signInWithPopup(provider);
    }

    final googleUser = await _googleSignIn.signIn();
    if (googleUser == null) {
      return null;
    }

    final googleAuth = await googleUser.authentication;
    if (googleAuth.idToken == null) {
      throw const GoogleAuthFlowException(
        'Google did not return an ID token. Check the Firebase Android OAuth configuration.',
      );
    }

    final credential = GoogleAuthProvider.credential(
      accessToken: googleAuth.accessToken,
      idToken: googleAuth.idToken,
    );
    return auth.signInWithCredential(credential);
  }

  static String errorMessage(Object error) {
    if (error is GoogleAuthFlowException) {
      return error.message;
    }

    if (error is FirebaseAuthException) {
      switch (error.code) {
        case 'account-exists-with-different-credential':
          return 'This email already uses another sign-in method.';
        case 'operation-not-allowed':
          return 'Google Sign-In is not enabled in Firebase Authentication.';
        case 'network-request-failed':
          return 'A network error prevented Google Sign-In.';
        case 'popup-closed-by-user':
        case 'cancelled-popup-request':
          return 'Google Sign-In was cancelled.';
        case 'unauthorized-domain':
          return 'This web domain is not authorized in Firebase Authentication.';
        default:
          return error.message ?? 'Google Sign-In failed.';
      }
    }

    if (error is PlatformException) {
      final details = '${error.message ?? ''} ${error.details ?? ''}';
      if (error.code == 'sign_in_failed' &&
          (details.contains('ApiException: 10') ||
              details.contains('DEVELOPER_ERROR'))) {
        return 'Google Sign-In is not configured for this Android build. Add the SHA-1 and SHA-256 fingerprints in Firebase, then download a new google-services.json.';
      }
      if (error.code == 'network_error') {
        return 'A network error prevented Google Sign-In.';
      }
      return error.message ?? 'Google Sign-In failed (${error.code}).';
    }

    return 'Google Sign-In failed. Check the Firebase OAuth configuration.';
  }
}

class GoogleAuthFlowException implements Exception {
  const GoogleAuthFlowException(this.message);

  final String message;
}
