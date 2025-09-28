# ServiceHub Platform API Documentation

## Overview

The ServiceHub platform uses a microservices architecture with RESTful APIs and WebSocket connections for real-time features.

## Base URLs

- **User Service**: `http://localhost:3001/api`
- **Business Service**: `http://localhost:3002/api`
- **Order Service**: `http://localhost:3003/api`
- **Technician Service**: `http://localhost:3004/api`
- **Real-time Service**: `http://localhost:3005` (WebSocket + HTTP)
- **Payment Service**: `http://localhost:3006/api`
- **Notification Service**: `http://localhost:3007/api`

## Authentication

All API requests require authentication via JWT tokens in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## User Service API

### Authentication Endpoints

#### POST /auth/register
Register a new user account.
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "securepassword"
}
```

#### POST /auth/login
User login.
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### POST /auth/verify-otp
Verify phone number with OTP.
```json
{
  "phone": "+1234567890",
  "otp": "123456"
}
```

### User Profile Endpoints

#### GET /users/profile
Get current user profile.

#### PUT /users/profile
Update user profile.

#### POST /users/addresses
Add new address.

#### GET /users/addresses
Get user addresses.

#### PUT /users/addresses/:id
Update address.

#### DELETE /users/addresses/:id
Delete address.

## Business Service API

### Business Registration

#### POST /business/register
Register a new business.
```json
{
  "businessName": "ABC Electrical Services",
  "ownerName": "John Smith",
  "email": "business@example.com",
  "phone": "+1234567890",
  "businessType": "company",
  "services": [
    {
      "category": "electrical",
      "subcategories": ["wiring", "repair"],
      "pricing": {
        "basePrice": 500,
        "hourlyRate": 200
      }
    }
  ],
  "location": {
    "address": {
      "street": "123 Business St",
      "city": "City",
      "state": "State",
      "zipCode": "12345"
    },
    "coordinates": {
      "latitude": 40.7128,
      "longitude": -74.0060
    }
  }
}
```

#### GET /business/profile
Get business profile.

#### PUT /business/profile
Update business profile.

#### POST /business/technicians
Add technician to business.

#### GET /business/orders
Get business orders.

#### PUT /business/orders/:id/status
Update order status.

## Order Service API

### Order Management

#### POST /orders
Create new service order.
```json
{
  "service": {
    "category": "electrical",
    "subcategory": "wiring",
    "description": "Kitchen electrical wiring needed",
    "urgency": "medium"
  },
  "location": {
    "address": {
      "street": "456 Home St",
      "city": "City",
      "state": "State",
      "zipCode": "12345"
    },
    "coordinates": {
      "latitude": 40.7580,
      "longitude": -73.9855
    }
  },
  "scheduling": {
    "preferredDate": "2023-12-01",
    "preferredTime": "10:00"
  },
  "paymentMethod": "card"
}
```

#### GET /orders
Get user orders.

#### GET /orders/:id
Get specific order details.

#### PUT /orders/:id/cancel
Cancel order.

#### POST /orders/:id/rating
Rate completed order.
```json
{
  "score": 5,
  "feedback": "Excellent service!"
}
```

## Real-time Service WebSocket Events

### Client to Server Events

#### technician_location_update
```javascript
socket.emit('technician_location_update', {
  latitude: 40.7128,
  longitude: -74.0060
});
```

#### join_order_room
```javascript
socket.emit('join_order_room', 'order_12345');
```

#### search_nearby_technicians
```javascript
socket.emit('search_nearby_technicians', {
  latitude: 40.7128,
  longitude: -74.0060,
  serviceCategory: 'electrical',
  radius: 10
});
```

### Server to Client Events

#### nearby_technicians
```javascript
socket.on('nearby_technicians', (technicians) => {
  console.log('Nearby technicians:', technicians);
});
```

#### order_status_changed
```javascript
socket.on('order_status_changed', (update) => {
  console.log('Order update:', update);
});
```

#### technician_location_updated
```javascript
socket.on('technician_location_updated', (location) => {
  console.log('Technician location:', location);
});
```

## Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": {}
  }
}
```

## Status Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **409**: Conflict
- **422**: Validation Error
- **500**: Internal Server Error

## Rate Limiting

- **General API**: 100 requests per minute per IP
- **Authentication**: 10 requests per minute per IP
- **Real-time WebSocket**: Connection-based throttling

## Service Categories

Available service categories:
- `electrical` - Electrical work
- `plumbing` - Plumbing services
- `cctv` - CCTV installation/maintenance
- `it_support` - IT support services
- `carpentry` - Carpentry work
- `cleaning` - Cleaning services
- `appliance_repair` - Appliance repair
- `painting` - Painting services
- `pest_control` - Pest control

## Order Status Flow

1. `placed` - Order placed by customer
2. `accepted` - Accepted by business
3. `technician_assigned` - Technician assigned
4. `in_progress` - Work in progress
5. `completed` - Work completed
6. `cancelled` - Order cancelled

## Testing

Use the provided Postman collection in `/docs/ServiceHub-API.postman_collection.json` for testing the APIs.