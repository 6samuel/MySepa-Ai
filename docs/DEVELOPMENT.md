# ServiceHub Platform - Development Setup

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher  
- **Docker**: Latest version
- **Docker Compose**: Latest version
- **Git**: Latest version
- **React Native CLI**: Latest version (for mobile development)
- **Android Studio**: For Android development
- **Xcode**: For iOS development (macOS only)

## Environment Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd serviceHub-platform
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file with your actual configuration values.

3. **Install dependencies** (if running without Docker):
   ```bash
   # Backend services
   cd backend/user-service && npm install
   cd ../business-service && npm install
   cd ../order-service && npm install
   cd ../technician-service && npm install
   cd ../realtime-service && npm install
   cd ../payment-service && npm install
   cd ../notification-service && npm install

   # Mobile app
   cd ../../mobile-app && npm install
   ```

## Running the Application

### Option 1: Using Docker (Recommended)

1. **Start all services**:
   ```bash
   docker-compose up -d
   ```

2. **View logs**:
   ```bash
   docker-compose logs -f [service-name]
   ```

3. **Stop all services**:
   ```bash
   docker-compose down
   ```

### Option 2: Manual Setup

1. **Start databases**:
   ```bash
   docker-compose up -d mongodb redis
   ```

2. **Start backend services** (in separate terminals):
   ```bash
   cd backend/user-service && npm run dev
   cd backend/business-service && npm run dev
   cd backend/order-service && npm run dev
   cd backend/technician-service && npm run dev
   cd backend/realtime-service && npm run dev
   cd backend/payment-service && npm run dev
   cd backend/notification-service && npm run dev
   ```

3. **Start mobile app**:
   ```bash
   cd mobile-app
   
   # For Android
   npm run android
   
   # For iOS (macOS only)
   npm run ios
   ```

## Service URLs

Once running, the services will be available at:

- **User Service**: http://localhost:3001
- **Business Service**: http://localhost:3002
- **Order Service**: http://localhost:3003
- **Technician Service**: http://localhost:3004
- **Real-time Service**: http://localhost:3005
- **Payment Service**: http://localhost:3006
- **Notification Service**: http://localhost:3007
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379

## Database Setup

### MongoDB Collections

The following databases and collections will be created automatically:

- **servicehub_users**: User profiles, addresses, preferences
- **servicehub_businesses**: Business profiles, services, technicians
- **servicehub_orders**: Service orders and tracking
- **servicehub_payments**: Payment transactions
- **servicehub_notifications**: Push notifications and messages

### Initial Data

Run the seed scripts to populate initial data:

```bash
# Seed service categories
node scripts/seed-categories.js

# Seed sample businesses (optional)
node scripts/seed-businesses.js
```

## Mobile App Development

### Android Setup

1. **Install Android Studio** and set up Android SDK
2. **Create virtual device** or connect physical device
3. **Enable USB debugging** on physical device
4. **Start Metro bundler**:
   ```bash
   cd mobile-app
   npm start
   ```
5. **Run on Android**:
   ```bash
   npm run android
   ```

### iOS Setup (macOS only)

1. **Install Xcode** from App Store
2. **Install CocoaPods**:
   ```bash
   sudo gem install cocoapods
   cd mobile-app/ios
   pod install
   ```
3. **Run on iOS**:
   ```bash
   cd ..
   npm run ios
   ```

## API Testing

Use the provided Postman collection for API testing:

1. **Import collection**: Import `docs/ServiceHub-API.postman_collection.json`
2. **Set environment**: Configure base URLs and authentication tokens
3. **Test endpoints**: Run individual requests or entire test suites

## Real-time Testing

Test WebSocket connections using:

- **Browser Console**: For basic WebSocket testing
- **Socket.io Client**: For comprehensive testing
- **Postman**: WebSocket collections (if supported)

Example WebSocket client code:
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3005', {
  auth: {
    token: 'your-jwt-token'
  }
});

socket.on('connect', () => {
  console.log('Connected to real-time service');
});
```

## Development Workflow

### Code Structure

```
serviceHub-platform/
├── backend/
│   ├── user-service/
│   ├── business-service/
│   ├── order-service/
│   ├── technician-service/
│   ├── realtime-service/
│   ├── payment-service/
│   └── notification-service/
├── mobile-app/
├── admin-dashboard/
├── business-dashboard/
├── docs/
└── scripts/
```

### Coding Standards

- **JavaScript/TypeScript**: Follow ESLint configuration
- **React Native**: Use React Native community style guide
- **Git**: Use conventional commits
- **API**: Follow RESTful principles
- **Database**: Use proper indexing and relationships

### Testing

Run tests for individual services:

```bash
cd backend/[service-name]
npm test
```

Run all tests:
```bash
npm run test:all
```

### Debugging

Enable debug logs:
```bash
export DEBUG=servicehub:*
```

Use debugger in VS Code:
1. Install Node.js extension
2. Set breakpoints
3. Run debug configuration

## Deployment

### Development Deployment
```bash
docker-compose -f docker-compose.dev.yml up -d
```

### Production Deployment
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Troubleshooting

### Common Issues

1. **Port conflicts**: Check if ports 3001-3007 are available
2. **Database connection**: Ensure MongoDB and Redis are running
3. **Node modules**: Delete node_modules and run `npm install`
4. **Docker issues**: Run `docker system prune` to clean up

### Logs

View service logs:
```bash
# Docker logs
docker-compose logs -f [service-name]

# Application logs
tail -f logs/app.log
```

### Performance

Monitor performance:
- **Memory usage**: `docker stats`
- **Database queries**: MongoDB Compass
- **API response times**: New Relic/DataDog
- **Real-time connections**: Socket.io admin UI

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## Support

For development support:
- **Documentation**: Check `/docs` directory
- **Issues**: Create GitHub issue
- **Slack**: Join development channel
- **Email**: dev-support@servicehub.com