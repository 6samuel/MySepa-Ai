# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

ServiceHub Platform is an on-demand home services platform that combines the user experience of Rapido/Uber with the business logic of Zomato. It connects customers with local service professionals for electrical work, plumbing, CCTV installation, IT support, carpentry, cleaning, and other services.

## Architecture

### Microservices Architecture
The platform uses a microservices architecture with the following services:

- **user-service** (Port 3001): User management, authentication, profiles, addresses
- **business-service** (Port 3002): Business registration, profiles, service listings
- **order-service** (Port 3003): Order creation, tracking, status management
- **technician-service** (Port 3004): Technician management, assignments, availability
- **realtime-service** (Port 3005): WebSocket connections for live tracking, Socket.io
- **payment-service** (Port 3006): Payment processing, transactions
- **notification-service** (Port 3007): Push notifications, SMS, email

### Technology Stack
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with per-service databases (servicehub_users, servicehub_businesses, etc.)
- **Caching**: Redis for session management and caching
- **Real-time**: Socket.io for live technician tracking
- **Mobile**: React Native 0.72.6
- **Containerization**: Docker with Docker Compose
- **API Gateway**: Nginx for routing

### Database Design
Each service has its own MongoDB database:
- Services are isolated with separate connection strings
- User addresses include geospatial coordinates with 2dsphere indexing
- Payment methods support multiple types (card, UPI, wallet, cash)
- Real-time location updates for technician tracking

## Development Commands

### Docker Operations (Recommended)
```bash
# Start all services with databases
docker-compose up -d

# View logs for specific service
docker-compose logs -f user-service

# Stop all services
docker-compose down

# Start only databases (for manual service development)
docker-compose up -d mongodb redis
```

### Individual Service Development
```bash
# Install dependencies for a service
cd backend/user-service && npm install

# Run service in development mode (with nodemon)
cd backend/user-service && npm run dev

# Run service in production mode
cd backend/user-service && npm start

# Run tests for a service
cd backend/user-service && npm test
```

### Mobile App Development
```bash
# Install dependencies
cd mobile-app && npm install

# Start Metro bundler
cd mobile-app && npm start

# Run on Android
cd mobile-app && npm run android

# Run on iOS (macOS only)
cd mobile-app && npm run ios

# Lint code
cd mobile-app && npm run lint
```

### Testing
```bash
# Test individual service
cd backend/[service-name] && npm test

# Test all services (if script exists)
npm run test:all
```

## Environment Configuration

Copy `.env.example` to `.env` and configure:

### Required Environment Variables
- **Database**: MONGODB_URI, REDIS_URL
- **Authentication**: JWT_SECRET, JWT_EXPIRES_IN
- **External APIs**: GOOGLE_MAPS_API_KEY, RAZORPAY_KEY_ID, STRIPE_SECRET_KEY
- **Notifications**: TWILIO_AUTH_TOKEN, SENDGRID_API_KEY, FIREBASE_PROJECT_ID
- **Service Ports**: All services have configurable ports (3001-3007)

## Service Structure Pattern

Each backend service follows this structure:
```
service-name/
├── src/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routes
│   └── utils/           # Helper functions
├── Dockerfile           # Container configuration
├── package.json         # Dependencies and scripts
└── healthcheck.js       # Docker health check
```

## Real-time Features

The platform includes real-time technician tracking:

### WebSocket Events
- **Client to Server**: `technician_location_update`, `join_order_room`, `search_nearby_technicians`
- **Server to Client**: `nearby_technicians`, `order_status_changed`, `technician_location_updated`

### Integration Points
- Real-time service (port 3005) handles all WebSocket connections
- User and technician apps connect for live tracking
- Order status changes broadcast to relevant parties

## API Design Patterns

### Authentication
- JWT tokens required for all protected endpoints
- Authorization header: `Bearer <jwt_token>`
- Service-to-service communication uses internal tokens

### Response Format
All APIs return standardized responses:
```json
{
  "success": true/false,
  "data": {},
  "message": "Description",
  "error": { "code": "ERROR_CODE", "message": "...", "details": {} }
}
```

### Order Status Flow
`placed` → `accepted` → `technician_assigned` → `in_progress` → `completed` (or `cancelled`)

## Service Categories
- `electrical`, `plumbing`, `cctv`, `it_support`, `carpentry`, `cleaning`, `appliance_repair`, `painting`, `pest_control`

## Development Workflow

### Service Dependencies
1. Start databases first: `docker-compose up -d mongodb redis`
2. Services can run independently but may need other services for full functionality
3. Real-time service requires Redis for WebSocket state management
4. Mobile app requires all backend services for full functionality

### Debugging
- Enable debug logs: `export DEBUG=servicehub:*` (Linux/macOS) or `$env:DEBUG="servicehub:*"` (Windows)
- Docker logs: `docker-compose logs -f [service-name]`
- Application logs: Check `logs/app.log` if configured

### Mobile Development
- React Native 0.72.6 with TypeScript support
- Uses React Navigation for routing
- Includes Socket.io client for real-time features
- Requires Android Studio (Android) or Xcode (iOS)
- Metro bundler must be running for development

## Scaling Considerations

### Database per Service
- Each microservice has its own MongoDB database
- Reduces coupling but requires careful data consistency management
- Use Redis for cross-service caching and real-time state

### Location-Based Queries
- User addresses and business locations use geospatial indexing
- Technician location updates are frequent and require optimized storage
- Consider Redis for temporary location data

## Troubleshooting

### Common Issues
- **Port conflicts**: Services use ports 3001-3007, ensure they're available
- **Database connection**: Verify MongoDB and Redis are running and accessible
- **Docker issues**: Run `docker system prune` to clean up containers/images
- **Mobile app**: Ensure Metro bundler is running and device/emulator is connected

### Service Health
- Each service exposes `/health` endpoint
- Docker health checks configured for container monitoring
- Check service logs for startup issues

## External Dependencies

### Payment Gateways
- Razorpay for Indian payments
- Stripe for international payments
- Support for UPI, cards, wallets, cash

### Communication
- Twilio for SMS notifications
- SendGrid for email notifications
- Firebase for push notifications

### Maps & Location
- Google Maps API for location services
- Real-time location tracking for technicians
- Geospatial queries for service matching