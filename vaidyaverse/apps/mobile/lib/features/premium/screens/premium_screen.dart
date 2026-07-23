import 'package:flutter/material.dart';

import '../../../core/theme/vv_theme.dart';

class PremiumScreen extends StatelessWidget {
  const PremiumScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Premium', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: VVGradients.premium,
                borderRadius: VVBorderRadius.xlarge,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Premium doctor interaction',
                    style: VVTextStyles.headingLarge.copyWith(
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Premium unlocks higher-value doctor access after verification rules are satisfied.',
                    style: VVTextStyles.bodyMedium.copyWith(
                      color: Colors.white.withValues(alpha: 0.88),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const _PlanSection(
              title: 'Included in Premium',
              items: [
                'Premium messaging with followed doctors',
                'Priority access to eligible doctor replies',
                'Higher-value clinical discussion touchpoints',
                'Subscription-aware access control inside messaging flows',
              ],
            ),
            const SizedBox(height: 12),
            const _PlanSection(
              title: 'Still protected by platform rules',
              items: [
                'No replacement for personal medical consultation',
                'Educational-use disclaimer remains active',
                'Messaging access depends on verification and safety state',
                'Unsafe medical claims and privacy violations remain reportable',
              ],
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: () {},
              child: const Text('Continue to upgrade'),
            ),
          ],
        ),
      ),
    );
  }
}

class _PlanSection extends StatelessWidget {
  const _PlanSection({
    required this.title,
    required this.items,
  });

  final String title;
  final List<String> items;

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
          ...items.map(
            (item) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Padding(
                    padding: EdgeInsets.only(top: 2),
                    child: Icon(
                      Icons.check_circle_outline,
                      color: VVColors.accentTeal,
                      size: 18,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(child: Text(item, style: VVTextStyles.bodySmall)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
