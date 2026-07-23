import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class QuizResultScreen extends StatelessWidget {
  const QuizResultScreen({super.key, required this.result});

  final Map<String, dynamic> result;

  @override
  Widget build(BuildContext context) {
    final score = result['score'] as int? ?? 0;
    final total = result['total'] as int? ?? 5;
    final percentage = total == 0 ? 0.0 : score / total;

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Quiz Result', style: VVTextStyles.headingMedium),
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
                    child: Icon(
                      score >= 4
                          ? Icons.emoji_events_outlined
                          : Icons.school_outlined,
                      color: VVColors.accentTeal,
                      size: 34,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text('$score / $total', style: VVTextStyles.displayMedium),
                  const SizedBox(height: 8),
                  Text(
                    score >= 4
                        ? 'Strong attempt. Your streak stays healthy.'
                        : 'Good effort. Review and come back tomorrow.',
                    style: VVTextStyles.bodyMedium,
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 14),
                  LinearProgressIndicator(
                    value: percentage,
                    minHeight: 8,
                    backgroundColor: VVColors.backgroundSurface,
                    valueColor: const AlwaysStoppedAnimation<Color>(
                      VVColors.accentTeal,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            _ResultSection(
              title: 'Outcome',
              body:
                  'Free users can preview outcome context here. Premium explanation depth can later be layered into this screen.',
            ),
            const SizedBox(height: 12),
            _ResultSection(
              title: 'Next step',
              body:
                  'Review related case posts, maintain your streak, and keep your year level current so future quizzes stay relevant.',
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: () => context.go('/quiz'),
              child: const Text('Back to quiz home'),
            ),
            const SizedBox(height: 10),
            OutlinedButton(
              onPressed: () => context.go('/home'),
              child: const Text('Return to home'),
            ),
          ],
        ),
      ),
    );
  }
}

class _ResultSection extends StatelessWidget {
  const _ResultSection({
    required this.title,
    required this.body,
  });

  final String title;
  final String body;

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
          const SizedBox(height: 10),
          Text(body, style: VVTextStyles.bodyMedium),
        ],
      ),
    );
  }
}
