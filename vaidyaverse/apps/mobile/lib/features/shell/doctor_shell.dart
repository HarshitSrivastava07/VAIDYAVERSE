import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/theme/vv_theme.dart';

class DoctorShell extends ConsumerWidget {
  const DoctorShell({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      body: child,
      bottomNavigationBar: const VVDoctorNavBar(),
    );
  }
}

class VVDoctorNavBar extends ConsumerWidget {
  const VVDoctorNavBar({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final location = GoRouterState.of(context).matchedLocation;

    int currentIndex = 0;
    if (location.startsWith('/doctor/upload')) currentIndex = 1;
    if (location.startsWith('/doctor/search')) currentIndex = 2;
    if (location.startsWith('/doctor/messages')) currentIndex = 3;
    if (location.startsWith('/doctor/profile')) currentIndex = 4;

    return Container(
      decoration: const BoxDecoration(
        color: VVColors.backgroundSurface,
        border: Border(top: BorderSide(color: VVColors.border, width: 1)),
      ),
      child: NavigationBar(
        selectedIndex: currentIndex,
        backgroundColor: VVColors.backgroundSurface,
        onDestinationSelected: (index) {
          switch (index) {
            case 0:
              context.go('/doctor/home');
              break;
            case 1:
              context.go('/doctor/upload');
              break;
            case 2:
              context.go('/doctor/search');
              break;
            case 3:
              context.go('/doctor/messages');
              break;
            case 4:
              context.go('/doctor/profile');
              break;
          }
        },
        destinations: const [
          NavigationDestination(
              icon: Icon(Icons.home_outlined),
              selectedIcon: Icon(Icons.home),
              label: 'Home'),
          NavigationDestination(
              icon: Icon(Icons.add_box_outlined),
              selectedIcon: Icon(Icons.add_box),
              label: 'Upload'),
          NavigationDestination(
              icon: Icon(Icons.search_outlined),
              selectedIcon: Icon(Icons.search),
              label: 'Search'),
          NavigationDestination(
              icon: Icon(Icons.chat_outlined),
              selectedIcon: Icon(Icons.chat),
              label: 'Messages'),
          NavigationDestination(
              icon: Icon(Icons.analytics_outlined),
              selectedIcon: Icon(Icons.analytics),
              label: 'Profile'),
        ],
      ),
    );
  }
}
