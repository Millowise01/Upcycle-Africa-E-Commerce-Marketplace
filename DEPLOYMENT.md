# Upcycle Africa - Deployment Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Flutter 3.0+
- Docker and Docker Compose
- PostgreSQL 15+
- Redis 7+

### Environment Setup

1. **Backend Configuration**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

2. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd frontend
   flutter pub get
   ```

### Development Deployment

```bash
# Start database and Redis
docker-compose up -d postgres redis

# Run backend
cd backend
npm run start:dev

# Run frontend
cd frontend
flutter run -d web
```

### Production Deployment

#### Option 1: Using Deployment Script (Recommended)

**Windows:**
```cmd
deploy.bat
```

**Linux/macOS:**
```bash
chmod +x deploy.sh
./deploy.sh
```

#### Option 2: Manual Deployment

```bash
# Build Flutter web app
cd frontend
flutter build web --release
cd ..

# Deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker-compose -f docker-compose.prod.yml exec backend npm run migration:run
```

## 🔧 Configuration

### Environment Variables

#### Required Variables
- `JWT_SECRET` - JWT secret key
- `DB_PASSWORD` - Database password
- `REDIS_PASSWORD` - Redis password (optional)

#### Payment Gateways
- **M-Pesa**: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`
- **Mobile Money**: `MOMO_API_KEY`, `MOMO_API_SECRET`
- **Paystack**: `PAYSTACK_SECRET_KEY`, `PAYSTACK_PUBLIC_KEY`

#### Cloud Services
- **AWS S3**: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`
- **Firebase**: `FIREBASE_PROJECT_ID`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`

#### OTP Services
- **Africa's Talking**: `AFRICASTALKING_USERNAME`, `AFRICASTALKING_API_KEY`
- **Twilio**: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`

#### Logistics APIs
- **T-Ship**: `TSHIP_API_KEY`
- **Leta**: `LETA_API_KEY`
- **DHL**: `DHL_API_KEY`
- **FedEx**: `FEDEX_API_KEY`

### SSL Configuration

For production, place SSL certificates in `nginx/ssl/`:
- `cert.pem` - SSL certificate
- `key.pem` - Private key

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
flutter test
```

## 📊 Monitoring

### Health Checks
- Backend: `http://localhost:3000/api/health`
- Application: `http://localhost/health`

### Logs
```bash
# View all logs
docker-compose -f docker-compose.prod.yml logs

# View specific service logs
docker-compose -f docker-compose.prod.yml logs backend
docker-compose -f docker-compose.prod.yml logs nginx
```

## 🔒 Security Features

- JWT authentication with refresh tokens
- Rate limiting (100 requests/minute)
- CORS protection
- Helmet.js security headers
- Input validation
- SQL injection protection
- XSS protection

## 📱 Mobile App Deployment

### Android
```bash
cd frontend
flutter build apk --release
```

### iOS
```bash
cd frontend
flutter build ios --release
```

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check PostgreSQL is running
   - Verify database credentials in `.env`

2. **Redis Connection Failed**
   - Ensure Redis is running
   - Check Redis configuration

3. **Payment Gateway Errors**
   - Verify API keys are correct
   - Check sandbox/production environment settings

4. **File Upload Issues**
   - Confirm AWS S3 credentials
   - Check bucket permissions

### Support

For issues and support:
1. Check logs: `docker-compose logs`
2. Verify environment variables
3. Ensure all services are running
4. Check network connectivity

## 📈 Scaling

### Horizontal Scaling
- Use load balancer (nginx upstream)
- Scale backend containers
- Use Redis cluster for sessions

### Database Scaling
- Read replicas for PostgreSQL
- Connection pooling
- Database indexing optimization

### CDN Integration
- CloudFront for static assets
- Image optimization
- Caching strategies