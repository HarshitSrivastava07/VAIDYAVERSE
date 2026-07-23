import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/services/google_auth_service.dart';
import '../../../core/theme/vv_theme.dart';
import '../../../shared/widgets/vv_placeholder_screen.dart';

class SignupScreen extends ConsumerStatefulWidget {
  const SignupScreen({super.key});

  @override
  ConsumerState<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends ConsumerState<SignupScreen> {
  bool _isGoogleSigningIn = false;
  String? _googleError;

  Future<void> _continueWithGoogle() async {
    if (_isGoogleSigningIn) {
      return;
    }

    final auth = ref.read(firebaseAuthProvider);
    if (auth == null) {
      setState(() {
        _googleError =
            'Firebase is not configured. Add the Firebase project files before using Google Sign-In.';
      });
      return;
    }

    setState(() {
      _isGoogleSigningIn = true;
      _googleError = null;
    });

    try {
      final userCredential = await GoogleAuthService.signIn(auth);
      if (!mounted) {
        return;
      }

      if (userCredential == null) {
        setState(() => _isGoogleSigningIn = false);
        return;
      }

      final isNewUser = userCredential.additionalUserInfo?.isNewUser ?? false;
      context.go(isNewUser ? '/auth/role-selection' : '/home');
    } catch (error) {
      if (mounted) {
        setState(() {
          _isGoogleSigningIn = false;
          _googleError = GoogleAuthService.errorMessage(error);
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Create Account', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: VVGradients.cardGlass,
                borderRadius: VVBorderRadius.xlarge,
                border: Border.all(color: VVColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Get Started with VaidyaVerse',
                      style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Choose your sign-in method, role, preferred language, and verification path before active features unlock.',
                    style: VVTextStyles.bodyMedium,
                  ),
                  const SizedBox(height: 16),
                  const VVDisclaimerCard(),
                ],
              ),
            ),
            const SizedBox(height: 18),
            Text('Choose Sign-In Method', style: VVTextStyles.headingSmall),
            const SizedBox(height: 10),
            _AuthOptionTile(
              icon: Icons.sms_outlined,
              title: 'Phone OTP',
              subtitle:
                  'Best for India-first launch and identity-linked verification.',
              onTap: () => context.go('/auth/role-selection'),
            ),
            _AuthOptionTile(
              icon: Icons.mail_outline,
              title: 'Email and Password',
              subtitle:
                  'Good for students and doctors using academic or clinic email IDs.',
              onTap: () => context.go('/auth/role-selection'),
            ),
            _AuthOptionTile(
              icon: Icons.account_circle_outlined,
              title: 'Google Sign-In',
              subtitle:
                  'Fast account creation with Google and later verification steps.',
              onTap: _isGoogleSigningIn ? null : _continueWithGoogle,
            ),
            if (_isGoogleSigningIn)
              const Padding(
                padding: EdgeInsets.only(bottom: 12),
                child: LinearProgressIndicator(),
              ),
            if (_googleError != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Text(
                  _googleError!,
                  style: VVTextStyles.bodySmall.copyWith(
                    color: VVColors.error,
                  ),
                ),
              ),
            const SizedBox(height: 18),
            Text('What Happens Next', style: VVTextStyles.headingSmall),
            const SizedBox(height: 10),
            const VVFeatureTile(
              icon: Icons.switch_account_outlined,
              title: 'Select student or doctor role',
              subtitle:
                  'Students unlock quiz, comments, and saved posts after verification. Doctors need manual approval before posting.',
            ),
            const VVFeatureTile(
              icon: Icons.badge_outlined,
              title: 'Submit verification details',
              subtitle:
                  'Student ID, course, and year are required for learners. Doctors need qualification and registration proof.',
            ),
            const VVFeatureTile(
              icon: Icons.health_and_safety_outlined,
              title: 'Accept disclaimer and privacy rules',
              subtitle:
                  'Educational-use consent and patient privacy responsibility stay visible throughout the product.',
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () => context.go('/auth/login'),
              child: const Text('Already have an account? Login'),
            ),
          ],
        ),
      ),
    );
  }
}

class _AuthOptionTile extends StatelessWidget {
  const _AuthOptionTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.large,
        border: Border.all(color: VVColors.border),
      ),
      child: ListTile(
        onTap: onTap,
        leading: Container(
          width: 42,
          height: 42,
          decoration: BoxDecoration(
            color: VVColors.accentTeal.withValues(alpha: 0.12),
            borderRadius: VVBorderRadius.medium,
          ),
          child: Icon(icon, color: VVColors.accentTeal),
        ),
        title: Text(title, style: VVTextStyles.labelLarge),
        subtitle: Text(subtitle, style: VVTextStyles.bodySmall),
        trailing:
            const Icon(Icons.chevron_right, color: VVColors.textSecondary),
      ),
    );
  }
}
