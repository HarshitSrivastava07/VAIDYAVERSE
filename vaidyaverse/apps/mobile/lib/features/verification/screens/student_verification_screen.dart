import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class StudentVerificationScreen extends StatefulWidget {
  const StudentVerificationScreen({super.key});

  @override
  State<StudentVerificationScreen> createState() =>
      _StudentVerificationScreenState();
}

class _StudentVerificationScreenState extends State<StudentVerificationScreen> {
  final _fullNameController = TextEditingController();
  final _contactController = TextEditingController();
  final _collegeController = TextEditingController();

  String? _selectedCourse;
  String? _selectedYearLevel;
  String _selectedLanguage = 'English';
  bool _studentIdAttached = false;
  bool _acceptedDisclaimer = false;
  final Set<String> _interests = <String>{};

  static const _courseOptions = [
    'BAMS Student',
    'MD Ayurveda Student',
    'Ayurveda Intern',
    'Diploma / Certificate Learner',
    'General Ayurveda Learner',
  ];

  static const _yearOptions = [
    'Year 1',
    'Year 2',
    'Year 3',
    'Year 4',
    'Final Year',
    'Internship',
    'Postgraduate',
  ];

  static const _interestOptions = [
    'Kayachikitsa',
    'Panchakarma',
    'Dravyaguna',
    'Rog Nidana',
    'Lifestyle and Dinacharya',
    'Skin cases',
    'Digestive cases',
  ];

  bool get _canSubmit {
    return _fullNameController.text.trim().isNotEmpty &&
        _contactController.text.trim().isNotEmpty &&
        _collegeController.text.trim().isNotEmpty &&
        _selectedCourse != null &&
        _selectedYearLevel != null &&
        _studentIdAttached &&
        _acceptedDisclaimer;
  }

  @override
  void dispose() {
    _fullNameController.dispose();
    _contactController.dispose();
    _collegeController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Student Verification', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            _VerificationIntroCard(
              title: 'Unlock verified student features',
              subtitle:
                  'Verification enables commenting, quiz access, saved posts, streaks, and premium messaging with followed doctors.',
            ),
            const SizedBox(height: 16),
            _SectionCard(
              title: 'Identity',
              child: Column(
                children: [
                  _ThemedTextField(
                    controller: _fullNameController,
                    label: 'Full name',
                    hint: 'Enter your name as it appears on records',
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _ThemedTextField(
                    controller: _contactController,
                    label: 'Phone or email',
                    hint: 'Used for verification follow-up',
                    keyboardType: TextInputType.emailAddress,
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _ThemedTextField(
                    controller: _collegeController,
                    label: 'College or institution',
                    hint:
                        'Ayurveda college, training institute, or learner group',
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Academic details',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Course', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _courseOptions.map((course) {
                      final isSelected = _selectedCourse == course;
                      return FilterChip(
                        selected: isSelected,
                        onSelected: (_) =>
                            setState(() => _selectedCourse = course),
                        label: Text(course),
                        selectedColor:
                            VVColors.accentTeal.withValues(alpha: 0.14),
                        checkmarkColor: VVColors.accentTeal,
                        backgroundColor: VVColors.backgroundElevated,
                        labelStyle: VVTextStyles.bodySmall.copyWith(
                          color: isSelected
                              ? VVColors.accentTeal
                              : VVColors.textPrimary,
                        ),
                        side: BorderSide(
                          color: isSelected
                              ? VVColors.accentTeal
                              : VVColors.border,
                        ),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 14),
                  Text('Year or semester', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _yearOptions.map((year) {
                      final isSelected = _selectedYearLevel == year;
                      return ChoiceChip(
                        selected: isSelected,
                        onSelected: (_) =>
                            setState(() => _selectedYearLevel = year),
                        label: Text(year),
                        selectedColor:
                            VVColors.accentTeal.withValues(alpha: 0.14),
                        labelStyle: VVTextStyles.bodySmall.copyWith(
                          color: isSelected
                              ? VVColors.accentTeal
                              : VVColors.textPrimary,
                        ),
                        side: BorderSide(
                          color: isSelected
                              ? VVColors.accentTeal
                              : VVColors.border,
                        ),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Learning preferences',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Preferred language', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  SegmentedButton<String>(
                    showSelectedIcon: false,
                    segments: const [
                      ButtonSegment<String>(
                        value: 'English',
                        label: Text('English'),
                      ),
                      ButtonSegment<String>(
                        value: 'Hindi',
                        label: Text('Hindi'),
                      ),
                    ],
                    selected: {_selectedLanguage},
                    onSelectionChanged: (selection) {
                      setState(() => _selectedLanguage = selection.first);
                    },
                    style: ButtonStyle(
                      backgroundColor:
                          WidgetStateProperty.resolveWith((states) {
                        if (states.contains(WidgetState.selected)) {
                          return VVColors.accentTeal.withValues(alpha: 0.14);
                        }
                        return VVColors.backgroundElevated;
                      }),
                      foregroundColor:
                          WidgetStateProperty.resolveWith((states) {
                        if (states.contains(WidgetState.selected)) {
                          return VVColors.accentTeal;
                        }
                        return VVColors.textPrimary;
                      }),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text('Interest areas', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _interestOptions.map((interest) {
                      final isSelected = _interests.contains(interest);
                      return FilterChip(
                        selected: isSelected,
                        onSelected: (_) {
                          setState(() {
                            if (isSelected) {
                              _interests.remove(interest);
                            } else {
                              _interests.add(interest);
                            }
                          });
                        },
                        label: Text(interest),
                        selectedColor:
                            VVColors.accentTeal.withValues(alpha: 0.14),
                        labelStyle: VVTextStyles.bodySmall.copyWith(
                          color: isSelected
                              ? VVColors.accentTeal
                              : VVColors.textPrimary,
                        ),
                        side: BorderSide(
                          color: isSelected
                              ? VVColors.accentTeal
                              : VVColors.border,
                        ),
                      );
                    }).toList(),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Verification proof',
              child: Column(
                children: [
                  _UploadTile(
                    title: 'Student ID proof',
                    subtitle:
                        'Required before comment, quiz, save, premium, and leaderboard features unlock.',
                    isAttached: _studentIdAttached,
                    onTap: () {
                      setState(() => _studentIdAttached = !_studentIdAttached);
                    },
                  ),
                  const SizedBox(height: 12),
                  CheckboxListTile(
                    value: _acceptedDisclaimer,
                    onChanged: (value) {
                      setState(() => _acceptedDisclaimer = value ?? false);
                    },
                    controlAffinity: ListTileControlAffinity.leading,
                    activeColor: VVColors.accentTeal,
                    title: Text(
                      'I confirm the submitted student information is correct.',
                      style: VVTextStyles.bodyMedium
                          .copyWith(color: VVColors.textPrimary),
                    ),
                    subtitle: Text(
                      'This account is for Ayurveda learning and community interaction only.',
                      style: VVTextStyles.bodySmall,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed:
                  _canSubmit ? () => context.go('/verify/pending') : null,
              child: const Text('Submit for Review'),
            ),
          ],
        ),
      ),
    );
  }
}

class _VerificationIntroCard extends StatelessWidget {
  const _VerificationIntroCard({
    required this.title,
    required this.subtitle,
  });

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        gradient: VVGradients.cardGlass,
        borderRadius: VVBorderRadius.xlarge,
        border: Border.all(color: VVColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: VVTextStyles.headingLarge),
          const SizedBox(height: 8),
          Text(subtitle, style: VVTextStyles.bodyMedium),
        ],
      ),
    );
  }
}

class _SectionCard extends StatelessWidget {
  const _SectionCard({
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

class _ThemedTextField extends StatelessWidget {
  const _ThemedTextField({
    required this.controller,
    required this.label,
    required this.hint,
    required this.onChanged,
    this.keyboardType,
  });

  final TextEditingController controller;
  final String label;
  final String hint;
  final ValueChanged<String> onChanged;
  final TextInputType? keyboardType;

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      keyboardType: keyboardType,
      onChanged: onChanged,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
      ),
    );
  }
}

class _UploadTile extends StatelessWidget {
  const _UploadTile({
    required this.title,
    required this.subtitle,
    required this.isAttached,
    required this.onTap,
  });

  final String title;
  final String subtitle;
  final bool isAttached;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: VVBorderRadius.medium,
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: VVColors.backgroundElevated,
          borderRadius: VVBorderRadius.medium,
          border: Border.all(
            color: isAttached ? VVColors.accentTeal : VVColors.border,
          ),
        ),
        child: Row(
          children: [
            Icon(
              isAttached ? Icons.check_circle : Icons.upload_file_outlined,
              color: isAttached ? VVColors.accentTeal : VVColors.textSecondary,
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
