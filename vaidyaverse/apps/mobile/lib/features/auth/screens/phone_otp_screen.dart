import 'dart:async';

import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/auth_provider.dart';
import '../../../core/theme/vv_theme.dart';

class PhoneOtpScreen extends ConsumerStatefulWidget {
  const PhoneOtpScreen({super.key, required this.phoneNumber});

  final String phoneNumber;

  @override
  ConsumerState<PhoneOtpScreen> createState() => _PhoneOtpScreenState();
}

class _PhoneOtpScreenState extends ConsumerState<PhoneOtpScreen> {
  final _otpController = TextEditingController();
  Timer? _timer;
  ConfirmationResult? _webConfirmation;
  String? _verificationId;
  int? _resendToken;
  int _secondsRemaining = 0;
  bool _isSending = false;
  bool _isVerifying = false;
  String? _errorMessage;

  bool get _canContinue =>
      _otpController.text.trim().length == 6 &&
      (_verificationId != null || _webConfirmation != null) &&
      !_isVerifying;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _sendCode());
  }

  @override
  void dispose() {
    _timer?.cancel();
    _otpController.dispose();
    super.dispose();
  }

  void _startTimer() {
    _timer?.cancel();
    setState(() => _secondsRemaining = 60);
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }

      if (_secondsRemaining == 0) {
        timer.cancel();
        return;
      }

      setState(() => _secondsRemaining -= 1);
    });
  }

  bool get _supportsPhoneAuth =>
      kIsWeb || defaultTargetPlatform == TargetPlatform.android;

  Future<void> _sendCode({bool resend = false}) async {
    if (_isSending) {
      return;
    }

    if (!_supportsPhoneAuth) {
      setState(() {
        _errorMessage =
            'Phone OTP is supported in the Android app. Run VaidyaVerse on an Android device or emulator to test it.';
      });
      return;
    }

    final auth = ref.read(firebaseAuthProvider);
    if (auth == null) {
      setState(() {
        _errorMessage =
            'Firebase is not configured. Add the Firebase project configuration and enable Phone authentication before requesting an OTP.';
      });
      return;
    }

    setState(() {
      _isSending = true;
      _errorMessage = null;
    });

    try {
      if (kIsWeb) {
        final confirmation = await auth.signInWithPhoneNumber(
          widget.phoneNumber,
        );
        if (!mounted) {
          return;
        }
        setState(() {
          _webConfirmation = confirmation;
          _isSending = false;
        });
        _startTimer();
        return;
      }

      await auth.verifyPhoneNumber(
        phoneNumber: widget.phoneNumber,
        timeout: const Duration(seconds: 60),
        forceResendingToken: resend ? _resendToken : null,
        verificationCompleted: (credential) async {
          await _signInWithCredential(auth, credential);
        },
        verificationFailed: (error) {
          if (!mounted) {
            return;
          }
          setState(() {
            _isSending = false;
            _errorMessage = _phoneAuthErrorMessage(error);
          });
        },
        codeSent: (verificationId, resendToken) {
          if (!mounted) {
            return;
          }
          setState(() {
            _verificationId = verificationId;
            _resendToken = resendToken;
            _isSending = false;
          });
          _startTimer();
        },
        codeAutoRetrievalTimeout: (verificationId) {
          if (!mounted) {
            return;
          }
          setState(() {
            _verificationId ??= verificationId;
            _isSending = false;
          });
        },
      );
    } on FirebaseAuthException catch (error) {
      if (mounted) {
        setState(() {
          _isSending = false;
          _errorMessage = _phoneAuthErrorMessage(error);
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _isSending = false;
          _errorMessage = 'Unable to send the OTP. Please try again.';
        });
      }
    }
  }

  Future<void> _verifyCode() async {
    if (!_canContinue) {
      return;
    }

    final auth = ref.read(firebaseAuthProvider);
    if (auth == null) {
      setState(() => _errorMessage = 'Firebase is not configured.');
      return;
    }

    setState(() {
      _isVerifying = true;
      _errorMessage = null;
    });

    try {
      if (kIsWeb) {
        final userCredential =
            await _webConfirmation!.confirm(_otpController.text.trim());
        if (mounted) {
          _continueAfterSignIn(userCredential);
        }
      } else {
        final credential = PhoneAuthProvider.credential(
          verificationId: _verificationId!,
          smsCode: _otpController.text.trim(),
        );
        final userCredential = await auth.signInWithCredential(credential);
        if (mounted) {
          _continueAfterSignIn(userCredential);
        }
      }
    } on FirebaseAuthException catch (error) {
      if (mounted) {
        setState(() {
          _isVerifying = false;
          _errorMessage = _phoneAuthErrorMessage(error);
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() {
          _isVerifying = false;
          _errorMessage = 'The OTP could not be verified. Please try again.';
        });
      }
    }
  }

  Future<void> _signInWithCredential(
    FirebaseAuth auth,
    PhoneAuthCredential credential,
  ) async {
    try {
      final userCredential = await auth.signInWithCredential(credential);
      if (mounted) {
        _continueAfterSignIn(userCredential);
      }
    } on FirebaseAuthException catch (error) {
      if (mounted) {
        setState(() {
          _isSending = false;
          _errorMessage = _phoneAuthErrorMessage(error);
        });
      }
    }
  }

  void _continueAfterSignIn(UserCredential userCredential) {
    final isNewUser = userCredential.additionalUserInfo?.isNewUser ?? false;
    context.go(isNewUser ? '/auth/role-selection' : '/home');
  }

  @override
  Widget build(BuildContext context) {
    final displayPhone =
        widget.phoneNumber.isEmpty ? 'your number' : widget.phoneNumber;
    final codeWasSent = _verificationId != null || _webConfirmation != null;

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Verify OTP', style: VVTextStyles.headingMedium),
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
                  Text('Enter the 6-digit code',
                      style: VVTextStyles.displayMedium),
                  const SizedBox(height: 10),
                  Text(
                    codeWasSent
                        ? 'We sent a verification code to $displayPhone.'
                        : _isSending
                            ? 'Requesting a verification code for $displayPhone.'
                            : 'A verification code has not been sent.',
                    style: VVTextStyles.bodyLarge,
                  ),
                ],
              ),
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
                    controller: _otpController,
                    keyboardType: TextInputType.number,
                    maxLength: 6,
                    onChanged: (_) => setState(() {}),
                    decoration: const InputDecoration(
                      labelText: 'OTP code',
                      hintText: 'Enter 6 digits',
                      counterText: '',
                    ),
                  ),
                  const SizedBox(height: 14),
                  if (_isSending) ...[
                    const LinearProgressIndicator(),
                    const SizedBox(height: 14),
                  ],
                  if (_errorMessage != null) ...[
                    Text(
                      _errorMessage!,
                      style: VVTextStyles.bodySmall.copyWith(
                        color: VVColors.error,
                      ),
                    ),
                    const SizedBox(height: 14),
                  ],
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: VVColors.backgroundElevated,
                          borderRadius: VVBorderRadius.pill,
                          border: Border.all(color: VVColors.border),
                        ),
                        child: Text(
                          _secondsRemaining == 0
                              ? 'Resend available'
                              : 'Resend in ${_secondsRemaining}s',
                          style: VVTextStyles.bodySmall.copyWith(
                            color: VVColors.textPrimary,
                          ),
                        ),
                      ),
                      const Spacer(),
                      TextButton(
                        onPressed: _secondsRemaining == 0 && !_isSending
                            ? () => _sendCode(resend: true)
                            : null,
                        child: const Text('Resend code'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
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
                  Text('Why this matters', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 6),
                  Text(
                    'Phone verification helps protect premium messaging, role approval, and account recovery from fake or duplicate access.',
                    style: VVTextStyles.bodySmall,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: _canContinue ? _verifyCode : null,
              child: Text(
                _isVerifying ? 'Verifying...' : 'Verify and continue',
              ),
            ),
            const SizedBox(height: 10),
            OutlinedButton(
              onPressed: () => Navigator.of(context).maybePop(),
              child: const Text('Edit number'),
            ),
          ],
        ),
      ),
    );
  }
}

String _phoneAuthErrorMessage(FirebaseAuthException error) {
  switch (error.code) {
    case 'invalid-phone-number':
      return 'The phone number is invalid.';
    case 'invalid-verification-code':
      return 'The OTP is incorrect. Check the code and try again.';
    case 'session-expired':
      return 'The OTP session expired. Request a new code.';
    case 'too-many-requests':
      return 'Too many attempts were made. Please wait before trying again.';
    case 'quota-exceeded':
      return 'The Firebase SMS quota has been reached.';
    case 'operation-not-allowed':
      return 'Phone authentication is not enabled in Firebase Console.';
    case 'app-not-authorized':
      return 'This Android app is not authorized for Firebase Phone authentication. Check the package name and SHA fingerprints.';
    default:
      return error.message ?? 'Phone authentication failed.';
  }
}
