import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

final quizYearLevelProvider = StateProvider<String?>((ref) => null);

class QuizHomeScreen extends ConsumerWidget {
  const QuizHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final yearLevel = ref.watch(quizYearLevelProvider);

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Daily Quiz', style: VVTextStyles.headingLarge),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: ListView(
        padding: VVSpacing.screenPadding,
        children: [
          const _StreakQuizCard(),
          const SizedBox(height: 16),
          _YearLevelCard(yearLevel: yearLevel),
          const SizedBox(height: 16),
          _TodayQuizCard(yearLevel: yearLevel),
          const SizedBox(height: 24),
          Text('Recent Scores', style: VVTextStyles.headingSmall),
          const SizedBox(height: 12),
          const _QuizHistoryRow(),
        ],
      ),
    );
  }
}

class _StreakQuizCard extends StatelessWidget {
  const _StreakQuizCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            VVColors.premiumStart.withValues(alpha: 0.15),
            VVColors.premiumEnd.withValues(alpha: 0.08),
          ],
        ),
        borderRadius: VVBorderRadius.xlarge,
        border: Border.all(color: VVColors.premiumStart.withValues(alpha: 0.2)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Current Streak', style: VVTextStyles.bodyMedium),
                const SizedBox(height: 4),
                Text(
                  '15 days',
                  style: VVTextStyles.displayMedium
                      .copyWith(color: VVColors.accentTeal),
                ),
                Text('Complete today\'s quiz to continue.',
                    style: VVTextStyles.bodySmall),
              ],
            ),
          ),
          const Icon(Icons.local_fire_department_outlined,
              color: VVColors.accentTeal, size: 42),
        ],
      ),
    );
  }
}

class _YearLevelCard extends StatelessWidget {
  const _YearLevelCard({required this.yearLevel});

  final String? yearLevel;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.medium,
        border: Border.all(color: VVColors.border),
      ),
      child: Row(
        children: [
          const Icon(Icons.school_outlined,
              color: VVColors.accentTeal, size: 20),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              yearLevel == null
                  ? 'Year level not selected'
                  : 'Year Level: $yearLevel',
              style: VVTextStyles.bodyMedium.copyWith(
                color:
                    yearLevel == null ? VVColors.warning : VVColors.accentTeal,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
          TextButton(
            onPressed: () => context.push('/quiz/year-select'),
            child: const Text('Change'),
          ),
        ],
      ),
    );
  }
}

class _TodayQuizCard extends StatelessWidget {
  const _TodayQuizCard({required this.yearLevel});

  final String? yearLevel;

  @override
  Widget build(BuildContext context) {
    final noYearSet = yearLevel == null;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.xlarge,
        border: Border.all(color: VVColors.border),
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
                  gradient: VVGradients.teal,
                  borderRadius: VVBorderRadius.medium,
                ),
                child: const Icon(Icons.quiz, color: Colors.black, size: 22),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Today\'s Quiz', style: VVTextStyles.headingSmall),
                    Text('5 questions - No negative marking',
                        style: VVTextStyles.bodySmall),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: noYearSet
                  ? () => context.push('/quiz/year-select')
                  : () => context.push('/quiz/active', extra: 'local-session'),
              style: ElevatedButton.styleFrom(
                backgroundColor: noYearSet
                    ? VVColors.backgroundElevated
                    : VVColors.accentTeal,
                foregroundColor: noYearSet
                    ? VVColors.textSecondary
                    : VVColors.backgroundPrimary,
              ),
              child: Text(noYearSet ? 'Select Year Level First' : 'Start Quiz'),
            ),
          ),
        ],
      ),
    );
  }
}

class _QuizHistoryRow extends StatelessWidget {
  const _QuizHistoryRow();

  @override
  Widget build(BuildContext context) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const scores = [4, 5, 3, 5, 4, null, null];

    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: List.generate(days.length, (index) {
        final score = scores[index];
        return Column(
          children: [
            Text(days[index], style: VVTextStyles.caption),
            const SizedBox(height: 4),
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: score == null
                    ? VVColors.backgroundSurface
                    : score >= 4
                        ? VVColors.success.withValues(alpha: 0.15)
                        : VVColors.warning.withValues(alpha: 0.15),
                shape: BoxShape.circle,
                border: Border.all(color: VVColors.border),
              ),
              child: Center(
                child: Text(
                  score == null ? '-' : '$score/5',
                  style: VVTextStyles.caption
                      .copyWith(fontWeight: FontWeight.w600),
                ),
              ),
            ),
          ],
        );
      }),
    );
  }
}
