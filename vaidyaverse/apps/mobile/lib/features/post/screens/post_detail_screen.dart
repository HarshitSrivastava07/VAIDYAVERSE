import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/platform_api.dart';
import '../../../core/theme/vv_theme.dart';
import '../../../shared/widgets/vv_placeholder_screen.dart';

class PostDetailScreen extends StatefulWidget {
  const PostDetailScreen({super.key, required this.postId});

  final String postId;

  @override
  State<PostDetailScreen> createState() => _PostDetailScreenState();
}

class _PostDetailScreenState extends State<PostDetailScreen> {
  final _api = PlatformApi();
  late Future<PlatformPost> _post;
  bool _submittingReport = false;

  @override
  void initState() {
    super.initState();
    _post = _api.fetchPost(widget.postId);
  }

  void _retry() {
    setState(() => _post = _api.fetchPost(widget.postId));
  }

  Future<void> _openReportSheet(PlatformPost post) async {
    final reason = await showModalBottomSheet<String>(
      context: context,
      backgroundColor: VVColors.backgroundSurface,
      builder: (_) => const _ReportSheet(),
    );
    if (reason == null || !mounted) return;

    setState(() => _submittingReport = true);
    try {
      await _api.submitReport(
        targetType: 'post',
        targetId: post.id,
        targetOwnerId: post.authorId.isEmpty ? null : post.authorId,
        reason: reason,
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Report submitted for admin review.')),
        );
      }
    } on PlatformApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(error.message)),
        );
      }
    } finally {
      if (mounted) setState(() => _submittingReport = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: const Text('Case Post', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: FutureBuilder<PlatformPost>(
        future: _post,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError || !snapshot.hasData) {
            return Center(
              child: Padding(
                padding: VVSpacing.screenPadding,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.article_outlined,
                        size: 42, color: VVColors.textTertiary),
                    const SizedBox(height: 12),
                    const Text('Post unavailable',
                        style: VVTextStyles.headingSmall),
                    const SizedBox(height: 6),
                    Text(snapshot.error.toString(),
                        textAlign: TextAlign.center,
                        style: VVTextStyles.bodyMedium),
                    const SizedBox(height: 16),
                    OutlinedButton(
                        onPressed: _retry, child: const Text('Retry')),
                  ],
                ),
              ),
            );
          }

          final post = snapshot.data!;
          final sections = <(String, String)>[
            ('Symptoms and presentation', post.symptoms),
            ('Possible cause', post.possibleCause),
            ('Ayurvedic explanation', post.ayurvedicExplanation),
            ('Dosha involvement', post.doshaInvolvement),
            ('Treatment principle', post.treatmentPrinciple),
            ('Medicine category', post.medicineCategory),
            ('Diet and lifestyle', post.dietLifestyle),
          ].where((section) => section.$2.trim().isNotEmpty).toList();

          return ListView(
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
                    Text(post.caseTitle, style: VVTextStyles.headingLarge),
                    if (post.category.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Text(post.category,
                          style: VVTextStyles.bodySmall
                              .copyWith(color: VVColors.accentTeal)),
                    ],
                    if (post.authorName.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      Text(post.authorName, style: VVTextStyles.labelLarge),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),
              const VVDisclaimerCard(),
              for (final section in sections) ...[
                const SizedBox(height: 12),
                _PostSection(title: section.$1, body: section.$2),
              ],
              const SizedBox(height: 18),
              if (post.authorId.isNotEmpty)
                OutlinedButton.icon(
                  onPressed: () => context.go('/doctor/${post.authorId}'),
                  icon: const Icon(Icons.medical_services_outlined),
                  label: const Text('View doctor'),
                ),
              const SizedBox(height: 10),
              OutlinedButton.icon(
                onPressed:
                    _submittingReport ? null : () => _openReportSheet(post),
                icon: const Icon(Icons.flag_outlined),
                label:
                    Text(_submittingReport ? 'Submitting...' : 'Report post'),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _PostSection extends StatelessWidget {
  const _PostSection({required this.title, required this.body});

  final String title;
  final String body;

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
          const SizedBox(height: 8),
          Text(body, style: VVTextStyles.bodyMedium),
        ],
      ),
    );
  }
}

class _ReportSheet extends StatelessWidget {
  const _ReportSheet();

  static const reasons = [
    ('patient_identity', 'Patient identity visible'),
    ('wrong_info', 'Wrong medical information'),
    ('fake_doctor', 'Fake doctor'),
    ('abusive', 'Abusive content'),
    ('spam', 'Spam'),
    ('harassment', 'Harassment'),
    ('sensitive_media', 'Sensitive or inappropriate media'),
    ('prescription_misuse', 'Prescription misuse'),
    ('copyright', 'Copyright issue'),
    ('other', 'Other'),
  ];

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: ListView(
        shrinkWrap: true,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
        children: [
          const Text('Report post', style: VVTextStyles.headingMedium),
          const SizedBox(height: 6),
          const Text('Choose the reason for admin review.',
              style: VVTextStyles.bodyMedium),
          const SizedBox(height: 12),
          for (final reason in reasons)
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(reason.$2,
                  style: VVTextStyles.bodyMedium
                      .copyWith(color: VVColors.textPrimary)),
              trailing: const Icon(Icons.chevron_right,
                  color: VVColors.textSecondary),
              onTap: () => Navigator.pop(context, reason.$1),
            ),
        ],
      ),
    );
  }
}
