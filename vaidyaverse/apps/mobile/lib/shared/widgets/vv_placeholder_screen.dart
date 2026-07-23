import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/localization/vv_localizations.dart';
import '../../core/theme/vv_theme.dart';

class VVPlaceholderScreen extends StatelessWidget {
  const VVPlaceholderScreen({
    super.key,
    required this.title,
    required this.subtitle,
    this.icon = Icons.auto_awesome,
    this.primaryActionLabel,
    this.primaryRoute,
    this.children = const [],
    this.showDisclaimer = false,
  });

  final String title;
  final String subtitle;
  final IconData icon;
  final String? primaryActionLabel;
  final String? primaryRoute;
  final List<Widget> children;
  final bool showDisclaimer;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text(title, style: VVTextStyles.headingMedium),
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
                      color: VVColors.accentTeal.withValues(alpha: 0.12),
                      borderRadius: VVBorderRadius.large,
                    ),
                    child: Icon(icon, color: VVColors.accentTeal),
                  ),
                  const SizedBox(height: 16),
                  Text(title, style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(subtitle, style: VVTextStyles.bodyMedium),
                ],
              ),
            ),
            if (showDisclaimer) ...[
              const SizedBox(height: 16),
              const VVDisclaimerCard(),
            ],
            if (children.isNotEmpty) ...[
              const SizedBox(height: 16),
              ...children,
            ],
            if (primaryActionLabel != null && primaryRoute != null) ...[
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => context.go(primaryRoute!),
                child: Text(primaryActionLabel!),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class VVDisclaimerCard extends StatelessWidget {
  const VVDisclaimerCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: VVColors.warning.withValues(alpha: 0.08),
        borderRadius: VVBorderRadius.medium,
        border: Border.all(color: VVColors.warning.withValues(alpha: 0.2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.warning_amber_rounded,
              color: VVColors.warning, size: 20),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              VVLocalizations.of(context).healthDisclaimer,
              style:
                  VVTextStyles.bodySmall.copyWith(color: VVColors.textPrimary),
            ),
          ),
        ],
      ),
    );
  }
}

class VVFeatureTile extends StatelessWidget {
  const VVFeatureTile({
    super.key,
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
        children: [
          Icon(icon, color: VVColors.accentTeal, size: 22),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: VVTextStyles.labelLarge),
                const SizedBox(height: 2),
                Text(subtitle, style: VVTextStyles.bodySmall),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
