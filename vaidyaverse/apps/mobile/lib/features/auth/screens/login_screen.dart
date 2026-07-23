import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/services/google_auth_service.dart';
import '../../../core/theme/vv_theme.dart';
import '../../../shared/widgets/vv_placeholder_screen.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _identityController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _usePhoneMode = true;
  bool _obscurePassword = true;
  String? _phoneError;
  String? _googleError;
  bool _isGoogleSigningIn = false;

  bool get _canContinue {
    if (_usePhoneMode) {
      return _identityController.text.trim().isNotEmpty;
    }

    return _identityController.text.trim().isNotEmpty &&
        _passwordController.text.trim().isNotEmpty;
  }

  @override
  void dispose() {
    _identityController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _continue() {
    if (!_canContinue) {
      return;
    }

    if (_usePhoneMode) {
      final phoneNumber = _normalizeIndianPhoneNumber(
        _identityController.text,
      );
      if (phoneNumber == null) {
        setState(() {
          _phoneError =
              'Enter a valid 10-digit Indian mobile number or +91 number.';
        });
        return;
      }

      setState(() => _phoneError = null);
      context.push('/auth/login/phone-otp', extra: phoneNumber);
      return;
    }

    context.go('/auth/role-selection');
  }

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
        title: Text('Login', style: VVTextStyles.headingMedium),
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
                  Text('Welcome back', style: VVTextStyles.displayMedium),
                  const SizedBox(height: 10),
                  Text(
                    'Sign in with phone OTP or email to continue your learning flow, verification process, and saved activity.',
                    style: VVTextStyles.bodyLarge,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            _AuthModeSwitcher(
              usePhoneMode: _usePhoneMode,
              onChanged: (usePhoneMode) {
                setState(() {
                  _usePhoneMode = usePhoneMode;
                  _identityController.clear();
                  _passwordController.clear();
                });
              },
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: VVColors.backgroundSurface,
                borderRadius: VVBorderRadius.large,
                border: Border.all(color: VVColors.border),
              ),
              child: Column(
                children: [
                  TextField(
                    controller: _identityController,
                    keyboardType: _usePhoneMode
                        ? TextInputType.phone
                        : TextInputType.emailAddress,
                    onChanged: (_) => setState(() => _phoneError = null),
                    decoration: InputDecoration(
                      labelText:
                          _usePhoneMode ? 'Phone number' : 'Email address',
                      hintText:
                          _usePhoneMode ? '9876543210' : 'Enter your email',
                      prefixText: _usePhoneMode ? '+91 ' : null,
                      errorText: _usePhoneMode ? _phoneError : null,
                    ),
                  ),
                  if (!_usePhoneMode) ...[
                    const SizedBox(height: 12),
                    TextField(
                      controller: _passwordController,
                      obscureText: _obscurePassword,
                      onChanged: (_) => setState(() {}),
                      decoration: InputDecoration(
                        labelText: 'Password',
                        hintText: 'Enter your password',
                        suffixIcon: IconButton(
                          onPressed: () {
                            setState(
                                () => _obscurePassword = !_obscurePassword);
                          },
                          icon: Icon(
                            _obscurePassword
                                ? Icons.visibility_off_outlined
                                : Icons.visibility_outlined,
                          ),
                        ),
                      ),
                    ),
                  ],
                  const SizedBox(height: 16),
                  ElevatedButton(
                    onPressed: _canContinue ? _continue : null,
                    child: Text(
                      _usePhoneMode
                          ? 'Continue with OTP'
                          : 'Continue with email',
                    ),
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton.icon(
                    onPressed: _isGoogleSigningIn ? null : _continueWithGoogle,
                    icon: const Icon(Icons.account_circle_outlined),
                    label: Text(
                      _isGoogleSigningIn
                          ? 'Connecting to Google...'
                          : 'Continue with Google',
                    ),
                  ),
                  if (_googleError != null) ...[
                    const SizedBox(height: 10),
                    Text(
                      _googleError!,
                      textAlign: TextAlign.center,
                      style: VVTextStyles.bodySmall.copyWith(
                        color: VVColors.error,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 16),
            const VVDisclaimerCard(),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: VVColors.backgroundSurface,
                borderRadius: VVBorderRadius.medium,
                border: Border.all(color: VVColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Public access is still available',
                      style: VVTextStyles.labelLarge),
                  const SizedBox(height: 6),
                  Text(
                    'Home, Explore, Search, public posts, and doctor profiles can be browsed before login. Active features unlock after account and verification steps.',
                    style: VVTextStyles.bodySmall,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () => context.go('/home'),
              child: const Text('Continue browsing'),
            ),
            TextButton(
              onPressed: () => context.go('/auth/signup'),
              child: const Text('Create account'),
            ),
          ],
        ),
      ),
    );
  }
}

String? _normalizeIndianPhoneNumber(String input) {
  final digits = input.replaceAll(RegExp(r'\D'), '');
  final localNumber = digits.length == 12 && digits.startsWith('91')
      ? digits.substring(2)
      : digits;

  if (localNumber.length != 10 ||
      !RegExp(r'^[6-9]\d{9}$').hasMatch(localNumber)) {
    return null;
  }

  return '+91$localNumber';
}

class _AuthModeSwitcher extends StatelessWidget {
  const _AuthModeSwitcher({
    required this.usePhoneMode,
    required this.onChanged,
  });

  final bool usePhoneMode;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.pill,
        border: Border.all(color: VVColors.border),
      ),
      child: Row(
        children: [
          _ModeButton(
            label: 'Phone OTP',
            isSelected: usePhoneMode,
            onTap: () => onChanged(true),
          ),
          _ModeButton(
            label: 'Email',
            isSelected: !usePhoneMode,
            onTap: () => onChanged(false),
          ),
        ],
      ),
    );
  }
}

class _ModeButton extends StatelessWidget {
  const _ModeButton({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 180),
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            color: isSelected
                ? VVColors.accentTeal.withValues(alpha: 0.12)
                : Colors.transparent,
            borderRadius: VVBorderRadius.pill,
          ),
          child: Center(
            child: Text(
              label,
              style: VVTextStyles.labelLarge.copyWith(
                color:
                    isSelected ? VVColors.accentTeal : VVColors.textSecondary,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
