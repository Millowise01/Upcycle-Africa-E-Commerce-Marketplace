class UserModel {
  final String id;
  final String name;
  final String email;
  final String? phone;
  final String role;
  final String? location;
  final bool isVerified;
  final bool isSellerVerified;
  final int points;
  final Map<String, dynamic>? preferences;

  UserModel({
    required this.id,
    required this.name,
    required this.email,
    this.phone,
    required this.role,
    this.location,
    required this.isVerified,
    required this.isSellerVerified,
    required this.points,
    this.preferences,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'],
      name: json['name'],
      email: json['email'],
      phone: json['phone'],
      role: json['role'],
      location: json['location'],
      isVerified: json['isVerified'] ?? false,
      isSellerVerified: json['isSellerVerified'] ?? false,
      points: json['points'] ?? 0,
      preferences: json['preferences'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phone': phone,
      'role': role,
      'location': location,
      'isVerified': isVerified,
      'isSellerVerified': isSellerVerified,
      'points': points,
      'preferences': preferences,
    };
  }
}
