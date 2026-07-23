import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

// ============================================================
// VAIDYAVERSE DESIGN SYSTEM
// Futuristic, premium, dark-first Ayurveda learning platform
// ============================================================

class VVColors {
  VVColors._();

  // === Dark Theme Backgrounds ===
  static const Color backgroundPrimary = Color(0xFF050D1A); // Deep navy black
  static const Color backgroundSurface = Color(0xFF0A1628); // Card background
  static const Color backgroundElevated = Color(0xFF0F2040); // Elevated cards
  static const Color backgroundModal =
      Color(0xFF0D1A33); // Modal / bottom sheets

  // === Accent Colors ===
  static const Color accentTeal = Color(0xFF0FFCBE); // Neon teal primary
  static const Color accentEmerald =
      Color(0xFF00E676); // Emerald green secondary
  static const Color accentTealDim = Color(0xFF0FFCBE26); // 15% opacity teal

  // === Premium Gradient ===
  static const Color premiumStart = Color(0xFF7C4DFF); // Blue-purple
  static const Color premiumEnd = Color(0xFF448AFF); // Blue
  static const Color boostOrange = Color(0xFFFF6D00);

  // === Text ===
  static const Color textPrimary = Color(0xFFFFFFFF);
  static const Color textSecondary = Color(0xFF94A3B8);
  static const Color textTertiary = Color(0xFF475569);
  static const Color textDisabled = Color(0xFF2D3F55);

  // === Semantic ===
  static const Color error = Color(0xFFFF5252);
  static const Color warning = Color(0xFFFFB300);
  static const Color success = Color(0xFF00E676);
  static const Color info = Color(0xFF40C4FF);

  // === UI Elements ===
  static const Color divider = Color(0x14FFFFFF); // 8% white
  static const Color border = Color(0x1AFFFFFF); // 10% white
  static const Color glassBg = Color(0x0DFFFFFF); // 5% white
  static const Color overlayDark = Color(0xCC000000); // 80% black

  // === Doctor Badge ===
  static const Color verifiedBadge = Color(0xFF0FFCBE);

  // === Light Theme (optional) ===
  static const Color lightBackground = Color(0xFFF0F4FF);
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightTextPrimary = Color(0xFF0A1628);
  static const Color lightTextSecondary = Color(0xFF4A5568);
}

class VVGradients {
  VVGradients._();

  static const LinearGradient premium = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [VVColors.premiumStart, VVColors.premiumEnd],
  );

  static const LinearGradient teal = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [VVColors.accentTeal, VVColors.accentEmerald],
  );

  static const LinearGradient backgroundGlow = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [Color(0xFF0A1F40), VVColors.backgroundPrimary],
  );

  static const LinearGradient cardGlass = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0x14FFFFFF), Color(0x05FFFFFF)],
  );
}

class VVTextStyles {
  VVTextStyles._();

  // === Headings (Sora) ===
  static const TextStyle displayLarge = TextStyle(
    fontFamily: 'Sora',
    fontSize: 36,
    fontWeight: FontWeight.w700,
    color: VVColors.textPrimary,
    letterSpacing: -0.5,
  );

  static const TextStyle displayMedium = TextStyle(
    fontFamily: 'Sora',
    fontSize: 28,
    fontWeight: FontWeight.w700,
    color: VVColors.textPrimary,
    letterSpacing: -0.3,
  );

  static const TextStyle headingLarge = TextStyle(
    fontFamily: 'Sora',
    fontSize: 22,
    fontWeight: FontWeight.w600,
    color: VVColors.textPrimary,
    letterSpacing: -0.2,
  );

  static const TextStyle headingMedium = TextStyle(
    fontFamily: 'Sora',
    fontSize: 18,
    fontWeight: FontWeight.w600,
    color: VVColors.textPrimary,
  );

  static const TextStyle headingSmall = TextStyle(
    fontFamily: 'Sora',
    fontSize: 16,
    fontWeight: FontWeight.w600,
    color: VVColors.textPrimary,
  );

  // === Body (Inter) ===
  static const TextStyle bodyLarge = TextStyle(
    fontFamily: 'Inter',
    fontSize: 16,
    fontWeight: FontWeight.w400,
    color: VVColors.textPrimary,
    height: 1.6,
  );

  static const TextStyle bodyMedium = TextStyle(
    fontFamily: 'Inter',
    fontSize: 14,
    fontWeight: FontWeight.w400,
    color: VVColors.textSecondary,
    height: 1.5,
  );

  static const TextStyle bodySmall = TextStyle(
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: FontWeight.w400,
    color: VVColors.textTertiary,
    height: 1.4,
  );

  static const TextStyle caption = TextStyle(
    fontFamily: 'Inter',
    fontSize: 11,
    fontWeight: FontWeight.w400,
    color: VVColors.textTertiary,
  );

  // === Labels ===
  static const TextStyle labelLarge = TextStyle(
    fontFamily: 'Inter',
    fontSize: 14,
    fontWeight: FontWeight.w600,
    color: VVColors.textPrimary,
    letterSpacing: 0.1,
  );

  static const TextStyle labelMedium = TextStyle(
    fontFamily: 'Inter',
    fontSize: 12,
    fontWeight: FontWeight.w600,
    color: VVColors.textPrimary,
    letterSpacing: 0.3,
  );

  // === Special ===
  static const TextStyle tealAccent = TextStyle(
    fontFamily: 'Sora',
    fontSize: 14,
    fontWeight: FontWeight.w600,
    color: VVColors.accentTeal,
  );

  static const TextStyle premiumLabel = TextStyle(
    fontFamily: 'Sora',
    fontSize: 13,
    fontWeight: FontWeight.w700,
    color: VVColors.premiumStart,
    letterSpacing: 0.5,
  );
}

class VVSpacing {
  VVSpacing._();

  static const double xs = 4.0;
  static const double sm = 8.0;
  static const double md = 12.0;
  static const double lg = 16.0;
  static const double xl = 20.0;
  static const double xxl = 24.0;
  static const double xxxl = 32.0;
  static const double huge = 48.0;

  static const EdgeInsets screenPadding =
      EdgeInsets.symmetric(horizontal: 20, vertical: 16);
  static const EdgeInsets cardPadding = EdgeInsets.all(16);
  static const EdgeInsets sectionPadding = EdgeInsets.symmetric(vertical: 12);
}

class VVBorderRadius {
  VVBorderRadius._();

  static const BorderRadius small = BorderRadius.all(Radius.circular(8));
  static const BorderRadius medium = BorderRadius.all(Radius.circular(12));
  static const BorderRadius large = BorderRadius.all(Radius.circular(16));
  static const BorderRadius xlarge = BorderRadius.all(Radius.circular(20));
  static const BorderRadius pill = BorderRadius.all(Radius.circular(50));
  static const BorderRadius circle = BorderRadius.all(Radius.circular(999));
}

// ============================================================
// THEME DATA
// ============================================================

class VVTheme {
  VVTheme._();

  static ThemeData get dark => ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: VVColors.backgroundPrimary,
        colorScheme: const ColorScheme.dark(
          primary: VVColors.accentTeal,
          secondary: VVColors.accentEmerald,
          surface: VVColors.backgroundSurface,
          error: VVColors.error,
          onPrimary: VVColors.backgroundPrimary,
          onSecondary: VVColors.backgroundPrimary,
          onSurface: VVColors.textPrimary,
          onError: VVColors.textPrimary,
        ),
        fontFamily: 'Inter',

        // AppBar
        appBarTheme: const AppBarTheme(
          backgroundColor: VVColors.backgroundPrimary,
          elevation: 0,
          scrolledUnderElevation: 0,
          centerTitle: false,
          titleTextStyle: VVTextStyles.headingMedium,
          iconTheme: IconThemeData(color: VVColors.textPrimary),
          systemOverlayStyle: SystemUiOverlayStyle(
            statusBarColor: Colors.transparent,
            statusBarIconBrightness: Brightness.light,
            statusBarBrightness: Brightness.dark,
          ),
        ),

        // Bottom Navigation
        navigationBarTheme: NavigationBarThemeData(
          backgroundColor: VVColors.backgroundSurface,
          indicatorColor: VVColors.accentTeal.withValues(alpha: 0.15),
          labelTextStyle: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return VVTextStyles.labelMedium
                  .copyWith(color: VVColors.accentTeal);
            }
            return VVTextStyles.labelMedium
                .copyWith(color: VVColors.textTertiary);
          }),
          iconTheme: WidgetStateProperty.resolveWith((states) {
            if (states.contains(WidgetState.selected)) {
              return const IconThemeData(color: VVColors.accentTeal);
            }
            return const IconThemeData(color: VVColors.textTertiary);
          }),
          elevation: 0,
          height: 68,
        ),

        // Cards
        cardTheme: CardThemeData(
          color: VVColors.backgroundSurface,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: VVBorderRadius.large,
            side: const BorderSide(color: VVColors.border, width: 1),
          ),
          margin: EdgeInsets.zero,
        ),

        // Input Fields
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: VVColors.backgroundSurface,
          contentPadding:
              const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          border: OutlineInputBorder(
            borderRadius: VVBorderRadius.medium,
            borderSide: const BorderSide(color: VVColors.border),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: VVBorderRadius.medium,
            borderSide: const BorderSide(color: VVColors.border),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: VVBorderRadius.medium,
            borderSide:
                const BorderSide(color: VVColors.accentTeal, width: 1.5),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: VVBorderRadius.medium,
            borderSide: const BorderSide(color: VVColors.error),
          ),
          labelStyle: VVTextStyles.bodyMedium,
          hintStyle:
              VVTextStyles.bodyMedium.copyWith(color: VVColors.textTertiary),
        ),

        // Elevated Button
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: VVColors.accentTeal,
            foregroundColor: VVColors.backgroundPrimary,
            minimumSize: const Size(double.infinity, 52),
            shape: RoundedRectangleBorder(borderRadius: VVBorderRadius.medium),
            textStyle: VVTextStyles.labelLarge
                .copyWith(color: VVColors.backgroundPrimary),
            elevation: 0,
          ),
        ),

        // Text Button
        textButtonTheme: TextButtonThemeData(
          style: TextButton.styleFrom(
            foregroundColor: VVColors.accentTeal,
            textStyle: VVTextStyles.labelLarge,
            minimumSize: const Size(0, 44),
          ),
        ),

        // Outlined Button
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: VVColors.accentTeal,
            side: const BorderSide(color: VVColors.accentTeal),
            minimumSize: const Size(double.infinity, 52),
            shape: RoundedRectangleBorder(borderRadius: VVBorderRadius.medium),
            textStyle: VVTextStyles.labelLarge,
          ),
        ),

        // Divider
        dividerTheme: const DividerThemeData(
          color: VVColors.divider,
          thickness: 1,
          space: 1,
        ),

        // Chip
        chipTheme: ChipThemeData(
          backgroundColor: VVColors.backgroundElevated,
          selectedColor: VVColors.accentTeal.withValues(alpha: 0.15),
          labelStyle: VVTextStyles.labelMedium,
          side: const BorderSide(color: VVColors.border),
          shape:
              const RoundedRectangleBorder(borderRadius: VVBorderRadius.pill),
        ),

        // Snackbar
        snackBarTheme: SnackBarThemeData(
          backgroundColor: VVColors.backgroundElevated,
          contentTextStyle:
              VVTextStyles.bodyMedium.copyWith(color: VVColors.textPrimary),
          shape:
              const RoundedRectangleBorder(borderRadius: VVBorderRadius.medium),
          behavior: SnackBarBehavior.floating,
        ),

        // Bottom Sheet
        bottomSheetTheme: const BottomSheetThemeData(
          backgroundColor: VVColors.backgroundModal,
          modalBarrierColor: VVColors.overlayDark,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.only(
              topLeft: Radius.circular(24),
              topRight: Radius.circular(24),
            ),
          ),
        ),

        // Dialog
        dialogTheme: const DialogThemeData(
          backgroundColor: VVColors.backgroundModal,
          shape: RoundedRectangleBorder(borderRadius: VVBorderRadius.xlarge),
        ),
      );

  static ThemeData get light => ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,
        scaffoldBackgroundColor: VVColors.lightBackground,
        colorScheme: ColorScheme.light(
          primary: VVColors.premiumStart,
          secondary: VVColors.accentEmerald,
          surface: VVColors.lightSurface,
          error: VVColors.error,
        ),
        fontFamily: 'Inter',
        appBarTheme: AppBarTheme(
          backgroundColor: VVColors.lightBackground,
          elevation: 0,
          titleTextStyle: VVTextStyles.headingMedium
              .copyWith(color: VVColors.lightTextPrimary),
          iconTheme: const IconThemeData(color: Color(0xFF0A1628)),
        ),
      );
}
