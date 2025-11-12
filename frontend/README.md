# Upcycle Africa Flutter App

Flutter mobile application for the Upcycle Africa E-Commerce Marketplace.

## Getting Started

### Prerequisites

- Flutter 3.0+
- Dart 3.0+
- Android Studio / Xcode
- iOS Simulator / Android Emulator

### Installation

1. Install Flutter dependencies:
```bash
flutter pub get
```

2. Update the API base URL in `lib/core/services/api_service.dart`:
```dart
static const String baseUrl = 'http://localhost:3000/api';
```

3. Run the app:
```bash
flutter run
```

## Project Structure

```
lib/
├── core/                    # Core functionality
│   ├── theme/              # App theme
│   ├── router/             # Navigation
│   ├── services/           # API services
│   ├── providers/          # State management
│   └── models/             # Data models
│
└── features/                # Feature modules
    ├── auth/               # Authentication
    ├── home/               # Home screen
    ├── products/           # Product catalog
    ├── orders/             # Order management
    ├── cart/               # Shopping cart
    ├── checkout/           # Checkout process
    ├── profile/            # User profile
    ├── seller/             # Seller dashboard
    └── community/          # Community features
```

## Theme Colors

- **Polar Night**: Dark blue/navy (#2E3440)
- **Arctic Sunrise**: Orange/yellow accents (#FFA500)
- **Ice Mist**: Light gray/white for text (#ECEFF4)

## Features

### Authentication
- Email/Phone registration
- OTP verification
- Login/Logout
- Password reset

### Product Catalog
- Browse products
- Filter by category, material, origin
- Search products
- View product details
- 360° images and videos

### Orders
- Create orders
- Track order status
- View order history
- Cancel orders

### Payments
- Multi-currency support (KES, RWF)
- Mobile money integration
- Card payments
- Bank transfers

### Community
- Badges and points
- User profile
- Community features

## State Management

The app uses Riverpod for state management.

### Providers

- `authStateProvider`: Authentication state
- `productProvider`: Product data
- `orderProvider`: Order data
- `cartProvider`: Shopping cart

## API Integration

The app communicates with the backend API through the `ApiService` class.

### Base URL

Update the base URL in `lib/core/services/api_service.dart`:

```dart
static const String baseUrl = 'http://your-api-url.com/api';
```

## Testing

Run tests:
```bash
flutter test
```

Run tests with coverage:
```bash
flutter test --coverage
```

## Building

### Android

```bash
flutter build apk
```

### iOS

```bash
flutter build ios
```

## License

MIT

