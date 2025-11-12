# Upcycle Africa E-Commerce Marketplace

A cross-platform mobile marketplace enabling verified sellers to list and sell upcycled products, featuring payment integration, logistics automation, environmental tracking, and storytelling components.

## 🚀 Features

### Authentication
- Email/Phone sign-up and login
- OTP verification
- Password reset and user session management

### User Roles
- **Buyer**: Browse, purchase, track orders, leave reviews
- **Seller**: Manage listings, view analytics, handle orders and payouts
- **Moderator**: Approve sellers, verify listings, resolve disputes

### Product Catalog
- Filter and search by material, origin, and product type
- 360° images, videos, and detailed upcycling stories
- Display impact statistics per item

### Orders
- Real-time order creation, update, and status tracking
- Push notifications for all order events
- Return/refund process support

### Payments
- Multi-currency display (KES, RWF)
- Mobile money integration (M-Pesa, MoMo)
- Visa/MasterCard and local bank transfers
- Automated seller payouts after commission deduction

### Shipping
- Seller-managed fulfillment
- Integration with APIs (T-Ship, Leta, DHL, FedEx)
- Automated rate calculation, label generation, and tracking

### Community & Gamification
- Badges and points for sustainable actions
- User progress tracking via profile
- Access to educational content hub

## 🏗️ Architecture

### Frontend
- **Framework**: Flutter
- **State Management**: Riverpod
- **Navigation**: GoRouter
- **Theme**: Polar Night (dark blue/navy), Arctic Sunrise (orange/yellow accents), Ice Mist (light gray/white)

### Backend
- **Framework**: NestJS
- **Database**: PostgreSQL
- **Queue**: Redis (Bull)
- **Authentication**: JWT
- **API Documentation**: Swagger

### Infrastructure
- **Containerization**: Docker
- **Database**: PostgreSQL
- **Cache/Queue**: Redis
- **Storage**: AWS S3 (for media files)

## 📁 Project Structure

```
.
├── backend/                 # NestJS Backend API
│   ├── src/
│   │   ├── entities/        # Database entities
│   │   ├── modules/         # Feature modules
│   │   │   ├── auth/        # Authentication
│   │   │   ├── users/       # User management
│   │   │   ├── products/    # Product catalog
│   │   │   ├── orders/      # Order management
│   │   │   ├── payments/    # Payment processing
│   │   │   ├── logistics/   # Shipping integration
│   │   │   ├── community/   # Community features
│   │   │   ├── moderator/   # Moderation tools
│   │   │   └── media/       # Media handling
│   │   ├── config/          # Configuration
│   │   └── main.ts          # Application entry
│   └── package.json
│
├── frontend/                # Flutter Mobile App
│   ├── lib/
│   │   ├── core/            # Core functionality
│   │   │   ├── theme/       # App theme
│   │   │   ├── router/      # Navigation
│   │   │   ├── services/    # API services
│   │   │   ├── providers/   # State management
│   │   │   └── models/      # Data models
│   │   └── features/        # Feature modules
│   │       ├── auth/        # Authentication
│   │       ├── home/        # Home screen
│   │       ├── products/    # Product catalog
│   │       ├── orders/      # Order management
│   │       ├── cart/        # Shopping cart
│   │       ├── checkout/    # Checkout process
│   │       ├── profile/     # User profile
│   │       ├── seller/      # Seller dashboard
│   │       └── community/   # Community features
│   └── pubspec.yaml
│
├── docker-compose.yml       # Docker compose configuration
└── README.md               # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- Flutter 3.0+
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration

5. Start the database and Redis using Docker:
```bash
docker-compose up -d postgres redis
```

6. Run database migrations:
```bash
npm run migration:run
```

7. Start the development server:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000/api`
Swagger documentation: `http://localhost:3000/api/docs`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
flutter pub get
```

3. Update the API base URL in `lib/core/services/api_service.dart`:
```dart
static const String baseUrl = 'http://localhost:3000/api';
```

4. Run the app:
```bash
flutter run
```

### Docker Setup

1. Start all services:
```bash
docker-compose up -d
```

2. Stop all services:
```bash
docker-compose down
```

3. View logs:
```bash
docker-compose logs -f
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
flutter test
```

## 📱 Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 3000)
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `DB_DATABASE`: Database name
- `JWT_SECRET`: JWT secret key
- `JWT_REFRESH_SECRET`: JWT refresh secret key
- `REDIS_HOST`: Redis host
- `REDIS_PORT`: Redis port
- `AWS_ACCESS_KEY_ID`: AWS access key
- `AWS_SECRET_ACCESS_KEY`: AWS secret key
- `AWS_S3_BUCKET`: S3 bucket name

## 🔒 Security

- JWT authentication with refresh tokens
- Password hashing using bcrypt
- Rate limiting on API endpoints
- CORS configuration
- Helmet.js for security headers
- Input validation using class-validator

## 📝 API Documentation

API documentation is available at `/api/docs` when the backend is running.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- NestJS team for the amazing framework
- Flutter team for the cross-platform framework
- All contributors and supporters

## 📧 Contact

For questions or support, please open an issue on GitHub.
