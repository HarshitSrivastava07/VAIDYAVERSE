import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class RoleSelectionScreen extends StatefulWidget {
  const RoleSelectionScreen({super.key});

  @override
  State<RoleSelectionScreen> createState() => _RoleSelectionScreenState();
}

class _RoleSelectionScreenState extends State<RoleSelectionScreen> {
  String? _selectedRole;
  bool _acceptedDisclaimer = false;
  bool _acceptedEligibility = false;

  @override
  Widget build(BuildContext context) {
    final canContinue =
        _selectedRole != null && _acceptedDisclaimer && _acceptedEligibility;

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Select Role', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            Text('Choose How You Use VaidyaVerse',
                style: VVTextStyles.headingLarge),
            const SizedBox(height: 8),
            Text(
              'Students learn through posts, comments, and quizzes. Doctors publish structured case posts after manual verification.',
              style: VVTextStyles.bodyMedium,
            ),
            const SizedBox(height: 18),
            _RoleCard(
              title: 'Student',
              subtitle:
                  'For BAMS, MD Ayurveda, interns, diploma learners, and general Ayurveda learners.',
              icon: Icons.school_outlined,
              isSelected: _selectedRole == 'student',
              bullets: const [
                'Follow verified doctors and browse Home, Explore, and Search.',
                'Comment, save posts, and access quiz after verification.',
                'Premium messaging unlocks only for followed doctors.',
              ],
              onTap: () => setState(() => _selectedRole = 'student'),
            ),
            const SizedBox(height: 12),
            _RoleCard(
              title: 'Doctor',
              subtitle:
                  'For legally practicing Ayurveda doctors with qualification and registration proof.',
              icon: Icons.medical_services_outlined,
              isSelected: _selectedRole == 'doctor',
              bullets: const [
                'Manual verification is required before posting or replying.',
                'Use structured case templates, uploads, analytics, and boost requests.',
                'Doctor-to-doctor messaging remains premium-only.',
              ],
              onTap: () => setState(() => _selectedRole = 'doctor'),
            ),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: VVColors.warning.withValues(alpha: 0.08),
                borderRadius: VVBorderRadius.large,
                border:
                    Border.all(color: VVColors.warning.withValues(alpha: 0.2)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Before You Continue', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  CheckboxListTile(
                    value: _acceptedDisclaimer,
                    onChanged: (value) {
                      setState(() => _acceptedDisclaimer = value ?? false);
                    },
                    activeColor: VVColors.accentTeal,
                    controlAffinity: ListTileControlAffinity.leading,
                    title: Text(
                      'I understand the platform is for Ayurveda education and case discussion only.',
                      style: VVTextStyles.bodyMedium
                          .copyWith(color: VVColors.textPrimary),
                    ),
                    subtitle: Text(
                      'It does not replace diagnosis, prescription, or emergency care.',
                      style: VVTextStyles.bodySmall,
                    ),
                  ),
                  CheckboxListTile(
                    value: _acceptedEligibility,
                    onChanged: (value) {
                      setState(() => _acceptedEligibility = value ?? false);
                    },
                    activeColor: VVColors.accentTeal,
                    controlAffinity: ListTileControlAffinity.leading,
                    title: Text(
                      'I meet the eligibility requirements for the selected role.',
                      style: VVTextStyles.bodyMedium
                          .copyWith(color: VVColors.textPrimary),
                    ),
                    subtitle: Text(
                      'Doctors must be legally practicing Ayurveda professionals. Others should continue as students.',
                      style: VVTextStyles.bodySmall,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: canContinue
                  ? () {
                      context.go(
                        _selectedRole == 'doctor'
                            ? '/verify/doctor'
                            : '/verify/student',
                      );
                    }
                  : null,
              child: Text(
                _selectedRole == 'doctor'
                    ? 'Continue as Doctor'
                    : _selectedRole == 'student'
                        ? 'Continue as Student'
                        : 'Select a Role',
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _RoleCard extends StatelessWidget {
  const _RoleCard({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.isSelected,
    required this.bullets,
    required this.onTap,
  });

  final String title;
  final String subtitle;
  final IconData icon;
  final bool isSelected;
  final List<String> bullets;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: VVBorderRadius.xlarge,
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: isSelected
              ? VVColors.accentTeal.withValues(alpha: 0.08)
              : VVColors.backgroundSurface,
          borderRadius: VVBorderRadius.xlarge,
          border: Border.all(
            color: isSelected ? VVColors.accentTeal : VVColors.border,
            width: isSelected ? 1.5 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: VVColors.accentTeal.withValues(alpha: 0.12),
                    borderRadius: VVBorderRadius.medium,
                  ),
                  child: Icon(icon, color: VVColors.accentTeal),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: VVTextStyles.headingSmall),
                      const SizedBox(height: 2),
                      Text(subtitle, style: VVTextStyles.bodySmall),
                    ],
                  ),
                ),
                Icon(
                  isSelected
                      ? Icons.check_circle
                      : Icons.radio_button_unchecked,
                  color:
                      isSelected ? VVColors.accentTeal : VVColors.textSecondary,
                ),
              ],
            ),
            const SizedBox(height: 14),
            ...bullets.map(
              (bullet) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Padding(
                      padding: EdgeInsets.only(top: 5),
                      child: Icon(
                        Icons.circle,
                        size: 6,
                        color: VVColors.accentTeal,
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                        child: Text(bullet, style: VVTextStyles.bodySmall)),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
