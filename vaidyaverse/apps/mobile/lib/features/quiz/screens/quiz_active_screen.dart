import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class QuizActiveScreen extends StatefulWidget {
  const QuizActiveScreen({super.key, required this.sessionId});

  final String sessionId;

  @override
  State<QuizActiveScreen> createState() => _QuizActiveScreenState();
}

class _QuizActiveScreenState extends State<QuizActiveScreen> {
  static const _questions = [
    _QuizQuestion(
      prompt:
          'Which concept most closely relates to digestive transformation in Ayurveda?',
      options: ['Agni', 'Ojas', 'Srotas', 'Mala'],
      correctAnswer: 'Agni',
    ),
    _QuizQuestion(
      prompt: 'Which branch commonly deals with internal medicine concepts?',
      options: ['Kayachikitsa', 'Shalya', 'Shalakya', 'Kaumarbhritya'],
      correctAnswer: 'Kayachikitsa',
    ),
    _QuizQuestion(
      prompt: 'Ama is generally associated with what?',
      options: [
        'Improved clarity',
        'Undigested toxic buildup',
        'Balanced sleep',
        'Strong immunity only'
      ],
      correctAnswer: 'Undigested toxic buildup',
    ),
    _QuizQuestion(
      prompt: 'Panchakarma is primarily recognized as what kind of process?',
      options: [
        'A surgical branch',
        'A purification approach',
        'A pharmacology text',
        'A diagnostic pulse only'
      ],
      correctAnswer: 'A purification approach',
    ),
    _QuizQuestion(
      prompt: 'Daily quiz scoring in this MVP uses which rule?',
      options: [
        'Negative marking',
        'Server-only essay grading',
        'No negative marking',
        'Time-based score decay'
      ],
      correctAnswer: 'No negative marking',
    ),
  ];

  int _currentIndex = 0;
  int _score = 0;
  String? _selectedAnswer;

  void _submitCurrentAnswer() {
    final selectedAnswer = _selectedAnswer;
    if (selectedAnswer == null) {
      return;
    }

    final question = _questions[_currentIndex];
    if (selectedAnswer == question.correctAnswer) {
      _score += 1;
    }

    if (_currentIndex == _questions.length - 1) {
      context.go(
        '/quiz/result',
        extra: {
          'score': _score,
          'total': _questions.length,
          'sessionId': widget.sessionId,
        },
      );
      return;
    }

    setState(() {
      _currentIndex += 1;
      _selectedAnswer = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    final question = _questions[_currentIndex];
    final progress = (_currentIndex + 1) / _questions.length;

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Daily Quiz', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                gradient: VVGradients.cardGlass,
                borderRadius: VVBorderRadius.xlarge,
                border: Border.all(color: VVColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Session ${widget.sessionId}',
                    style: VVTextStyles.bodySmall.copyWith(
                      color: VVColors.accentTeal,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Question ${_currentIndex + 1} of ${_questions.length}',
                    style: VVTextStyles.headingLarge,
                  ),
                  const SizedBox(height: 10),
                  LinearProgressIndicator(
                    value: progress,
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
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: VVColors.backgroundSurface,
                borderRadius: VVBorderRadius.large,
                border: Border.all(color: VVColors.border),
              ),
              child: Text(question.prompt, style: VVTextStyles.headingSmall),
            ),
            const SizedBox(height: 12),
            ...question.options.map((option) {
              final isSelected = _selectedAnswer == option;
              return InkWell(
                onTap: () => setState(() => _selectedAnswer = option),
                borderRadius: VVBorderRadius.large,
                child: Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: isSelected
                        ? VVColors.accentTeal.withValues(alpha: 0.12)
                        : VVColors.backgroundSurface,
                    borderRadius: VVBorderRadius.large,
                    border: Border.all(
                      color: isSelected ? VVColors.accentTeal : VVColors.border,
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        isSelected
                            ? Icons.radio_button_checked
                            : Icons.radio_button_off,
                        color: isSelected
                            ? VVColors.accentTeal
                            : VVColors.textSecondary,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          option,
                          style: VVTextStyles.bodyMedium.copyWith(
                            color: VVColors.textPrimary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: _selectedAnswer == null ? null : _submitCurrentAnswer,
              child: Text(
                _currentIndex == _questions.length - 1
                    ? 'Finish quiz'
                    : 'Next question',
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _QuizQuestion {
  const _QuizQuestion({
    required this.prompt,
    required this.options,
    required this.correctAnswer,
  });

  final String prompt;
  final List<String> options;
  final String correctAnswer;
}
