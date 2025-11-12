import 'package:flutter/material.dart';

class AppTheme {
  // Polar Night Colors (Dark Blue/Navy)
  static const Color polarNightPrimary = Color(0xFF2E3440);
  static const Color polarNightSecondary = Color(0xFF3B4252);
  static const Color polarNightTertiary = Color(0xFF434C5E);
  static const Color polarNightDark = Color(0xFF1E222A);

  // Arctic Sunrise Colors (Orange/Yellow Accents)
  static const Color arcticSunrise = Color(0xFFFFA500);
  static const Color arcticSunriseLight = Color(0xFFFFB84D);
  static const Color arcticSunriseDark = Color(0xFFE69400);
  static const Color arcticSunriseAccent = Color(0xFFFFD700);

  // Ice Mist Colors (Light Gray/White for Text)
  static const Color iceMist = Color(0xFFECEFF4);
  static const Color iceMistLight = Color(0xFFF8F9FA);
  static const Color iceMistDark = Color(0xFFD8DEE9);
  static const Color iceMistText = Color(0xFF4C566A);

  // Additional Colors
  static const Color success = Color(0xFF4CAF50);
  static const Color error = Color(0xFFE53935);
  static const Color warning = Color(0xFFFFC107);
  static const Color info = Color(0xFF2196F3);

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      primaryColor: polarNightPrimary,
      scaffoldBackgroundColor: iceMistLight,
      colorScheme: ColorScheme.light(
        primary: polarNightPrimary,
        secondary: arcticSunrise,
        tertiary: polarNightSecondary,
        surface: Colors.white,
        background: iceMistLight,
        error: error,
        onPrimary: Colors.white,
        onSecondary: Colors.white,
        onSurface: polarNightDark,
        onBackground: polarNightDark,
        onError: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: polarNightPrimary,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: true,
        iconTheme: IconThemeData(color: Colors.white),
      ),
      cardTheme: CardTheme(
        color: Colors.white,
        elevation: 2,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: arcticSunrise,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          elevation: 2,
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: polarNightPrimary,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          side: const BorderSide(color: polarNightPrimary, width: 1.5),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: arcticSunrise,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: iceMistDark),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: iceMistDark),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: arcticSunrise, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: error),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: error, width: 2),
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 12,
        ),
      ),
      textTheme: const TextTheme(
        displayLarge: TextStyle(
          fontSize: 32,
          fontWeight: FontWeight.bold,
          color: polarNightDark,
          letterSpacing: -0.5,
        ),
        displayMedium: TextStyle(
          fontSize: 28,
          fontWeight: FontWeight.bold,
          color: polarNightDark,
          letterSpacing: -0.5,
        ),
        displaySmall: TextStyle(
          fontSize: 24,
          fontWeight: FontWeight.bold,
          color: polarNightDark,
        ),
        headlineLarge: TextStyle(
          fontSize: 22,
          fontWeight: FontWeight.w600,
          color: polarNightDark,
        ),
        headlineMedium: TextStyle(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: polarNightDark,
        ),
        headlineSmall: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w600,
          color: polarNightDark,
        ),
        titleLarge: TextStyle(
          fontSize: 16,
          fontWeight: FontWeight.w600,
          color: polarNightDark,
        ),
        titleMedium: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: polarNightDark,
        ),
        titleSmall: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: iceMistText,
        ),
        bodyLarge: TextStyle(
          fontSize: 16,
          fontWeight: FontWeight.normal,
          color: polarNightDark,
        ),
        bodyMedium: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.normal,
          color: polarNightDark,
        ),
        bodySmall: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.normal,
          color: iceMistText,
        ),
        labelLarge: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: polarNightDark,
        ),
        labelMedium: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: iceMistText,
        ),
        labelSmall: TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.w500,
          color: iceMistText,
        ),
      ),
      fontFamily: 'Inter',
    );
  }

  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      primaryColor: arcticSunrise,
      scaffoldBackgroundColor: polarNightDark,
      colorScheme: ColorScheme.dark(
        primary: arcticSunrise,
        secondary: arcticSunriseLight,
        tertiary: polarNightSecondary,
        surface: polarNightPrimary,
        background: polarNightDark,
        error: error,
        onPrimary: polarNightDark,
        onSecondary: polarNightDark,
        onSurface: iceMist,
        onBackground: iceMist,
        onError: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: polarNightPrimary,
        foregroundColor: iceMist,
        elevation: 0,
        centerTitle: true,
      ),
      cardTheme: CardTheme(
        color: polarNightPrimary,
        elevation: 2,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      textTheme: const TextTheme(
        displayLarge: TextStyle(
          fontSize: 32,
          fontWeight: FontWeight.bold,
          color: iceMist,
        ),
        displayMedium: TextStyle(
          fontSize: 28,
          fontWeight: FontWeight.bold,
          color: iceMist,
        ),
        displaySmall: TextStyle(
          fontSize: 24,
          fontWeight: FontWeight.bold,
          color: iceMist,
        ),
        bodyLarge: TextStyle(
          fontSize: 16,
          fontWeight: FontWeight.normal,
          color: iceMist,
        ),
        bodyMedium: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.normal,
          color: iceMist,
        ),
        bodySmall: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.normal,
          color: iceMistDark,
        ),
      ),
      fontFamily: 'Inter',
    );
  }
}
