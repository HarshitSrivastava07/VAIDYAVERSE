import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:vaidyaverse/firebase_options.dart';

import 'core/theme/vv_theme.dart';
import 'core/router/vv_router.dart';
import 'core/security/screen_security.dart';
import 'core/di/service_locator.dart';
import 'core/localization/vv_localizations.dart';
import 'core/providers/app_preferences_provider.dart';

// Background FCM handler
@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await _initializeFirebaseIfConfigured();
}

Future<void> _initializeFirebaseIfConfigured() async {
  if (!DefaultFirebaseOptions.isConfigured || Firebase.apps.isNotEmpty) {
    return;
  }

  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
}

bool get _supportsSecureModePlatform {
  if (kIsWeb) {
    return false;
  }

  switch (defaultTargetPlatform) {
    case TargetPlatform.android:
      return true;
    default:
      return false;
  }
}

bool get _supportsMobileSystemChrome {
  if (kIsWeb) {
    return false;
  }

  switch (defaultTargetPlatform) {
    case TargetPlatform.android:
    case TargetPlatform.iOS:
      return true;
    default:
      return false;
  }
}

bool get _supportsFirebaseMessagingPlatform {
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

void _logStartupFailure(String step, Object error, StackTrace stackTrace) {
  debugPrint('Startup step failed: $step');
  debugPrint('Error: $error');
  debugPrintStack(stackTrace: stackTrace);
}

Future<void> _configureSystemChrome() async {
  if (!_supportsMobileSystemChrome) {
    return;
  }

  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
    DeviceOrientation.portraitDown,
  ]);

  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      statusBarBrightness: Brightness.dark,
      systemNavigationBarColor: Color(0xFF050D1A),
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );
}

Future<void> main() async {
  final binding = WidgetsFlutterBinding.ensureInitialized();

  FlutterError.onError = (details) {
    FlutterError.presentError(details);
    debugPrint('Flutter framework error: ${details.exceptionAsString()}');
  };

  binding.platformDispatcher.onError = (error, stack) {
    debugPrint('Unhandled platform error: $error');
    debugPrintStack(stackTrace: stack);
    return true;
  };

  if (DefaultFirebaseOptions.isConfigured) {
    try {
      await _initializeFirebaseIfConfigured();

      if (_supportsFirebaseMessagingPlatform) {
        // Set background FCM handler
        FirebaseMessaging.onBackgroundMessage(
          _firebaseMessagingBackgroundHandler,
        );
      }
    } catch (error, stackTrace) {
      _logStartupFailure('firebase initialization', error, stackTrace);
    }
  }

  // Initialize service locator (dependency injection)
  await setupServiceLocator();

  try {
    await _configureSystemChrome();
  } catch (error, stackTrace) {
    _logStartupFailure('system chrome configuration', error, stackTrace);
  }

  runApp(
    const ProviderScope(
      child: VaidyaVerseApp(),
    ),
  );
}

class VaidyaVerseApp extends ConsumerStatefulWidget {
  const VaidyaVerseApp({super.key});

  @override
  ConsumerState<VaidyaVerseApp> createState() => _VaidyaVerseAppState();
}

class _VaidyaVerseAppState extends ConsumerState<VaidyaVerseApp>
    with WidgetsBindingObserver {
  final GlobalKey<ScaffoldMessengerState> _scaffoldMessengerKey =
      GlobalKey<ScaffoldMessengerState>();
  StreamSubscription<RemoteMessage>? _foregroundMessageSubscription;
  StreamSubscription<RemoteMessage>? _messageOpenedAppSubscription;
  bool _fcmInitialized = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);

    if (_supportsSecureModePlatform) {
      // Apply FLAG_SECURE on supported platforms.
      unawaited(ScreenSecurity.enableSecureMode());
    }

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) {
        return;
      }

      ScreenSecurity.showRedistributionWarningIfNeeded(
        _scaffoldMessengerKey.currentState,
      );
    });

    // Setup FCM
    unawaited(_setupFCM());
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _foregroundMessageSubscription?.cancel();
    _messageOpenedAppSubscription?.cancel();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      if (_supportsSecureModePlatform) {
        // Re-enforce secure mode on supported platforms.
        unawaited(ScreenSecurity.enableSecureMode());
      }

      if (!mounted) {
        return;
      }

      // Show content redistribution warning
      ScreenSecurity.showRedistributionWarningIfNeeded(
        _scaffoldMessengerKey.currentState,
      );
    } else if (state == AppLifecycleState.detached) {
      _foregroundMessageSubscription?.cancel();
      _foregroundMessageSubscription = null;
      _messageOpenedAppSubscription?.cancel();
      _messageOpenedAppSubscription = null;
      _fcmInitialized = false;
    }
  }

  Future<void> _setupFCM() async {
    if (!DefaultFirebaseOptions.isConfigured ||
        !_supportsFirebaseMessagingPlatform ||
        _fcmInitialized) {
      return;
    }

    try {
      final messaging = serviceLocator.isRegistered<FirebaseMessaging>()
          ? serviceLocator<FirebaseMessaging>()
          : FirebaseMessaging.instance;

      // Request permission.
      await messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
      );

      if (!mounted) {
        return;
      }

      // Handle foreground messages.
      _foregroundMessageSubscription = FirebaseMessaging.onMessage.listen(
        (RemoteMessage message) {
          // Show in-app notification.
        },
      );

      // Handle notification tap (app in background).
      _messageOpenedAppSubscription =
          FirebaseMessaging.onMessageOpenedApp.listen((RemoteMessage message) {
        // Navigate to relevant screen.
      });

      // Handle notification tap when app launches from a terminated state.
      await messaging.getInitialMessage();
      _fcmInitialized = true;
    } catch (error, stackTrace) {
      _logStartupFailure('firebase messaging setup', error, stackTrace);
    }
  }

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeModeProvider);
    final locale = ref.watch(localeProvider);
    final router = ref.watch(routerProvider);

    return MaterialApp.router(
      onGenerateTitle: (context) => VVLocalizations.of(context).appName,
      debugShowCheckedModeBanner: false,
      scaffoldMessengerKey: _scaffoldMessengerKey,

      // Theme
      theme: VVTheme.light,
      darkTheme: VVTheme.dark,
      themeMode: themeMode,

      // Routing
      routerConfig: router,

      // Localization
      locale: locale,
      supportedLocales: VVLocalizations.supportedLocales,
      localeResolutionCallback: (requestedLocale, supportedLocales) {
        return VVLocalizations.resolveSupportedLocale(requestedLocale);
      },
      localizationsDelegates: const [
        VVLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
    );
  }
}
