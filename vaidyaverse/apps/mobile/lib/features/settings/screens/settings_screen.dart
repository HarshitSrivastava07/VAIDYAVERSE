import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/app_preferences_provider.dart';
import '../../../core/theme/vv_theme.dart';

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  bool _notificationsEnabled = true;
  bool _screenProtectionHint = true;

  @override
  Widget build(BuildContext context) {
    final themeMode = ref.watch(themeModeProvider);
    final locale = ref.watch(localeProvider);

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Settings', style: VVTextStyles.headingMedium),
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
                  Text('Preferences', style: VVTextStyles.headingLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Adjust the reading environment, language, and safety behavior for your device.',
                    style: VVTextStyles.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            _SettingsSection(
              title: 'Appearance',
              child: Column(
                children: [
                  _SegmentSetting(
                    title: 'Theme mode',
                    subtitle:
                        'Choose how VaidyaVerse should appear on this device.',
                    options: const ['Dark', 'Light'],
                    selectedOption:
                        themeMode == ThemeMode.dark ? 'Dark' : 'Light',
                    onSelected: (value) {
                      ref.read(themeModeProvider.notifier).state =
                          value == 'Dark' ? ThemeMode.dark : ThemeMode.light;
                    },
                  ),
                  const SizedBox(height: 14),
                  _SegmentSetting(
                    title: 'Language',
                    subtitle:
                        'English and Hindi are available in the current mobile shell.',
                    options: const ['English', 'Hindi'],
                    selectedOption:
                        locale.languageCode == 'hi' ? 'Hindi' : 'English',
                    onSelected: (value) {
                      ref.read(localeProvider.notifier).state = value == 'Hindi'
                          ? const Locale('hi', '')
                          : const Locale('en', '');
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SettingsSection(
              title: 'Notifications and protection',
              child: Column(
                children: [
                  _SettingsSwitchTile(
                    title: 'App notifications',
                    subtitle:
                        'Used for quiz reminders, verification status, and moderation follow-up.',
                    value: _notificationsEnabled,
                    onChanged: (value) {
                      setState(() => _notificationsEnabled = value);
                    },
                  ),
                  _SettingsSwitchTile(
                    title: 'Show screen protection reminder',
                    subtitle:
                        'Keep warning users that redistribution of medical content is prohibited.',
                    value: _screenProtectionHint,
                    onChanged: (value) {
                      setState(() => _screenProtectionHint = value);
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            _SettingsSection(
              title: 'More',
              child: Column(
                children: [
                  _SettingsActionTile(
                    icon: Icons.shield_outlined,
                    title: 'Safety Center',
                    subtitle:
                        'Reports, privacy preferences, deletion requests, and support.',
                    onTap: () => context.go('/safety'),
                  ),
                  _SettingsActionTile(
                    icon: Icons.workspace_premium_outlined,
                    title: 'Premium',
                    subtitle:
                        'Review premium messaging and doctor interaction access.',
                    onTap: () => context.go('/premium'),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SettingsSection extends StatelessWidget {
  const _SettingsSection({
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

class _SegmentSetting extends StatelessWidget {
  const _SegmentSetting({
    required this.title,
    required this.subtitle,
    required this.options,
    required this.selectedOption,
    required this.onSelected,
  });

  final String title;
  final String subtitle;
  final List<String> options;
  final String selectedOption;
  final ValueChanged<String> onSelected;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: VVTextStyles.labelLarge),
        const SizedBox(height: 4),
        Text(subtitle, style: VVTextStyles.bodySmall),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: options.map((option) {
            final isSelected = selectedOption == option;
            return ChoiceChip(
              selected: isSelected,
              onSelected: (_) => onSelected(option),
              label: Text(option),
              selectedColor: VVColors.accentTeal.withValues(alpha: 0.14),
              labelStyle: VVTextStyles.bodySmall.copyWith(
                color: isSelected ? VVColors.accentTeal : VVColors.textPrimary,
              ),
              side: BorderSide(
                color: isSelected ? VVColors.accentTeal : VVColors.border,
              ),
            );
          }).toList(),
        ),
      ],
    );
  }
}

class _SettingsSwitchTile extends StatelessWidget {
  const _SettingsSwitchTile({
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  final String title;
  final String subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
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
          const SizedBox(width: 12),
          Switch(
            value: value,
            onChanged: onChanged,
            activeThumbColor: VVColors.accentTeal,
          ),
        ],
      ),
    );
  }
}

class _SettingsActionTile extends StatelessWidget {
  const _SettingsActionTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: VVBorderRadius.medium,
      child: Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 2),
              child: Icon(icon, color: VVColors.accentTeal, size: 20),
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
