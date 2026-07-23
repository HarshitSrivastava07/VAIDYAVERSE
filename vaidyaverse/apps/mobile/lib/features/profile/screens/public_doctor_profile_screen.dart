import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class PublicDoctorProfileScreen extends StatelessWidget {
  const PublicDoctorProfileScreen({super.key, required this.doctorId});

  final String doctorId;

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
                            Text('Verified Doctor',
                                style: VVTextStyles.headingLarge),
                            const SizedBox(height: 4),
                            Text(
                              '$doctorId • Kayachikitsa',
                              style: VVTextStyles.bodySmall,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'This public profile highlights verification status, specialization, featured educational posts, and premium interaction entry points.',
                    style: VVTextStyles.bodyMedium,
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () {},
                          child: const Text('Follow'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ElevatedButton(
                          onPressed: () => context.go('/premium'),
                          child: const Text('Message'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            _DoctorPublicSection(
              title: 'Specialization',
              child: Text(
                'Clinical digestive care, lifestyle correction, and structured educational case discussions.',
                style: VVTextStyles.bodyMedium,
              ),
            ),
            const SizedBox(height: 12),
            _DoctorPublicSection(
              title: 'Featured posts',
              child: Column(
                children: [
                  _FeaturedPostTile(
                    title: 'Chronic digestive disorder case breakdown',
                    onTap: () => context.go('/post/digestive-case-101'),
                  ),
                  _FeaturedPostTile(
                    title: 'Agni and ama correction protocol discussion',
                    onTap: () => context.go('/post/agni-ama-202'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DoctorPublicSection extends StatelessWidget {
  const _DoctorPublicSection({
    required this.title,
    required this.child,
  });

  final String title;
  final Widget child;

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
          child,
        ],
      ),
    );
  }
}

class _FeaturedPostTile extends StatelessWidget {
  const _FeaturedPostTile({
    required this.title,
    required this.onTap,
  });

  final String title;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: VVBorderRadius.medium,
      child: Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Row(
          children: [
            const Icon(Icons.article_outlined, color: VVColors.accentTeal),
            const SizedBox(width: 12),
            Expanded(child: Text(title, style: VVTextStyles.bodyMedium)),
          ],
        ),
      ),
    );
  }
}
