import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:upcycle_africa/core/providers/auth_provider.dart';
import 'package:upcycle_africa/features/auth/presentation/screens/login_screen.dart';
import 'package:upcycle_africa/features/auth/presentation/screens/register_screen.dart';
import 'package:upcycle_africa/features/auth/presentation/screens/otp_verification_screen.dart';
import 'package:upcycle_africa/features/home/presentation/screens/home_screen.dart';
import 'package:upcycle_africa/features/products/presentation/screens/product_list_screen.dart';
import 'package:upcycle_africa/features/products/presentation/screens/product_detail_screen.dart';
import 'package:upcycle_africa/features/orders/presentation/screens/orders_screen.dart';
import 'package:upcycle_africa/features/orders/presentation/screens/order_detail_screen.dart';
import 'package:upcycle_africa/features/cart/presentation/screens/cart_screen.dart';
import 'package:upcycle_africa/features/checkout/presentation/screens/checkout_screen.dart';
import 'package:upcycle_africa/features/profile/presentation/screens/profile_screen.dart';
import 'package:upcycle_africa/features/seller/presentation/screens/seller_dashboard_screen.dart';
import 'package:upcycle_africa/features/community/presentation/screens/community_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      final isLoggedIn = authState.value?.isAuthenticated ?? false;
      final isOnAuthPage =
          state.uri.path == '/login' ||
          state.uri.path == '/register' ||
          state.uri.path == '/otp-verification';

      if (!isLoggedIn && !isOnAuthPage) {
        return '/login';
      }

      if (isLoggedIn && isOnAuthPage) {
        return '/';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/register',
        name: 'register',
        builder: (context, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: '/otp-verification',
        name: 'otp-verification',
        builder: (context, state) {
          final userId = state.uri.queryParameters['userId'];
          return OTPVerificationScreen(userId: userId ?? '');
        },
      ),
      GoRoute(
        path: '/',
        name: 'home',
        builder: (context, state) => const HomeScreen(),
      ),
      GoRoute(
        path: '/products',
        name: 'products',
        builder: (context, state) => const ProductListScreen(),
      ),
      GoRoute(
        path: '/products/:id',
        name: 'product-detail',
        builder: (context, state) {
          final productId = state.pathParameters['id'] ?? '';
          return ProductDetailScreen(productId: productId);
        },
      ),
      GoRoute(
        path: '/cart',
        name: 'cart',
        builder: (context, state) => const CartScreen(),
      ),
      GoRoute(
        path: '/checkout',
        name: 'checkout',
        builder: (context, state) => const CheckoutScreen(),
      ),
      GoRoute(
        path: '/orders',
        name: 'orders',
        builder: (context, state) => const OrdersScreen(),
      ),
      GoRoute(
        path: '/orders/:id',
        name: 'order-detail',
        builder: (context, state) {
          final orderId = state.pathParameters['id'] ?? '';
          return OrderDetailScreen(orderId: orderId);
        },
      ),
      GoRoute(
        path: '/profile',
        name: 'profile',
        builder: (context, state) => const ProfileScreen(),
      ),
      GoRoute(
        path: '/seller/dashboard',
        name: 'seller-dashboard',
        builder: (context, state) => const SellerDashboardScreen(),
      ),
      GoRoute(
        path: '/community',
        name: 'community',
        builder: (context, state) => const CommunityScreen(),
      ),
    ],
  );
});
