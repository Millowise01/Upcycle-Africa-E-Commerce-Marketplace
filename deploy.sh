#!/bin/bash

# Upcycle Africa Deployment Script

set -e

echo "🚀 Starting Upcycle Africa deployment..."

# Check if .env file exists
if [ ! -f "./backend/.env" ]; then
    echo "❌ Error: .env file not found in backend directory"
    echo "Please copy .env.example to .env and configure your environment variables"
    exit 1
fi

# Build Flutter web app
echo "📱 Building Flutter web app..."
cd frontend
flutter build web --release
cd ..

# Build and start services
echo "🐳 Building and starting Docker services..."
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Run database migrations
echo "🗄️ Running database migrations..."
docker-compose -f docker-compose.prod.yml exec backend npm run migration:run

# Health check
echo "🔍 Performing health check..."
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ Deployment successful! Application is running at http://localhost"
    echo "📚 API documentation available at http://localhost/api/docs"
else
    echo "❌ Health check failed. Please check the logs:"
    docker-compose -f docker-compose.prod.yml logs
    exit 1
fi

echo "🎉 Deployment completed successfully!"