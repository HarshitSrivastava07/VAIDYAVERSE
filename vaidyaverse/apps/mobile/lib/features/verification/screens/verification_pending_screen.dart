import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class VerificationPendingScreen extends StatelessWidget {
  const VerificationPendingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Verification Pending', style: VVTextStyles.headingMedium),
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
                    width: 54,
                    height: 54,
                    decoration: BoxDecoration(
                      color: VVColors.info.withValues(alpha: 0.14),
                      borderRadius: VVBorderRadius.large,
                    ),
                    child: const Icon(
                      Icons.pending_actions_outlined,
                      color: VVColors.info,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text('Submitted to Super Admin',
                      style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Verification documents are under manual review. You can keep browsing public content while active features stay locked.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const _PendingStep(
              icon: Icons.upload_file_outlined,
              title: 'Documents received',
              subtitle:
                  'Your submitted details are stored for review and linked to your role request.',
            ),
            const _PendingStep(
              icon: Icons.admin_panel_settings_outlined,
              title: 'Manual admin review',
              subtitle:
                  'The Super Admin checks identity, eligibility, and role-specific proof before approval.',
            ),
            const _PendingStep(
              icon: Icons.lock_open_outlined,
              title: 'Feature unlock after approval',
              subtitle:
                  'Comments, quiz, saves, posting, and premium workflows unlock only after successful verification.',
            ),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: VVColors.backgroundSurface,
                borderRadius: VVBorderRadius.large,
                border: Border.all(color: VVColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Available while pending',
                      style: VVTextStyles.headingSmall),
                  const SizedBox(height: 10),
                  Text(
                    'You can browse Home, Explore, Search, public posts, and doctor profiles. Active learning and messaging features remain locked until review completes.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: () => context.go('/home'),
              child: const Text('Browse Home'),
            ),
          ],
        ),
      ),
    );
  }
}

class _PendingStep extends StatelessWidget {
  const _PendingStep({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final String title;
  final String subtitle;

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
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: VVColors.accentTeal, size: 20),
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
    );
  }
}
