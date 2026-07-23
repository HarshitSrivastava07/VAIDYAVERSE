import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';
import 'quiz_home_screen.dart';

class QuizYearSelectionScreen extends ConsumerStatefulWidget {
  const QuizYearSelectionScreen({super.key});

  @override
  ConsumerState<QuizYearSelectionScreen> createState() =>
      _QuizYearSelectionScreenState();
}

class _QuizYearSelectionScreenState
    extends ConsumerState<QuizYearSelectionScreen> {
  String? _selectedYear;

  static const _yearOptions = [
    _YearOption('bams-year1', 'BAMS Year 1',
        'Basic sciences and Padartha Vigyan', Icons.menu_book_outlined),
    _YearOption('bams-year2', 'BAMS Year 2', 'Rachana Sharir and Kriya Sharir',
        Icons.biotech_outlined),
    _YearOption('bams-year3', 'BAMS Year 3',
        'Dravyaguna, Rasashastra, and Nidana', Icons.eco_outlined),
    _YearOption(
        'bams-year4',
        'BAMS Year 4',
        'Kayachikitsa, Panchakarma, and clinical subjects',
        Icons.local_hospital_outlined),
    _YearOption('bams-year5', 'BAMS Final Year',
        'Clinical rotations and final-year revision', Icons.school_outlined),
    _YearOption('md-year1', 'MD Ayurveda Year 1', 'Postgraduate first year',
        Icons.medical_services_outlined),
    _YearOption('md-year2', 'MD Ayurveda Year 2', 'Postgraduate second year',
        Icons.medical_services_outlined),
    _YearOption('md-year3', 'MD Ayurveda Year 3', 'Final year and thesis',
        Icons.medical_services_outlined),
    _YearOption('intern', 'Ayurveda Intern', 'Rotating internship',
        Icons.assignment_ind_outlined),
    _YearOption('diploma', 'Diploma / Certificate',
        'Short-term Ayurveda programs', Icons.workspace_premium_outlined),
    _YearOption(
        'general', 'General Learner', 'Ayurveda basics', Icons.spa_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Select Your Year', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: Column(
        children: [
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: VVColors.accentTeal.withValues(alpha: 0.08),
              borderRadius: VVBorderRadius.medium,
              border:
                  Border.all(color: VVColors.accentTeal.withValues(alpha: 0.2)),
            ),
            child: Text(
              'Quiz questions are tailored to your academic level. You can change this anytime.',
              style:
                  VVTextStyles.bodySmall.copyWith(color: VVColors.textPrimary),
            ),
          ),
          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              itemCount: _yearOptions.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                final option = _yearOptions[index];
                final isSelected = _selectedYear == option.value;

                return InkWell(
                  borderRadius: VVBorderRadius.medium,
                  onTap: () => setState(() => _selectedYear = option.value),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    padding: const EdgeInsets.symmetric(
                        horizontal: 16, vertical: 14),
                    decoration: BoxDecoration(
                      color: isSelected
                          ? VVColors.accentTeal.withValues(alpha: 0.1)
                          : VVColors.backgroundSurface,
                      borderRadius: VVBorderRadius.medium,
                      border: Border.all(
                        color:
                            isSelected ? VVColors.accentTeal : VVColors.border,
                        width: isSelected ? 1.5 : 1,
                      ),
                    ),
                    child: Row(
                      children: [
                        Icon(option.icon, color: VVColors.accentTeal),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(option.label,
                                  style: VVTextStyles.labelLarge),
                              const SizedBox(height: 3),
                              Text(option.subtitle,
                                  style: VVTextStyles.bodySmall),
                            ],
                          ),
                        ),
                        if (isSelected)
                          const Icon(Icons.check_circle,
                              color: VVColors.accentTeal),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(20),
            child: SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: _selectedYear == null
                    ? null
                    : () {
                        ref.read(quizYearLevelProvider.notifier).state =
                            _selectedYear;
                        context.pop();
                      },
                child: Text(_selectedYear == null
                    ? 'Select a Year Level'
                    : 'Confirm Year Level'),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _YearOption {
  const _YearOption(this.value, this.label, this.subtitle, this.icon);

  final String value;
  final String label;
  final String subtitle;
  final IconData icon;
}
