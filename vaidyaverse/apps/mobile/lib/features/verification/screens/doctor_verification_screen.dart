import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class DoctorVerificationScreen extends StatefulWidget {
  const DoctorVerificationScreen({super.key});

  @override
  State<DoctorVerificationScreen> createState() =>
      _DoctorVerificationScreenState();
}

class _DoctorVerificationScreenState extends State<DoctorVerificationScreen> {
  final _fullNameController = TextEditingController();
  final _contactController = TextEditingController();
  final _registrationController = TextEditingController();
  final _specializationController = TextEditingController();
  final _experienceController = TextEditingController();
  final _clinicController = TextEditingController();

  String? _selectedQualification;
  bool _councilProofAttached = false;
  bool _profilePhotoAttached = false;
  bool _acceptedResponsibility = false;

  static const _qualificationOptions = [
    'BAMS',
    'MD Ayurveda',
    'MS Ayurveda',
    'PhD Ayurveda',
    'Other recognized qualification',
  ];

  bool get _canSubmit {
    return _fullNameController.text.trim().isNotEmpty &&
        _contactController.text.trim().isNotEmpty &&
        _registrationController.text.trim().isNotEmpty &&
        _specializationController.text.trim().isNotEmpty &&
        _experienceController.text.trim().isNotEmpty &&
        _selectedQualification != null &&
        _councilProofAttached &&
        _profilePhotoAttached &&
        _acceptedResponsibility;
  }

  @override
  void dispose() {
    _fullNameController.dispose();
    _contactController.dispose();
    _registrationController.dispose();
    _specializationController.dispose();
    _experienceController.dispose();
    _clinicController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Doctor Verification', style: VVTextStyles.headingMedium),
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
                    'Manual verification required',
                    style: VVTextStyles.headingLarge,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Verified doctors can publish structured case posts, answer student questions, request boosts, and access analytics.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            _DoctorSectionCard(
              title: 'Identity and contact',
              child: Column(
                children: [
                  _DoctorTextField(
                    controller: _fullNameController,
                    label: 'Full name',
                    hint: 'Enter your name as on qualification records',
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _DoctorTextField(
                    controller: _contactController,
                    label: 'Phone or email',
                    hint: 'Used for admin follow-up and verification contact',
                    keyboardType: TextInputType.emailAddress,
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _DoctorSectionCard(
              title: 'Qualification details',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Qualification', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _qualificationOptions.map((qualification) {
                      final isSelected =
                          _selectedQualification == qualification;
                      return ChoiceChip(
                        selected: isSelected,
                        onSelected: (_) => setState(
                          () => _selectedQualification = qualification,
                        ),
                        label: Text(qualification),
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
                  const SizedBox(height: 12),
                  _DoctorTextField(
                    controller: _registrationController,
                    label: 'Registration number',
                    hint: 'Medical council or board registration',
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _DoctorTextField(
                    controller: _specializationController,
                    label: 'Specialization',
                    hint: 'Kayachikitsa, Panchakarma, Dravyaguna, and so on',
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _DoctorTextField(
                    controller: _experienceController,
                    label: 'Years of experience',
                    hint: 'For example: 7',
                    keyboardType: TextInputType.number,
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _DoctorTextField(
                    controller: _clinicController,
                    label: 'Clinic or hospital details',
                    hint: 'Optional',
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _DoctorSectionCard(
              title: 'Verification uploads',
              child: Column(
                children: [
                  _DoctorUploadTile(
                    title: 'Council or board proof',
                    subtitle:
                        'Manual admin review checks qualification and registration legitimacy before doctor status is approved.',
                    isAttached: _councilProofAttached,
                    onTap: () {
                      setState(
                        () => _councilProofAttached = !_councilProofAttached,
                      );
                    },
                  ),
                  const SizedBox(height: 12),
                  _DoctorUploadTile(
                    title: 'Profile photo',
                    subtitle:
                        'Used for verified public profile and doctor discovery after approval.',
                    isAttached: _profilePhotoAttached,
                    onTap: () {
                      setState(
                        () => _profilePhotoAttached = !_profilePhotoAttached,
                      );
                    },
                  ),
                  const SizedBox(height: 12),
                  CheckboxListTile(
                    value: _acceptedResponsibility,
                    onChanged: (value) {
                      setState(() => _acceptedResponsibility = value ?? false);
                    },
                    controlAffinity: ListTileControlAffinity.leading,
                    activeColor: VVColors.accentTeal,
                    title: Text(
                      'I accept responsibility for educational content, privacy compliance, and truthful verification details.',
                      style: VVTextStyles.bodyMedium.copyWith(
                        color: VVColors.textPrimary,
                      ),
                    ),
                    subtitle: Text(
                      'Patient privacy, lawful claims, and platform safety remain the doctor\'s responsibility.',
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

class _DoctorSectionCard extends StatelessWidget {
  const _DoctorSectionCard({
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

class _DoctorTextField extends StatelessWidget {
  const _DoctorTextField({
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

class _DoctorUploadTile extends StatelessWidget {
  const _DoctorUploadTile({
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
