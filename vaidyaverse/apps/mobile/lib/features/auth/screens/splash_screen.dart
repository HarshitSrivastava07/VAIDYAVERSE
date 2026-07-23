import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/theme/vv_theme.dart';
import '../../../shared/widgets/vv_placeholder_screen.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  @override
  void initState() {
    super.initState();
    Future<void>.delayed(const Duration(milliseconds: 700), () async {
      if (!mounted) {
        return;
      }

      final isAuthenticated = await _resolveAuthenticationState();

      if (!mounted) {
        return;
      }

      context.go(isAuthenticated ? '/home' : '/onboarding');
    });
  }

  Future<bool> _resolveAuthenticationState() async {
    try {
      final user = await ref.read(authStateProvider.future);
      return user != null;
    } catch (_) {
      return false;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      body: SafeArea(
        child: Padding(
          padding: VVSpacing.screenPadding,
          child: Column(
            children: [
              const Spacer(),
              Container(
                width: 92,
                height: 92,
                decoration: BoxDecoration(
                  gradient: VVGradients.teal,
                  borderRadius: VVBorderRadius.xlarge,
                ),
                child: const Icon(
                  Icons.local_hospital_outlined,
                  color: VVColors.backgroundPrimary,
                  size: 42,
                ),
              ),
              const SizedBox(height: 20),
              Text('VaidyaVerse', style: VVTextStyles.displayMedium),
              const SizedBox(height: 8),
              Text(
                'Learn Ayurveda from verified doctors',
                style: VVTextStyles.bodyMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 20),
              const SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(
                  strokeWidth: 2.5,
                  valueColor:
                      AlwaysStoppedAnimation<Color>(VVColors.accentTeal),
                ),
              ),
              const Spacer(),
              const VVDisclaimerCard(),
            ],
          ),
        ),
      ),
    );
  }
}
