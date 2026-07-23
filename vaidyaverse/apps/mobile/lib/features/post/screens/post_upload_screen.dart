import 'package:flutter/material.dart';

import '../../../core/theme/vv_theme.dart';

class PostUploadScreen extends StatefulWidget {
  const PostUploadScreen({super.key});

  @override
  State<PostUploadScreen> createState() => _PostUploadScreenState();
}

class _PostUploadScreenState extends State<PostUploadScreen> {
  final _titleController = TextEditingController();
  final _symptomsController = TextEditingController();
  final _explanationController = TextEditingController();
  final _treatmentController = TextEditingController();
  final _medicineController = TextEditingController();
  final _lifestyleController = TextEditingController();

  String? _selectedCategory;
  bool _confirmedPrivacy = false;

  static const _categories = [
    'Kayachikitsa',
    'Panchakarma',
    'Dravyaguna',
    'Rog Nidana',
  ];

  bool get _canPublish {
    return _titleController.text.trim().isNotEmpty &&
        _symptomsController.text.trim().isNotEmpty &&
        _explanationController.text.trim().isNotEmpty &&
        _treatmentController.text.trim().isNotEmpty &&
        _selectedCategory != null &&
        _confirmedPrivacy;
  }

  @override
  void dispose() {
    _titleController.dispose();
    _symptomsController.dispose();
    _explanationController.dispose();
    _treatmentController.dispose();
    _medicineController.dispose();
    _lifestyleController.dispose();
    super.dispose();
  }

  void _publish() {
    if (!_canPublish) {
      return;
    }

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Case post submitted for review.')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Upload Case Post', style: VVTextStyles.headingMedium),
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
                  Text('Fixed clinical template',
                      style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Every doctor post should follow a structured educational template with privacy confirmation before publishing.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            _UploadSection(
              title: 'Core content',
              child: Column(
                children: [
                  _UploadField(
                    controller: _titleController,
                    label: 'Case title',
                    hint: 'Enter a concise educational case title',
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _UploadField(
                    controller: _symptomsController,
                    label: 'Symptoms and presentation',
                    hint: 'Summarize the presenting case details',
                    maxLines: 3,
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _UploadField(
                    controller: _explanationController,
                    label: 'Ayurvedic explanation',
                    hint: 'Explain the case through Ayurvedic principles',
                    maxLines: 4,
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _UploadSection(
              title: 'Category and treatment',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Category', style: VVTextStyles.labelLarge),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: _categories.map((category) {
                      final isSelected = _selectedCategory == category;
                      return ChoiceChip(
                        selected: isSelected,
                        onSelected: (_) {
                          setState(() => _selectedCategory = category);
                        },
                        label: Text(category),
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
                  _UploadField(
                    controller: _treatmentController,
                    label: 'Treatment principle',
                    hint: 'Educational treatment approach',
                    maxLines: 3,
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _UploadField(
                    controller: _medicineController,
                    label: 'Medicine category',
                    hint: 'Optional medicine classification',
                    onChanged: (_) => setState(() {}),
                  ),
                  const SizedBox(height: 12),
                  _UploadField(
                    controller: _lifestyleController,
                    label: 'Lifestyle advice',
                    hint: 'Optional pathya-apathya guidance',
                    maxLines: 3,
                    onChanged: (_) => setState(() {}),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            CheckboxListTile(
              value: _confirmedPrivacy,
              onChanged: (value) {
                setState(() => _confirmedPrivacy = value ?? false);
              },
              controlAffinity: ListTileControlAffinity.leading,
              activeColor: VVColors.accentTeal,
              title: Text(
                'I confirm this case is de-identified and safe for educational sharing.',
                style: VVTextStyles.bodyMedium.copyWith(
                  color: VVColors.textPrimary,
                ),
              ),
            ),
            const SizedBox(height: 18),
            ElevatedButton(
              onPressed: _canPublish ? _publish : null,
              child: const Text('Submit case post'),
            ),
          ],
        ),
      ),
    );
  }
}

class _UploadSection extends StatelessWidget {
  const _UploadSection({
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

class _UploadField extends StatelessWidget {
  const _UploadField({
    required this.controller,
    required this.label,
    required this.hint,
    required this.onChanged,
    this.maxLines = 1,
  });

  final TextEditingController controller;
  final String label;
  final String hint;
  final ValueChanged<String> onChanged;
  final int maxLines;

  @override
  Widget build(BuildContext context) {
    return TextField(
      controller: controller,
      maxLines: maxLines,
      onChanged: onChanged,
      decoration: InputDecoration(
        labelText: label,
        hintText: hint,
      ),
    );
  }
}
