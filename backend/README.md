# Upcycle Africa Backend API

NestJS backend API for the Upcycle Africa E-Commerce Marketplace.

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file:
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration

4. Start PostgreSQL and Redis:
```bash
docker-compose up -d postgres redis
```

5. Run database migrations:
```bash
npm run migration:run
```

6. Start the development server:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000/api`
Swagger documentation: `http://localhost:3000/api/docs`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/resend-otp/:userId` - Resend OTP
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/reset-password` - Request password reset
- `POST /api/auth/update-password` - Update password with OTP
- `GET /api/auth/profile` - Get current user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create a new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/products/:id/approve` - Approve product (Moderator)
- `POST /api/products/:id/reject` - Reject product (Moderator)

### Orders
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create a new order
- `PUT /api/orders/:id/confirm` - Confirm order
- `PUT /api/orders/:id/cancel` - Cancel order
- `PUT /api/orders/:id/status` - Update order status

### Payments
- `GET /api/payments/:id` - Get payment by ID
- `POST /api/payments/:id/process` - Process payment
- `POST /api/payments/:id/refund` - Process refund
- `GET /api/payments/exchange-rate` - Get exchange rate

### Logistics
- `GET /api/logistics/tracking/:trackingNumber` - Get tracking information
- `POST /api/logistics/calculate-rate` - Calculate shipping rate

### Community
- `GET /api/community/profile` - Get user community profile
- `GET /api/community/badges` - Get user badges
- `POST /api/community/award-badge` - Award badge to user
- `POST /api/community/check-badges` - Check and award badges

### Moderator
- `GET /api/moderator/analytics` - Get platform analytics
- `GET /api/moderator/pending-products` - Get pending products
- `GET /api/moderator/pending-sellers` - Get pending sellers
- `POST /api/moderator/sellers/:sellerId/verify` - Verify seller
- `POST /api/moderator/sellers/:sellerId/reject` - Reject seller
- `GET /api/moderator/disputes` - Get disputes
- `POST /api/moderator/disputes/:orderId/resolve` - Resolve dispute

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (String)
- `email` (String, Unique)
- `phone` (String, Unique)
- `password` (String, Hashed)
- `role` (Enum: buyer, seller, moderator)
- `location` (String)
- `isVerified` (Boolean)
- `isSellerVerified` (Boolean)
- `points` (Integer)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Products Table
- `id` (UUID, Primary Key)
- `name` (String)
- `description` (String)
- `category` (String)
- `price` (Decimal)
- `currency` (String)
- `status` (Enum: pending, approved, rejected, sold, inactive)
- `images` (JSONB)
- `videos` (JSONB)
- `storyMedia` (JSONB)
- `material` (String)
- `origin` (String)
- `sellerId` (UUID, Foreign Key)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Orders Table
- `id` (UUID, Primary Key)
- `orderNumber` (String, Unique)
- `buyerId` (UUID, Foreign Key)
- `sellerId` (UUID, Foreign Key)
- `productId` (UUID, Foreign Key)
- `quantity` (Integer)
- `unitPrice` (Decimal)
- `total` (Decimal)
- `currency` (String)
- `status` (Enum: pending, confirmed, processing, shipped, delivered, cancelled, returned, refunded)
- `trackingNumber` (String)
- `shippingAddress` (JSONB)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Payments Table
- `id` (UUID, Primary Key)
- `paymentReference` (String, Unique)
- `orderId` (UUID, Foreign Key)
- `amount` (Decimal)
- `currency` (String)
- `method` (Enum: mpesa, momo, card, bank_transfer)
- `status` (Enum: pending, processing, completed, failed, refunded)
- `commission` (Decimal)
- `sellerAmount` (Decimal)
- `transactionId` (String)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

## Testing

Run unit tests:
```bash
npm test
```

Run e2e tests:
```bash
npm run test:e2e
```

Run tests with coverage:
```bash
npm run test:cov
```

## License

MIT

