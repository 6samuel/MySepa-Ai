const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const redis = require('redis');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3005;

// Redis client for storing real-time data
const redisClient = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('connect', () => {
  console.log('Connected to Redis - Realtime Service');
});

redisClient.on('error', (err) => {
  console.error('Redis connection error:', err);
});

// Middleware
app.use(cors());
app.use(express.json());

// Socket.io authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    socket.userId = decoded.id;
    socket.userType = decoded.type; // 'customer', 'business', 'technician'
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

// Store connected users
const connectedUsers = new Map();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.userId} (${socket.userType})`);
  
  // Store connected user
  connectedUsers.set(socket.userId, {
    socketId: socket.id,
    userType: socket.userType,
    connectedAt: new Date()
  });

  // Handle technician location updates
  socket.on('technician_location_update', async (data) => {
    if (socket.userType === 'technician') {
      const locationKey = `technician_location:${socket.userId}`;
      await redisClient.setEx(locationKey, 300, JSON.stringify({
        latitude: data.latitude,
        longitude: data.longitude,
        timestamp: new Date().toISOString()
      }));
      
      // Broadcast to customers tracking this technician
      socket.broadcast.emit('technician_location_updated', {
        technicianId: socket.userId,
        location: {
          latitude: data.latitude,
          longitude: data.longitude
        }
      });
    }
  });

  // Handle order status updates
  socket.on('order_status_update', (data) => {
    // Broadcast to relevant parties (customer, business, technician)
    io.to(`order_${data.orderId}`).emit('order_status_changed', {
      orderId: data.orderId,
      status: data.status,
      message: data.message,
      timestamp: new Date().toISOString()
    });
  });

  // Join order room for real-time updates
  socket.on('join_order_room', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`User ${socket.userId} joined order room: order_${orderId}`);
  });

  // Leave order room
  socket.on('leave_order_room', (orderId) => {
    socket.leave(`order_${orderId}`);
    console.log(`User ${socket.userId} left order room: order_${orderId}`);
  });

  // Handle technician availability updates
  socket.on('technician_availability', async (data) => {
    if (socket.userType === 'technician') {
      const availabilityKey = `technician_availability:${socket.userId}`;
      await redisClient.setEx(availabilityKey, 3600, JSON.stringify({
        isAvailable: data.isAvailable,
        currentOrders: data.currentOrders || 0,
        maxOrders: data.maxOrders || 3
      }));
    }
  });

  // Handle customer search for nearby technicians
  socket.on('search_nearby_technicians', async (data) => {
    if (socket.userType === 'customer') {
      const nearbyTechnicians = await findNearbyTechnicians(
        data.latitude,
        data.longitude,
        data.serviceCategory,
        data.radius || 10
      );
      
      socket.emit('nearby_technicians', nearbyTechnicians);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.userId}`);
    connectedUsers.delete(socket.userId);
  });
});

// Function to find nearby available technicians
async function findNearbyTechnicians(lat, lng, category, radius) {
  // This would typically query your database and redis for available technicians
  // For now, return mock data
  return [
    {
      id: 'tech1',
      name: 'John Electrician',
      rating: 4.5,
      distance: 2.3,
      estimatedArrival: '15-20 min',
      location: { latitude: lat + 0.01, longitude: lng + 0.01 }
    },
    {
      id: 'tech2',
      name: 'Mike Plumber',
      rating: 4.8,
      distance: 1.8,
      estimatedArrival: '10-15 min',
      location: { latitude: lat + 0.005, longitude: lng + 0.005 }
    }
  ];
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    service: 'Realtime Service',
    status: 'healthy',
    connectedUsers: connectedUsers.size,
    timestamp: new Date().toISOString()
  });
});

// API endpoint to get technician location
app.get('/api/technician/:id/location', async (req, res) => {
  try {
    const locationKey = `technician_location:${req.params.id}`;
    const locationData = await redisClient.get(locationKey);
    
    if (locationData) {
      res.json(JSON.parse(locationData));
    } else {
      res.status(404).json({ message: 'Location not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize Redis connection
redisClient.connect().catch(console.error);

server.listen(PORT, () => {
  console.log(`Realtime Service running on port ${PORT}`);
});