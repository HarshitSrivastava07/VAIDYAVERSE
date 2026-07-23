import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

class VVLocalizations {
  const VVLocalizations(this.locale);

  static const Locale fallbackLocale = Locale('en');
  static const List<Locale> supportedLocales = [
    Locale('en'),
    Locale('hi'),
  ];
  static const VVLocalizationsDelegate delegate = VVLocalizationsDelegate();

  static const Map<String, Map<String, String>> _localizedValues = {
    'en': {
      'appName': 'VaidyaVerse',
      'healthDisclaimer':
          'This app is for Ayurveda education and case discussion only. It is not a replacement for personal medical consultation, diagnosis, prescription, or emergency care.',
    },
    'hi': {
      'appName': 'VaidyaVerse',
      'healthDisclaimer':
          'यह ऐप केवल आयुर्वेद शिक्षा और केस चर्चा के लिए है। यह व्यक्तिगत चिकित्सकीय परामर्श, निदान, प्रिस्क्रिप्शन या आपातकालीन देखभाल का विकल्प नहीं है।',
    },
  };

  final Locale locale;

  static VVLocalizations of(BuildContext context) {
    final localizations = Localizations.of<VVLocalizations>(
      context,
      VVLocalizations,
    );

    assert(
      localizations != null,
      'VVLocalizations not found in the widget tree. Add '
      'VVLocalizations.delegate to localizationsDelegates.',
    );

    return localizations ?? const VVLocalizations(fallbackLocale);
  }

  static bool isSupported(Locale locale) {
    return supportedLocales.any(
      (supportedLocale) => supportedLocale.languageCode == locale.languageCode,
    );
  }

  static Locale resolveSupportedLocale(Locale? locale) {
    if (locale == null) {
      return fallbackLocale;
    }

    return supportedLocales.firstWhere(
      (supportedLocale) => supportedLocale.languageCode == locale.languageCode,
      orElse: () => fallbackLocale,
    );
  }

  String get appName => _value('appName');
  String get healthDisclaimer => _value('healthDisclaimer');

  String _value(String key) {
    final normalizedLocale = resolveSupportedLocale(locale);
    final localizedValues = _localizedValues[normalizedLocale.languageCode] ??
        _localizedValues[fallbackLocale.languageCode]!;

    return localizedValues[key] ??
        _localizedValues[fallbackLocale.languageCode]![key]!;
  }
}

class VVLocalizationsDelegate extends LocalizationsDelegate<VVLocalizations> {
  const VVLocalizationsDelegate();

  @override
  bool isSupported(Locale locale) => VVLocalizations.isSupported(locale);

  @override
  Future<VVLocalizations> load(Locale locale) {
    return SynchronousFuture<VVLocalizations>(
      VVLocalizations(VVLocalizations.resolveSupportedLocale(locale)),
    );
  }

  @override
  bool shouldReload(VVLocalizationsDelegate old) => false;
}
