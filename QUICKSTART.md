# Quick Start Guide

## Prerequisites

- Node.js 20+
- Flutter 3.0+
- Docker and Docker Compose
- PostgreSQL 15+ (or use Docker)
- Redis 7+ (or use Docker)

## Quick Setup

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env file with your configuration

# Start PostgreSQL and Redis using Docker
docker-compose up -d postgres redis

# Run database migrations (if needed)
npm run migration:run

# Start development server
npm run start:dev
```

Backend API will be available at: `http://localhost:3000/api`
Swagger docs: `http://localhost:3000/api/docs`

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
flutter pub get

# Update API base URL in lib/core/services/api_service.dart
# Change: static const String baseUrl = 'http://localhost:3000/api';

# Run the app
flutter run
```

### 3. Docker Setup (Alternative)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## Environment Variables

### Backend (.env)

Create a `.env` file in the `backend` directory with the following:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=upcycle_user
DB_PASSWORD=upcycle_password
DB_DATABASE=upcycle_africa

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=30d

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Commission Configuration
COMMISSION_RATE=0.15

# Currency Configuration
DEFAULT_CURRENCY=KES
SUPPORTED_CURRENCIES=KES,RWF
```

## Testing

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

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `GET /api/auth/profile` - Get current user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create a new product (Seller)
- `PUT /api/products/:id` - Update product (Seller)
- `DELETE /api/products/:id` - Delete product (Seller)

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create a new order
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/confirm` - Confirm order
- `PUT /api/orders/:id/cancel` - Cancel order

### Payments
- `GET /api/payments/:id` - Get payment by ID
- `POST /api/payments/:id/process` - Process payment
- `POST /api/payments/:id/refund` - Process refund

## Default User Roles

- **buyer**: Default role for new users
- **seller**: Can list and sell products
- **moderator**: Can approve products and sellers, resolve disputes

## Troubleshooting

### Backend Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running
   - Check database credentials in `.env`
   - Verify database exists

2. **Redis Connection Error**
   - Ensure Redis is running
   - Check Redis configuration in `.env`

3. **Port Already in Use**
   - Change PORT in `.env` file
   - Or kill the process using port 3000

### Frontend Issues

1. **API Connection Error**
   - Check API base URL in `lib/core/services/api_service.dart`
   - Ensure backend is running
   - Check CORS configuration in backend

2. **Build Errors**
   - Run `flutter pub get`
   - Clean build: `flutter clean && flutter pub get`
   - Check Flutter version: `flutter --version`

## Next Steps

1. Configure payment gateways (M-Pesa, MoMo, etc.)
2. Set up cloud storage (AWS S3) for media files
3. Configure OTP service (Africa's Talking, Twilio)
4. Set up push notifications (Firebase)
5. Configure logistics APIs (T-Ship, Leta, DHL, FedEx)
6. Set up monitoring and logging
7. Configure CI/CD pipeline
8. Set up production environment

## Support

For issues or questions, please open an issue on GitHub.

