import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class DoctorProfileScreen extends StatelessWidget {
  const DoctorProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Doctor Profile', style: VVTextStyles.headingMedium),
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
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 30,
                        backgroundColor:
                            VVColors.accentTeal.withValues(alpha: 0.12),
                        child: Text(
                          'D',
                          style: VVTextStyles.displayMedium.copyWith(
                            color: VVColors.accentTeal,
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Dr. Priya Sharma',
                                style: VVTextStyles.headingLarge),
                            const SizedBox(height: 4),
                            Text(
                              'Verified • Kayachikitsa • 12.4k followers',
                              style: VVTextStyles.bodySmall,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'Analytics, posting controls, premium status, and safety responsibilities live here for verified doctors.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: const [
                Expanded(
                  child: _DoctorMetric(
                    label: 'Posts',
                    value: '86',
                  ),
                ),
                SizedBox(width: 10),
                Expanded(
                  child: _DoctorMetric(
                    label: 'Premium chats',
                    value: '24',
                  ),
                ),
                SizedBox(width: 10),
                Expanded(
                  child: _DoctorMetric(
                    label: 'Boost reach',
                    value: '3.2x',
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            _DoctorProfileSection(
              title: 'Publishing and growth',
              children: [
                _DoctorActionTile(
                  icon: Icons.add_box_outlined,
                  title: 'Upload new case post',
                  subtitle:
                      'Create a fixed-template educational post for the doctor feed.',
                  onTap: () => context.go('/doctor/upload'),
                ),
                _DoctorActionTile(
                  icon: Icons.bar_chart_outlined,
                  title: 'Review case performance',
                  subtitle:
                      'Track engagement, saves, and premium interest on case posts.',
                  onTap: () {},
                ),
                _DoctorActionTile(
                  icon: Icons.campaign_outlined,
                  title: 'Boost highlighted posts',
                  subtitle:
                      'Promoted posts surface as recommended content in Explore and Home.',
                  onTap: () {},
                ),
              ],
            ),
            const SizedBox(height: 12),
            _DoctorProfileSection(
              title: 'Account and safety',
              children: [
                _DoctorActionTile(
                  icon: Icons.settings_outlined,
                  title: 'Settings',
                  subtitle: 'Theme, language, and notification preferences.',
                  onTap: () => context.go('/settings'),
                ),
                _DoctorActionTile(
                  icon: Icons.shield_outlined,
                  title: 'Safety Center',
                  subtitle:
                      'Manage reports, privacy obligations, and deletion or support requests.',
                  onTap: () => context.go('/safety'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _DoctorMetric extends StatelessWidget {
  const _DoctorMetric({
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

class _DoctorProfileSection extends StatelessWidget {
  const _DoctorProfileSection({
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

class _DoctorActionTile extends StatelessWidget {
  const _DoctorActionTile({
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
