import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';
import '../../../shared/widgets/vv_placeholder_screen.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final PageController _pageController = PageController();
  int _currentPage = 0;

  static const _pages = <_OnboardingPageData>[
    _OnboardingPageData(
      icon: Icons.school_outlined,
      eyebrow: 'Structured Learning',
      title: 'Study Ayurveda with real clinical context',
      subtitle:
          'Daily quizzes, case posts, and topic-based exploration are organized for consistent learning instead of random scrolling.',
      highlights: [
        'Daily 5-question quiz flow',
        'Cases mapped to categories and subjects',
        'Progress that feels academic, not social-first',
      ],
    ),
    _OnboardingPageData(
      icon: Icons.verified_user_outlined,
      eyebrow: 'Verified Expertise',
      title: 'Doctors are manually reviewed before they post',
      subtitle:
          'Doctor accounts stay under manual approval so educational content, identity, and specialization remain accountable.',
      highlights: [
        'Role-gated student and doctor access',
        'Manual document review before posting',
        'Doctor discovery with visible verification status',
      ],
    ),
    _OnboardingPageData(
      icon: Icons.privacy_tip_outlined,
      eyebrow: 'Safety and Privacy',
      title: 'Privacy rules are built into the core flow',
      subtitle:
          'Patient identity protection, reporting, and account safety controls are treated as platform requirements, not optional extras.',
      highlights: [
        'Safety Center and report controls',
        'Strict educational-use disclaimer',
        'Protected content and limited active features before verification',
      ],
    ),
  ];

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void _goToNextPage() {
    if (_currentPage == _pages.length - 1) {
      context.go('/auth/signup');
      return;
    }

    _pageController.nextPage(
      duration: const Duration(milliseconds: 240),
      curve: Curves.easeOut,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      body: SafeArea(
        child: Padding(
          padding: VVSpacing.screenPadding,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Text('VaidyaVerse', style: VVTextStyles.headingLarge),
                  const Spacer(),
                  TextButton(
                    onPressed: () => context.go('/home'),
                    child: const Text('Browse first'),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Expanded(
                child: PageView.builder(
                  controller: _pageController,
                  itemCount: _pages.length,
                  onPageChanged: (index) {
                    setState(() => _currentPage = index);
                  },
                  itemBuilder: (context, index) {
                    final page = _pages[index];
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(22),
                          decoration: BoxDecoration(
                            gradient: VVGradients.cardGlass,
                            borderRadius: VVBorderRadius.xlarge,
                            border: Border.all(color: VVColors.border),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                width: 58,
                                height: 58,
                                decoration: BoxDecoration(
                                  color: VVColors.accentTeal
                                      .withValues(alpha: 0.12),
                                  borderRadius: VVBorderRadius.large,
                                ),
                                child: Icon(
                                  page.icon,
                                  color: VVColors.accentTeal,
                                  size: 28,
                                ),
                              ),
                              const SizedBox(height: 20),
                              Text(
                                page.eyebrow,
                                style: VVTextStyles.labelMedium.copyWith(
                                  color: VVColors.accentTeal,
                                ),
                              ),
                              const SizedBox(height: 10),
                              Text(page.title,
                                  style: VVTextStyles.displayMedium),
                              const SizedBox(height: 12),
                              Text(page.subtitle,
                                  style: VVTextStyles.bodyLarge),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                        ...page.highlights.map(
                          (highlight) => _OnboardingHighlight(label: highlight),
                        ),
                        const SizedBox(height: 16),
                        const VVDisclaimerCard(),
                      ],
                    );
                  },
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: List.generate(_pages.length, (index) {
                  final isActive = index == _currentPage;
                  return AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    margin: const EdgeInsets.only(right: 8),
                    height: 8,
                    width: isActive ? 24 : 8,
                    decoration: BoxDecoration(
                      color: isActive
                          ? VVColors.accentTeal
                          : VVColors.textTertiary,
                      borderRadius: VVBorderRadius.pill,
                    ),
                  );
                }),
              ),
              const SizedBox(height: 18),
              ElevatedButton(
                onPressed: _goToNextPage,
                child: Text(
                  _currentPage == _pages.length - 1
                      ? 'Create account'
                      : 'Continue',
                ),
              ),
              const SizedBox(height: 10),
              OutlinedButton(
                onPressed: () => context.go('/auth/login'),
                child: const Text('I already have an account'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _OnboardingHighlight extends StatelessWidget {
  const _OnboardingHighlight({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.medium,
        border: Border.all(color: VVColors.border),
      ),
      child: Row(
        children: [
          const Icon(Icons.check_circle_outline, color: VVColors.accentTeal),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              label,
              style: VVTextStyles.bodyMedium.copyWith(
                color: VVColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _OnboardingPageData {
  const _OnboardingPageData({
    required this.icon,
    required this.eyebrow,
    required this.title,
    required this.subtitle,
    required this.highlights,
  });

  final IconData icon;
  final String eyebrow;
  final String title;
  final String subtitle;
  final List<String> highlights;
}
