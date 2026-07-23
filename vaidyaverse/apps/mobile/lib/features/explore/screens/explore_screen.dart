import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class ExploreScreen extends StatelessWidget {
  const ExploreScreen({super.key});

  static const _categories = [
    'Kayachikitsa',
    'Panchakarma',
    'Dravyaguna',
    'Rog Nidana',
    'Bala Roga',
    'Stri Roga',
  ];

  static const List<_ExplorePost> _featuredPosts = [];
  static const List<_ExploreDoctor> _featuredDoctors = [];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Explore', style: VVTextStyles.headingMedium),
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
                  Text('Discover clinical topics',
                      style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Browse categories, recommended case posts, and verified doctors with stronger educational signals than a generic social feed.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Text('Categories', style: VVTextStyles.headingSmall),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _categories.map((category) {
                return GestureDetector(
                  onTap: () => context.go('/search'),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: VVColors.backgroundSurface,
                      borderRadius: VVBorderRadius.pill,
                      border: Border.all(color: VVColors.border),
                    ),
                    child: Text(
                      category,
                      style: VVTextStyles.bodySmall.copyWith(
                        color: VVColors.textPrimary,
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 18),
            Text('Featured cases', style: VVTextStyles.headingSmall),
            const SizedBox(height: 10),
            if (_featuredPosts.isEmpty)
              const _ExploreEmptyState(
                icon: Icons.article_outlined,
                message: 'No verified case posts are available yet.',
              )
            else
              ..._featuredPosts.map(
                (post) => _ExplorePostCard(post: post),
              ),
            const SizedBox(height: 8),
            Text('Popular doctors', style: VVTextStyles.headingSmall),
            const SizedBox(height: 10),
            if (_featuredDoctors.isEmpty)
              const _ExploreEmptyState(
                icon: Icons.medical_services_outlined,
                message: 'No verified doctors are available yet.',
              )
            else
              ..._featuredDoctors.map(
                (doctor) => _ExploreDoctorCard(doctor: doctor),
              ),
          ],
        ),
      ),
    );
  }
}

class _ExploreEmptyState extends StatelessWidget {
  const _ExploreEmptyState({required this.icon, required this.message});

  final IconData icon;
  final String message;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.large,
        border: Border.all(color: VVColors.border),
      ),
      child: Column(
        children: [
          Icon(icon, color: VVColors.textTertiary, size: 32),
          const SizedBox(height: 10),
          Text(
            message,
            textAlign: TextAlign.center,
            style: VVTextStyles.bodyMedium,
          ),
        ],
      ),
    );
  }
}

class _ExplorePostCard extends StatelessWidget {
  const _ExplorePostCard({required this.post});

  final _ExplorePost post;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.large,
        border: Border.all(color: VVColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
            decoration: BoxDecoration(
              color: VVColors.accentTeal.withValues(alpha: 0.12),
              borderRadius: VVBorderRadius.pill,
            ),
            child: Text(
              post.category,
              style: VVTextStyles.caption.copyWith(
                color: VVColors.accentTeal,
                fontWeight: FontWeight.w700,
              ),
            ),
          ),
          const SizedBox(height: 10),
          Text(post.title, style: VVTextStyles.labelLarge),
          const SizedBox(height: 6),
          Text(post.doctorName, style: VVTextStyles.bodySmall),
          const SizedBox(height: 12),
          OutlinedButton(
            onPressed: () => context.go('/post/${post.id}'),
            child: const Text('Open case'),
          ),
        ],
      ),
    );
  }
}

class _ExploreDoctorCard extends StatelessWidget {
  const _ExploreDoctorCard({required this.doctor});

  final _ExploreDoctor doctor;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.large,
        border: Border.all(color: VVColors.border),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 24,
            backgroundColor: VVColors.accentTeal.withValues(alpha: 0.12),
            child: Text(
              doctor.name.substring(0, 1),
              style: VVTextStyles.headingMedium.copyWith(
                color: VVColors.accentTeal,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(doctor.name, style: VVTextStyles.labelLarge),
                const SizedBox(height: 4),
                Text(
                  '${doctor.specialization} • ${doctor.followers} followers',
                  style: VVTextStyles.bodySmall,
                ),
              ],
            ),
          ),
          TextButton(
            onPressed: () => context.go('/doctor/${doctor.id}'),
            child: const Text('View'),
          ),
        ],
      ),
    );
  }
}

class _ExplorePost {
  const _ExplorePost({
    required this.id,
    required this.title,
    required this.category,
    required this.doctorName,
  });

  final String id;
  final String title;
  final String category;
  final String doctorName;
}

class _ExploreDoctor {
  const _ExploreDoctor({
    required this.id,
    required this.name,
    required this.specialization,
    required this.followers,
  });

  final String id;
  final String name;
  final String specialization;
  final String followers;
}
