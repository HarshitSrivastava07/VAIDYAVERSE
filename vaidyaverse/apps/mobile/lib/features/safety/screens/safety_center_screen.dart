import 'package:flutter/material.dart';

import '../../../core/theme/vv_theme.dart';
import '../../../shared/widgets/vv_placeholder_screen.dart';

class SafetyCenterScreen extends StatefulWidget {
  const SafetyCenterScreen({super.key});

  @override
  State<SafetyCenterScreen> createState() => _SafetyCenterScreenState();
}

class _SafetyCenterScreenState extends State<SafetyCenterScreen> {
  bool _hideRealName = true;
  bool _blurSensitivePreviews = true;
  bool _reportStatusNotifications = true;

  void _showInfo(String message) {
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Safety Center', style: VVTextStyles.headingMedium),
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
                  Container(
                    width: 56,
                    height: 56,
                    decoration: BoxDecoration(
                      color: VVColors.warning.withValues(alpha: 0.12),
                      borderRadius: VVBorderRadius.large,
                    ),
                    child: const Icon(
                      Icons.shield_outlined,
                      color: VVColors.warning,
                      size: 28,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text('Protect privacy and learning integrity',
                      style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Use this space for reporting, privacy preferences, account protection, and support when something feels wrong.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const VVDisclaimerCard(),
            const SizedBox(height: 16),
            _SafetySection(
              title: 'Quick actions',
              children: [
                _ActionRow(
                  icon: Icons.report_outlined,
                  title: 'Report a post, comment, or message',
                  subtitle:
                      'Use category-based reports for privacy, misinformation, harassment, or abuse.',
                  onTap: () => _showInfo('Report flow opened.'),
                ),
                _ActionRow(
                  icon: Icons.block_outlined,
                  title: 'Block a user profile',
                  subtitle:
                      'Prevent further interaction from an account while review remains available.',
                  onTap: () => _showInfo('Block user flow opened.'),
                ),
                _ActionRow(
                  icon: Icons.support_agent_outlined,
                  title: 'Contact safety support',
                  subtitle:
                      'Escalate urgent concerns involving impersonation, privacy, or repeated harm.',
                  onTap: () => _showInfo('Support options opened.'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            _SafetySection(
              title: 'Privacy preferences',
              children: [
                _SwitchRow(
                  title: 'Hide my full identity in community surfaces',
                  subtitle:
                      'Show initials or limited profile details until deeper profile access is needed.',
                  value: _hideRealName,
                  onChanged: (value) => setState(() => _hideRealName = value),
                ),
                _SwitchRow(
                  title: 'Blur sensitive previews by default',
                  subtitle:
                      'Useful when reviewing clinical media in shared environments.',
                  value: _blurSensitivePreviews,
                  onChanged: (value) =>
                      setState(() => _blurSensitivePreviews = value),
                ),
                _SwitchRow(
                  title: 'Notify me about report status updates',
                  subtitle:
                      'Get follow-up when moderation or review changes the status of your report.',
                  value: _reportStatusNotifications,
                  onChanged: (value) {
                    setState(() => _reportStatusNotifications = value);
                  },
                ),
              ],
            ),
            const SizedBox(height: 12),
            _SafetySection(
              title: 'Account controls',
              children: [
                _ActionRow(
                  icon: Icons.download_outlined,
                  title: 'Request account data export',
                  subtitle:
                      'Prepare a review-based export of your account metadata and activity.',
                  onTap: () => _showInfo('Data export request opened.'),
                ),
                _ActionRow(
                  icon: Icons.delete_outline,
                  title: 'Request account deletion',
                  subtitle:
                      'Deletion remains subject to verification and compliance review before final removal.',
                  onTap: () => _showInfo('Deletion review request opened.'),
                ),
                _ActionRow(
                  icon: Icons.menu_book_outlined,
                  title: 'Review community and clinical content rules',
                  subtitle:
                      'Patient identity, unsafe claims, and plagiarism remain reportable violations.',
                  onTap: () => _showInfo('Guidelines opened.'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _SafetySection extends StatelessWidget {
  const _SafetySection({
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

class _ActionRow extends StatelessWidget {
  const _ActionRow({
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

class _SwitchRow extends StatelessWidget {
  const _SwitchRow({
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  final String title;
  final String subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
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
          const SizedBox(width: 12),
          Switch(
            value: value,
            onChanged: onChanged,
            activeThumbColor: VVColors.accentTeal,
          ),
        ],
      ),
    );
  }
}
