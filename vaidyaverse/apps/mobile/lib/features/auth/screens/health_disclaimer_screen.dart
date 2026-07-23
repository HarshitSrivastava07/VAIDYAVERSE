import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/localization/vv_localizations.dart';
import '../../../core/theme/vv_theme.dart';

class HealthDisclaimerScreen extends StatefulWidget {
  const HealthDisclaimerScreen({super.key, this.onContinue});

  final VoidCallback? onContinue;

  @override
  State<HealthDisclaimerScreen> createState() => _HealthDisclaimerScreenState();
}

class _HealthDisclaimerScreenState extends State<HealthDisclaimerScreen> {
  bool _acceptedEducationUse = false;
  bool _acceptedPrivacyRules = false;

  @override
  Widget build(BuildContext context) {
    final canContinue = _acceptedEducationUse && _acceptedPrivacyRules;
    final localizations = VVLocalizations.of(context);

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Health Disclaimer', style: VVTextStyles.headingMedium),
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
                  Container(
                    width: 52,
                    height: 52,
                    decoration: BoxDecoration(
                      color: VVColors.warning.withValues(alpha: 0.14),
                      borderRadius: VVBorderRadius.large,
                    ),
                    child: const Icon(
                      Icons.health_and_safety_outlined,
                      color: VVColors.warning,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text('Educational Use Only',
                      style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    localizations.healthDisclaimer,
                    style: VVTextStyles.bodyMedium
                        .copyWith(color: VVColors.textPrimary),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const _DisclaimerRule(
              icon: Icons.school_outlined,
              title: 'For learning and case discussion',
              subtitle:
                  'Use VaidyaVerse for structured Ayurveda education, professional discussion, and quiz-based learning.',
            ),
            const _DisclaimerRule(
              icon: Icons.gpp_bad_outlined,
              title: 'Not for emergency or direct treatment',
              subtitle:
                  'The app cannot replace emergency care, in-person diagnosis, prescriptions, or urgent medical decisions.',
            ),
            const _DisclaimerRule(
              icon: Icons.visibility_off_outlined,
              title: 'Privacy and redistribution restrictions',
              subtitle:
                  'Patient identity must remain protected and users must not copy, record, or redistribute medical content outside the app.',
            ),
            const SizedBox(height: 12),
            CheckboxListTile(
              value: _acceptedEducationUse,
              onChanged: (value) {
                setState(() => _acceptedEducationUse = value ?? false);
              },
              activeColor: VVColors.accentTeal,
              checkColor: VVColors.backgroundPrimary,
              controlAffinity: ListTileControlAffinity.leading,
              title: Text(
                'I understand this platform is for Ayurveda education only.',
                style: VVTextStyles.bodyMedium
                    .copyWith(color: VVColors.textPrimary),
              ),
              subtitle: Text(
                'It is not a replacement for personal consultation, diagnosis, or emergency care.',
                style: VVTextStyles.bodySmall,
              ),
            ),
            CheckboxListTile(
              value: _acceptedPrivacyRules,
              onChanged: (value) {
                setState(() => _acceptedPrivacyRules = value ?? false);
              },
              activeColor: VVColors.accentTeal,
              checkColor: VVColors.backgroundPrimary,
              controlAffinity: ListTileControlAffinity.leading,
              title: Text(
                'I will follow patient privacy and content safety rules.',
                style: VVTextStyles.bodyMedium
                    .copyWith(color: VVColors.textPrimary),
              ),
              subtitle: Text(
                'Sensitive medical content may be reviewed for moderation, safety, and legal compliance.',
                style: VVTextStyles.bodySmall,
              ),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: canContinue
                  ? () {
                      if (widget.onContinue != null) {
                        widget.onContinue!.call();
                        return;
                      }

                      context.pop();
                    }
                  : null,
              child: const Text('I Understand'),
            ),
          ],
        ),
      ),
    );
  }
}

class _DisclaimerRule extends StatelessWidget {
  const _DisclaimerRule({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: VVColors.backgroundSurface,
        borderRadius: VVBorderRadius.medium,
        border: Border.all(color: VVColors.border),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: VVColors.accentTeal, size: 20),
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
    );
  }
}
