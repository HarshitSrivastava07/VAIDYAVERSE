import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/platform_api.dart';
import '../../../core/theme/vv_theme.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _api = PlatformApi();
  late Future<List<PlatformPost>> _posts;

  @override
  void initState() {
    super.initState();
    _posts = _api.fetchPosts();
  }

  Future<void> _refresh() async {
    final posts = _api.fetchPosts();
    setState(() => _posts = posts);
    await posts;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: const Text('VaidyaVerse', style: VVTextStyles.headingLarge),
        backgroundColor: VVColors.backgroundPrimary,
        actions: [
          IconButton(
            onPressed: _refresh,
            tooltip: 'Refresh feed',
            icon: const Icon(Icons.refresh),
          ),
        ],
      ),
      body: FutureBuilder<List<PlatformPost>>(
        future: _posts,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return _FeedMessage(
              icon: Icons.cloud_off_outlined,
              title: 'Feed unavailable',
              message: snapshot.error.toString(),
              actionLabel: 'Retry',
              onAction: _refresh,
            );
          }

          final posts = snapshot.data ?? const [];
          if (posts.isEmpty) {
            return _FeedMessage(
              icon: Icons.dynamic_feed_outlined,
              title: 'No posts yet',
              message: 'Posts created by verified doctors will appear here.',
              actionLabel: 'Refresh',
              onAction: _refresh,
            );
          }

          return RefreshIndicator(
            onRefresh: _refresh,
            child: ListView.separated(
              padding: VVSpacing.screenPadding.copyWith(bottom: 96),
              itemCount: posts.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) => _PostCard(post: posts[index]),
            ),
          );
        },
      ),
    );
  }
}

class _PostCard extends StatelessWidget {
  const _PostCard({required this.post});

  final PlatformPost post;

  @override
  Widget build(BuildContext context) {
    final author = post.authorName.isEmpty
        ? 'Doctor profile unavailable'
        : post.authorName;
    return InkWell(
      onTap: () => context.go('/post/${post.id}'),
      borderRadius: VVBorderRadius.large,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: VVColors.backgroundSurface,
          borderRadius: VVBorderRadius.large,
          border: Border.all(color: VVColors.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const CircleAvatar(
                  backgroundColor: VVColors.backgroundElevated,
                  child: Icon(Icons.medical_services_outlined,
                      color: VVColors.accentTeal),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Flexible(
                              child:
                                  Text(author, style: VVTextStyles.labelLarge)),
                          if (post.authorIsVerified) ...[
                            const SizedBox(width: 5),
                            const Icon(Icons.verified,
                                size: 16, color: VVColors.accentTeal),
                          ],
                        ],
                      ),
                      if (post.category.isNotEmpty)
                        Text(post.category, style: VVTextStyles.bodySmall),
                    ],
                  ),
                ),
                const Icon(Icons.chevron_right, color: VVColors.textSecondary),
              ],
            ),
            const SizedBox(height: 14),
            Text(post.caseTitle, style: VVTextStyles.headingSmall),
            if (post.symptoms.isNotEmpty) ...[
              const SizedBox(height: 8),
              Text(
                post.symptoms,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: VVTextStyles.bodyMedium,
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _FeedMessage extends StatelessWidget {
  const _FeedMessage({
    required this.icon,
    required this.title,
    required this.message,
    required this.actionLabel,
    required this.onAction,
  });

  final IconData icon;
  final String title;
  final String message;
  final String actionLabel;
  final Future<void> Function() onAction;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SingleChildScrollView(
        padding: VVSpacing.screenPadding,
        child: Column(
          children: [
            Icon(icon, size: 44, color: VVColors.textTertiary),
            const SizedBox(height: 12),
            Text(title, style: VVTextStyles.headingSmall),
            const SizedBox(height: 6),
            Text(message,
                textAlign: TextAlign.center, style: VVTextStyles.bodyMedium),
            const SizedBox(height: 16),
            OutlinedButton(onPressed: onAction, child: Text(actionLabel)),
          ],
        ),
      ),
    );
  }
}
