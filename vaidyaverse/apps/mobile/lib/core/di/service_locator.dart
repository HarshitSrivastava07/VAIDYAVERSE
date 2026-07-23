import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:dio/dio.dart';
import 'package:firebase_analytics/firebase_analytics.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:get_it/get_it.dart';

final serviceLocator = GetIt.instance;

const appNameInstanceName = 'appName';
const appName = 'VaidyaVerse';

Future<void> setupServiceLocator({GetIt? locator}) async {
  final target = locator ?? serviceLocator;

  _registerAppDependencies(target);
  _registerFirebaseDependencies(target);

  await target.allReady();
}

void _registerAppDependencies(GetIt target) {
  if (!target.isRegistered<String>(instanceName: appNameInstanceName)) {
    target.registerSingleton<String>(
      appName,
      instanceName: appNameInstanceName,
    );
  }

  if (!target.isRegistered<Dio>()) {
    target.registerLazySingleton<Dio>(Dio.new);
  }

  if (!target.isRegistered<FlutterSecureStorage>()) {
    target.registerLazySingleton<FlutterSecureStorage>(
      FlutterSecureStorage.new,
    );
  }
}

void _registerFirebaseDependencies(GetIt target) {
  if (Firebase.apps.isEmpty) {
    return;
  }

  if (!target.isRegistered<FirebaseAuth>()) {
    target.registerLazySingleton<FirebaseAuth>(() => FirebaseAuth.instance);
  }

  if (!target.isRegistered<FirebaseFirestore>()) {
    target.registerLazySingleton<FirebaseFirestore>(
      () => FirebaseFirestore.instance,
    );
  }

  if (!target.isRegistered<FirebaseStorage>()) {
    target.registerLazySingleton<FirebaseStorage>(
      () => FirebaseStorage.instance,
    );
  }

  if (_supportsFirebaseMessaging && !target.isRegistered<FirebaseMessaging>()) {
    target.registerLazySingleton<FirebaseMessaging>(
      () => FirebaseMessaging.instance,
    );
  }

  if (_supportsFirebaseAnalytics && !target.isRegistered<FirebaseAnalytics>()) {
    target.registerLazySingleton<FirebaseAnalytics>(
      () => FirebaseAnalytics.instance,
    );
  }
}

bool get _supportsFirebaseMessaging {
  if (kIsWeb) {
    return false;
  }

  switch (defaultTargetPlatform) {
    case TargetPlatform.android:
    case TargetPlatform.iOS:
    case TargetPlatform.macOS:
      return true;
    default:
      return false;
  }
}

bool get _supportsFirebaseAnalytics {
  if (kIsWeb) {
    return true;
  }

  switch (defaultTargetPlatform) {
    case TargetPlatform.android:
    case TargetPlatform.iOS:
    case TargetPlatform.macOS:
      return true;
    default:
      return false;
  }
}
