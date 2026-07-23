import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class ChatListScreen extends StatelessWidget {
  const ChatListScreen({super.key});

  static const _chats = [
    _ChatPreview(
      id: 'chat-priya',
      name: 'Dr. Priya Sharma',
      preview: 'Please keep the discussion limited to educational context.',
      time: '10:42',
    ),
    _ChatPreview(
      id: 'chat-meera',
      name: 'Dr. Meera Nair',
      preview: 'Your premium question is queued for review.',
      time: 'Yesterday',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Messages', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: VVColors.backgroundSurface,
                borderRadius: VVBorderRadius.large,
                border: Border.all(color: VVColors.border),
              ),
              child: Text(
                'Premium messaging stays constrained by subscription, verification, and safety rules.',
                style: VVTextStyles.bodyMedium.copyWith(
                  color: VVColors.textPrimary,
                ),
              ),
            ),
            const SizedBox(height: 16),
            ..._chats.map((chat) => _ChatPreviewTile(chat: chat)),
          ],
        ),
      ),
    );
  }
}

class _ChatPreviewTile extends StatelessWidget {
  const _ChatPreviewTile({required this.chat});

  final _ChatPreview chat;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () => context.go('/chat/${chat.id}'),
      borderRadius: VVBorderRadius.large,
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: VVColors.backgroundSurface,
          borderRadius: VVBorderRadius.large,
          border: Border.all(color: VVColors.border),
        ),
        child: Row(
          children: [
            CircleAvatar(
              radius: 22,
              backgroundColor: VVColors.accentTeal.withValues(alpha: 0.12),
              child: Text(
                chat.name.substring(0, 1),
                style: VVTextStyles.headingMedium.copyWith(
                  color: VVColors.accentTeal,
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(chat.name, style: VVTextStyles.labelLarge),
                  const SizedBox(height: 4),
                  Text(
                    chat.preview,
                    style: VVTextStyles.bodySmall,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            Text(chat.time, style: VVTextStyles.caption),
          ],
        ),
      ),
    );
  }
}

class _ChatPreview {
  const _ChatPreview({
    required this.id,
    required this.name,
    required this.preview,
    required this.time,
  });

  final String id;
  final String name;
  final String preview;
  final String time;
}
