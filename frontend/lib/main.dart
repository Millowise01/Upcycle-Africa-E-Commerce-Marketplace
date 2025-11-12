import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:upcycle_africa/core/theme/app_theme.dart';
import 'package:upcycle_africa/core/router/app_router.dart';
import 'package:upcycle_africa/core/providers/auth_provider.dart';
import 'package:upcycle_africa/core/services/storage_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize Firebase
  await Firebase.initializeApp();

  // Initialize storage
  await StorageService.init();

  runApp(const ProviderScope(child: UpcycleAfricaApp()));
}

class UpcycleAfricaApp extends ConsumerWidget {
  const UpcycleAfricaApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final theme = AppTheme.lightTheme;

    return MaterialApp.router(
      title: 'Upcycle Africa',
      debugShowCheckedModeBanner: false,
      theme: theme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.light,
      routerConfig: router,
    );
  }
}
