import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:vaidyaverse/core/localization/vv_localizations.dart';

void main() {
  group('VVLocalizations', () {
    test('resolves unsupported locales to English fallback', () {
      expect(
        VVLocalizations.resolveSupportedLocale(const Locale('fr', 'FR')),
        VVLocalizations.fallbackLocale,
      );
      expect(
        VVLocalizations.resolveSupportedLocale(null),
        VVLocalizations.fallbackLocale,
      );
    });

    test('normalizes supported locale variants', () {
      expect(
        VVLocalizations.resolveSupportedLocale(const Locale('hi', 'IN')),
        const Locale('hi'),
      );
    });

    test('returns translated disclaimer strings', () {
      expect(
        const VVLocalizations(Locale('en')).healthDisclaimer,
        contains('Ayurveda education'),
      );
      expect(
        const VVLocalizations(Locale('hi')).healthDisclaimer,
        contains('आयुर्वेद शिक्षा'),
      );
    });

    test('delegate loads a normalized supported locale', () async {
      final loadedLocalizations =
          await VVLocalizations.delegate.load(const Locale('hi', 'IN'));

      expect(loadedLocalizations.locale, const Locale('hi'));
      expect(loadedLocalizations.appName, 'VaidyaVerse');
    });
  });
}
