import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get_it/get_it.dart';
import 'package:vaidyaverse/core/di/service_locator.dart';

void main() {
  late GetIt locator;

  setUp(() {
    locator = GetIt.asNewInstance();
  });

  tearDown(() async {
    await locator.reset();
  });

  test('registers core application dependencies', () async {
    await setupServiceLocator(locator: locator);

    expect(
      locator<String>(instanceName: appNameInstanceName),
      appName,
    );
    expect(locator.isRegistered<Dio>(), isTrue);
    expect(locator.isRegistered<FlutterSecureStorage>(), isTrue);
  });

  test('can be initialized more than once', () async {
    await setupServiceLocator(locator: locator);
    await setupServiceLocator(locator: locator);

    expect(
      locator<String>(instanceName: appNameInstanceName),
      appName,
    );
  });
}
