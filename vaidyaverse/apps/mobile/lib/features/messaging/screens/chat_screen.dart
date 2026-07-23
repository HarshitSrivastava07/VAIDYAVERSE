import 'package:flutter/material.dart';

import '../../../core/theme/vv_theme.dart';

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key, required this.chatId});

  final String chatId;

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final _messageController = TextEditingController();

  static const _messages = [
    _ChatMessage(
      body:
          'Please keep your question within educational case discussion limits.',
      isMine: false,
    ),
    _ChatMessage(
      body: 'Understood. I am asking for conceptual clarification only.',
      isMine: true,
    ),
  ];

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Chat ${widget.chatId}', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                padding: VVSpacing.screenPadding,
                children: [
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: VVColors.backgroundSurface,
                      borderRadius: VVBorderRadius.medium,
                      border: Border.all(color: VVColors.border),
                    ),
                    child: Text(
                      'Premium chat remains educational and safety-moderated.',
                      style: VVTextStyles.bodySmall.copyWith(
                        color: VVColors.textPrimary,
                      ),
                    ),
                  ),
                  const SizedBox(height: 12),
                  ..._messages.map((message) => _ChatBubble(message: message)),
                ],
              ),
            ),
            Padding(
              padding: VVSpacing.screenPadding,
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _messageController,
                      decoration: const InputDecoration(
                        hintText: 'Type an educational question',
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  IconButton(
                    onPressed: () {},
                    icon: const Icon(Icons.send_rounded),
                    color: VVColors.accentTeal,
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

class _ChatBubble extends StatelessWidget {
  const _ChatBubble({required this.message});

  final _ChatMessage message;

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: message.isMine ? Alignment.centerRight : Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 10),
        padding: const EdgeInsets.all(14),
        constraints: const BoxConstraints(maxWidth: 280),
        decoration: BoxDecoration(
          color: message.isMine
              ? VVColors.accentTeal.withValues(alpha: 0.12)
              : VVColors.backgroundSurface,
          borderRadius: VVBorderRadius.large,
          border: Border.all(
            color: message.isMine ? VVColors.accentTeal : VVColors.border,
          ),
        ),
        child: Text(
          message.body,
          style: VVTextStyles.bodyMedium.copyWith(
            color: VVColors.textPrimary,
          ),
        ),
      ),
    );
  }
}

class _ChatMessage {
  const _ChatMessage({
    required this.body,
    required this.isMine,
  });

  final String body;
  final bool isMine;
}
