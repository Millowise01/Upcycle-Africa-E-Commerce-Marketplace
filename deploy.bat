@echo off
echo 🚀 Starting Upcycle Africa deployment...

REM Check if .env file exists
if not exist "backend\.env" (
    echo ❌ Error: .env file not found in backend directory
    echo Please copy .env.example to .env and configure your environment variables
    exit /b 1
)

REM Build Flutter web app
echo 📱 Building Flutter web app...
cd frontend
flutter build web --release
cd ..

REM Build and start services
echo 🐳 Building and starting Docker services...
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 30 /nobreak > nul

REM Run database migrations
echo 🗄️ Running database migrations...
docker-compose -f docker-compose.prod.yml exec backend npm run migration:run

REM Health check
echo 🔍 Performing health check...
curl -f http://localhost/health > nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Deployment successful! Application is running at http://localhost
    echo 📚 API documentation available at http://localhost/api/docs
) else (
    echo ❌ Health check failed. Please check the logs:
    docker-compose -f docker-compose.prod.yml logs
    exit /b 1
)

echo 🎉 Deployment completed successfully!