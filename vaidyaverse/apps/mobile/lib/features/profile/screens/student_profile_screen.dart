import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class StudentProfileScreen extends StatelessWidget {
  const StudentProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Student Profile', style: VVTextStyles.headingMedium),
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
                children: [
                  CircleAvatar(
                    radius: 34,
                    backgroundColor:
                        VVColors.accentTeal.withValues(alpha: 0.12),
                    child: Text(
                      'H',
                      style: VVTextStyles.displayMedium.copyWith(
                        color: VVColors.accentTeal,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text('Harsh Student', style: VVTextStyles.headingLarge),
                  const SizedBox(height: 4),
                  Text(
                    'Verified learner profile, streaks, saved posts, and followed doctors all converge here.',
                    style: VVTextStyles.bodyMedium,
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: const [
                Expanded(
                  child: _ProfileMetric(
                    label: 'Saved posts',
                    value: '43',
                  ),
                ),
                SizedBox(width: 10),
                Expanded(
                  child: _ProfileMetric(
                    label: 'Doctors followed',
                    value: '18',
                  ),
                ),
                SizedBox(width: 10),
                Expanded(
                  child: _ProfileMetric(
                    label: 'Streak',
                    value: '15d',
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            _ProfileSection(
              title: 'Learning activity',
              children: [
                _ProfileActionTile(
                  icon: Icons.bookmark_outline,
                  title: 'Saved posts',
                  subtitle: 'Resume the cases you marked for revision.',
                  onTap: () => context.go('/home'),
                ),
                _ProfileActionTile(
                  icon: Icons.quiz_outlined,
                  title: 'Daily quiz',
                  subtitle: 'Continue your streak and review quiz history.',
                  onTap: () => context.go('/quiz'),
                ),
                _ProfileActionTile(
                  icon: Icons.chat_bubble_outline,
                  title: 'Premium chats',
                  subtitle:
                      'Open doctor conversations that passed premium rules.',
                  onTap: () => context.go('/chats'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            _ProfileSection(
              title: 'Account',
              children: [
                _ProfileActionTile(
                  icon: Icons.settings_outlined,
                  title: 'Settings',
                  subtitle: 'Language, theme, and device-level preferences.',
                  onTap: () => context.go('/settings'),
                ),
                _ProfileActionTile(
                  icon: Icons.shield_outlined,
                  title: 'Safety Center',
                  subtitle:
                      'Reports, privacy settings, deletion requests, and support.',
                  onTap: () => context.go('/safety'),
                ),
                _ProfileActionTile(
                  icon: Icons.workspace_premium_outlined,
                  title: 'Premium',
                  subtitle: 'Review premium access and message eligibility.',
                  onTap: () => context.go('/premium'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _ProfileMetric extends StatelessWidget {
  const _ProfileMetric({
    required this.label,
    required this.value,
  });

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.large,
        border: Border.all(color: VVColors.border),
      ),
      child: Column(
        children: [
          Text(value, style: VVTextStyles.headingLarge),
          const SizedBox(height: 4),
          Text(label,
              style: VVTextStyles.bodySmall, textAlign: TextAlign.center),
        ],
      ),
    );
  }
}

class _ProfileSection extends StatelessWidget {
  const _ProfileSection({
    required this.title,
    required this.children,
  });

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.large,
        border: Border.all(color: VVColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: VVTextStyles.headingSmall),
          const SizedBox(height: 12),
          ...children,
        ],
      ),
    );
  }
}

class _ProfileActionTile extends StatelessWidget {
  const _ProfileActionTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: VVBorderRadius.medium,
      child: Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 2),
              child: Icon(icon, color: VVColors.accentTeal, size: 20),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: VVTextStyles.labelLarge),
                  const SizedBox(height: 4),
                  Text(subtitle, style: VVTextStyles.bodySmall),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
