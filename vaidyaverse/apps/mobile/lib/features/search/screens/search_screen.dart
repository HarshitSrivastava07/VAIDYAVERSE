import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/vv_theme.dart';

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final _queryController = TextEditingController();
  String _selectedFilter = 'All';

  static const _filters = ['All', 'Doctors', 'Posts', 'Topics'];

  static const List<_SearchResult> _results = [];

  List<_SearchResult> get _filteredResults {
    final query = _queryController.text.trim().toLowerCase();

    return _results.where((result) {
      final matchesFilter =
          _selectedFilter == 'All' || result.type == _selectedFilter;
      final matchesQuery = query.isEmpty ||
          result.title.toLowerCase().contains(query) ||
          result.subtitle.toLowerCase().contains(query);

      return matchesFilter && matchesQuery;
    }).toList();
  }

  @override
  void dispose() {
    _queryController.dispose();
    super.dispose();
  }

  void _openResult(_SearchResult result) {
    switch (result.type) {
      case 'Doctors':
        context.go('/doctor/${result.id}');
        return;
      case 'Posts':
        context.go('/post/${result.id}');
        return;
      default:
        context.go('/explore');
    }
  }

  @override
  Widget build(BuildContext context) {
    final results = _filteredResults;

    return Scaffold(
      backgroundColor: VVColors.backgroundPrimary,
      appBar: AppBar(
        title: Text('Search', style: VVTextStyles.headingMedium),
        backgroundColor: VVColors.backgroundPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: VVSpacing.screenPadding,
          children: [
            TextField(
              controller: _queryController,
              onChanged: (_) => setState(() {}),
              decoration: const InputDecoration(
                labelText: 'Search',
                hintText: 'Doctor, disease, subject, category, or topic',
                prefixIcon: Icon(Icons.search_outlined),
              ),
            ),
            const SizedBox(height: 14),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _filters.map((filter) {
                final isSelected = _selectedFilter == filter;
                return ChoiceChip(
                  selected: isSelected,
                  onSelected: (_) => setState(() => _selectedFilter = filter),
                  label: Text(filter),
                  selectedColor: VVColors.accentTeal.withValues(alpha: 0.14),
                  labelStyle: VVTextStyles.bodySmall.copyWith(
                    color:
                        isSelected ? VVColors.accentTeal : VVColors.textPrimary,
                  ),
                  side: BorderSide(
                    color: isSelected ? VVColors.accentTeal : VVColors.border,
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: VVColors.backgroundSurface,
                borderRadius: VVBorderRadius.medium,
                border: Border.all(color: VVColors.border),
              ),
              child: Text(
                results.isEmpty
                    ? 'No verified doctors or published posts are available yet.'
                    : '${results.length} result(s) found for the current search.',
                style: VVTextStyles.bodyMedium.copyWith(
                  color: VVColors.textPrimary,
                ),
              ),
            ),
            const SizedBox(height: 12),
            ...results.map(
              (result) => _SearchResultCard(
                result: result,
                onTap: () => _openResult(result),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SearchResultCard extends StatelessWidget {
  const _SearchResultCard({
    required this.result,
    required this.onTap,
  });

  final _SearchResult result;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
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
            Container(
              width: 42,
              height: 42,
              decoration: BoxDecoration(
                color: VVColors.accentTeal.withValues(alpha: 0.12),
                borderRadius: VVBorderRadius.medium,
              ),
              child: const Icon(Icons.search, color: VVColors.accentTeal),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(result.title, style: VVTextStyles.labelLarge),
                  const SizedBox(height: 4),
                  Text(result.subtitle, style: VVTextStyles.bodySmall),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
              decoration: BoxDecoration(
                color: VVColors.backgroundElevated,
                borderRadius: VVBorderRadius.pill,
              ),
              child: Text(
                result.type,
                style: VVTextStyles.caption.copyWith(
                  color: VVColors.textPrimary,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SearchResult {
  const _SearchResult({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.type,
  });

  final String id;
  final String title;
  final String subtitle;
  final String type;
}
