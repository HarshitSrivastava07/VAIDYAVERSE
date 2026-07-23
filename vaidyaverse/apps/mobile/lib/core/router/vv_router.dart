import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/screens/splash_screen.dart';
import '../../features/auth/screens/onboarding_screen.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/signup_screen.dart';
import '../../features/auth/screens/phone_otp_screen.dart';
import '../../features/auth/screens/role_selection_screen.dart';
import '../../features/auth/screens/health_disclaimer_screen.dart';
import '../../features/verification/screens/student_verification_screen.dart';
import '../../features/verification/screens/doctor_verification_screen.dart';
import '../../features/verification/screens/verification_pending_screen.dart';
import '../../features/home/screens/home_screen.dart';
import '../../features/explore/screens/explore_screen.dart';
import '../../features/search/screens/search_screen.dart';
import '../../features/quiz/screens/quiz_home_screen.dart';
import '../../features/quiz/screens/quiz_year_selection_screen.dart';
import '../../features/quiz/screens/quiz_active_screen.dart';
import '../../features/quiz/screens/quiz_result_screen.dart';
import '../../features/post/screens/post_detail_screen.dart';
import '../../features/post/screens/post_upload_screen.dart';
import '../../features/messaging/screens/chat_list_screen.dart';
import '../../features/messaging/screens/chat_screen.dart';
import '../../features/profile/screens/student_profile_screen.dart';
import '../../features/profile/screens/doctor_profile_screen.dart';
import '../../features/profile/screens/public_doctor_profile_screen.dart';
import '../../features/premium/screens/premium_screen.dart';
import '../../features/safety/screens/safety_center_screen.dart';
import '../../features/settings/screens/settings_screen.dart';
import '../../features/shell/student_shell.dart';
import '../../features/shell/doctor_shell.dart';
import '../providers/auth_provider.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
    initialLocation: '/splash',
    debugLogDiagnostics: false,
    redirect: (context, state) {
      final isAuthenticated = authState.when(
        data: (user) => user != null,
        loading: () => false,
        error: (_, __) => false,
      );

      final isCredentialEntryRoute = state.matchedLocation == '/auth/login' ||
          state.matchedLocation == '/auth/signup' ||
          state.matchedLocation == '/splash' ||
          state.matchedLocation.startsWith('/onboarding');

      final isAuthRoute = state.matchedLocation.startsWith('/auth') ||
          state.matchedLocation == '/splash' ||
          state.matchedLocation.startsWith('/onboarding');

      final isDoctorShellRoute = state.matchedLocation == '/doctor/home' ||
          state.matchedLocation == '/doctor/upload' ||
          state.matchedLocation == '/doctor/search' ||
          state.matchedLocation == '/doctor/messages' ||
          state.matchedLocation == '/doctor/profile';

      final isPublicBrowseRoute = state.matchedLocation == '/home' ||
          state.matchedLocation == '/explore' ||
          state.matchedLocation == '/search' ||
          state.matchedLocation.startsWith('/post/') ||
          (state.matchedLocation.startsWith('/doctor/') && !isDoctorShellRoute);

      if (isAuthenticated && isCredentialEntryRoute) {
        return '/home';
      }

      if (!isAuthenticated && !isAuthRoute && !isPublicBrowseRoute) {
        return '/auth/login';
      }

      return null;
    },
    routes: [
      // Splash
      GoRoute(
        path: '/splash',
        name: 'splash',
        builder: (_, __) => const SplashScreen(),
      ),

      // Onboarding
      GoRoute(
        path: '/onboarding',
        name: 'onboarding',
        builder: (_, __) => const OnboardingScreen(),
      ),

      // Auth Routes
      GoRoute(
        path: '/auth/login',
        name: 'login',
        builder: (_, __) => const LoginScreen(),
        routes: [
          GoRoute(
            path: 'phone-otp',
            name: 'phone-otp',
            builder: (_, state) => PhoneOtpScreen(
              phoneNumber: state.extra is String ? state.extra as String : '',
            ),
          ),
        ],
      ),
      GoRoute(
        path: '/auth/signup',
        name: 'signup',
        builder: (_, __) => const SignupScreen(),
      ),
      GoRoute(
        path: '/auth/role-selection',
        name: 'role-selection',
        builder: (_, __) => const RoleSelectionScreen(),
      ),
      GoRoute(
        path: '/auth/disclaimer',
        name: 'disclaimer',
        builder: (_, state) => HealthDisclaimerScreen(
          onContinue:
              state.extra is VoidCallback ? state.extra as VoidCallback : null,
        ),
      ),

      // Verification
      GoRoute(
        path: '/verify/student',
        name: 'student-verification',
        builder: (_, __) => const StudentVerificationScreen(),
      ),
      GoRoute(
        path: '/verify/doctor',
        name: 'doctor-verification',
        builder: (_, __) => const DoctorVerificationScreen(),
      ),
      GoRoute(
        path: '/verify/pending',
        name: 'verification-pending',
        builder: (_, __) => const VerificationPendingScreen(),
      ),

      // Student Shell (Bottom Navigation)
      ShellRoute(
        builder: (context, state, child) => StudentShell(child: child),
        routes: [
          GoRoute(
            path: '/home',
            name: 'home',
            builder: (_, __) => const HomeScreen(),
          ),
          GoRoute(
            path: '/explore',
            name: 'explore',
            builder: (_, __) => const ExploreScreen(),
          ),
          GoRoute(
            path: '/search',
            name: 'search',
            builder: (_, __) => const SearchScreen(),
          ),
          GoRoute(
            path: '/quiz',
            name: 'quiz',
            builder: (_, __) => const QuizHomeScreen(),
            routes: [
              GoRoute(
                path: 'year-select',
                name: 'quiz-year-select',
                builder: (_, __) => const QuizYearSelectionScreen(),
              ),
              GoRoute(
                path: 'active',
                name: 'quiz-active',
                builder: (_, state) => QuizActiveScreen(
                  sessionId: state.extra is String
                      ? state.extra as String
                      : 'local-session',
                ),
              ),
              GoRoute(
                path: 'result',
                name: 'quiz-result',
                builder: (_, state) => QuizResultScreen(
                  result: state.extra is Map<String, dynamic>
                      ? state.extra as Map<String, dynamic>
                      : const {'score': 'Pending'},
                ),
              ),
            ],
          ),
          GoRoute(
            path: '/profile',
            name: 'student-profile',
            builder: (_, __) => const StudentProfileScreen(),
          ),
        ],
      ),

      // Doctor Shell (Bottom Navigation)
      ShellRoute(
        builder: (context, state, child) => DoctorShell(child: child),
        routes: [
          GoRoute(
            path: '/doctor/home',
            name: 'doctor-home',
            builder: (_, __) => const HomeScreen(),
          ),
          GoRoute(
            path: '/doctor/upload',
            name: 'upload-post',
            builder: (_, __) => const PostUploadScreen(),
          ),
          GoRoute(
            path: '/doctor/search',
            name: 'doctor-search',
            builder: (_, __) => const SearchScreen(),
          ),
          GoRoute(
            path: '/doctor/messages',
            name: 'doctor-messages',
            builder: (_, __) => const ChatListScreen(),
          ),
          GoRoute(
            path: '/doctor/profile',
            name: 'doctor-profile',
            builder: (_, __) => const DoctorProfileScreen(),
          ),
        ],
      ),

      // Shared Routes
      GoRoute(
        path: '/post/:postId',
        name: 'post-detail',
        builder: (_, state) => PostDetailScreen(
          postId: state.pathParameters['postId']!,
        ),
      ),
      GoRoute(
        path: '/doctor/:doctorId',
        name: 'public-doctor-profile',
        builder: (_, state) => PublicDoctorProfileScreen(
          doctorId: state.pathParameters['doctorId']!,
        ),
      ),
      GoRoute(
        path: '/chat/:chatId',
        name: 'chat',
        builder: (_, state) => ChatScreen(
          chatId: state.pathParameters['chatId']!,
        ),
      ),
      GoRoute(
        path: '/chats',
        name: 'chat-list',
        builder: (_, __) => const ChatListScreen(),
      ),
      GoRoute(
        path: '/premium',
        name: 'premium',
        builder: (_, __) => const PremiumScreen(),
      ),
      GoRoute(
        path: '/safety',
        name: 'safety',
        builder: (_, __) => const SafetyCenterScreen(),
      ),
      GoRoute(
        path: '/settings',
        name: 'settings',
        builder: (_, __) => const SettingsScreen(),
      ),
    ],
  );
});
