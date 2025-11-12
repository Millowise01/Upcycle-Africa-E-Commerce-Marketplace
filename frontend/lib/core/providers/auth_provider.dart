import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:upcycle_africa/core/models/user_model.dart';
import 'package:upcycle_africa/core/services/api_service.dart';
import 'package:upcycle_africa/core/services/storage_service.dart';

class AuthState {
  final UserModel? user;
  final String? accessToken;
  final bool isAuthenticated;
  final bool isLoading;
  final String? error;

  AuthState({
    this.user,
    this.accessToken,
    this.isAuthenticated = false,
    this.isLoading = false,
    this.error,
  });

  AuthState copyWith({
    UserModel? user,
    String? accessToken,
    bool? isAuthenticated,
    bool? isLoading,
    String? error,
  }) {
    return AuthState(
      user: user ?? this.user,
      accessToken: accessToken ?? this.accessToken,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isLoading: isLoading ?? this.isLoading,
      error: error,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final ApiService _apiService = ApiService();

  AuthNotifier() : super(AuthState()) {
    _checkAuthStatus();
  }

  Future<void> _checkAuthStatus() async {
    final token = await StorageService.getToken();
    final userId = StorageService.getUserId();

    if (token != null && userId != null) {
      // Fetch user data
      try {
        final response = await _apiService.get('/auth/profile');
        final user = UserModel.fromJson(response.data);
        state = state.copyWith(
          user: user,
          accessToken: token,
          isAuthenticated: true,
        );
      } catch (e) {
        await logout();
      }
    }
  }

  Future<void> login(String email, String password) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final response = await _apiService.post(
        '/auth/login',
        data: {'email': email, 'password': password},
      );

      final accessToken = response.data['access_token'];
      final refreshToken = response.data['refresh_token'];
      final user = UserModel.fromJson(response.data['user']);

      await StorageService.saveToken(accessToken);
      await StorageService.saveRefreshToken(refreshToken);
      await StorageService.saveUserId(user.id);

      state = state.copyWith(
        user: user,
        accessToken: accessToken,
        isAuthenticated: true,
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  Future<void> register({
    required String name,
    required String email,
    required String phone,
    String? password,
    String? role,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final response = await _apiService.post(
        '/auth/register',
        data: {
          'name': name,
          'email': email,
          'phone': phone,
          'password': password,
          'role': role ?? 'buyer',
        },
      );

      final user = UserModel.fromJson(response.data);
      await StorageService.saveUserId(user.id);

      state = state.copyWith(user: user, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  Future<void> verifyOtp(String userId, String otpCode) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      await _apiService.post(
        '/auth/verify-otp',
        data: {'userId': userId, 'otpCode': otpCode},
      );

      // After OTP verification, login if password exists
      if (state.user != null) {
        state = state.copyWith(isLoading: false);
      }
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  Future<void> logout() async {
    await StorageService.clearTokens();
    await StorageService.clearUserData();
    state = AuthState();
  }

  Future<void> refreshUser() async {
    try {
      final response = await _apiService.get('/auth/profile');
      final user = UserModel.fromJson(response.data);
      state = state.copyWith(user: user);
    } catch (e) {
      // Handle error
    }
  }
}

final authStateProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});
