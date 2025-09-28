const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  customer: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User'
    },
    name: String,
    phone: String
  },
  business: {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Business'
    },
    name: String,
    phone: String
  },
  technician: {
    technicianId: String, // From business.technicians array
    name: String,
    phone: String,
    currentLocation: {
      latitude: Number,
      longitude: Number,
      lastUpdated: Date
    }
  },
  service: {
    category: {
      type: String,
      enum: ['electrical', 'plumbing', 'cctv', 'it_support', 'carpentry', 'cleaning', 'appliance_repair', 'painting', 'pest_control'],
      required: true
    },
    subcategory: String,
    description: String,
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'emergency'],
      default: 'medium'
    },
    images: [String] // URLs to uploaded images
  },
  location: {
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String
    },
    coordinates: {
      latitude: {
        type: Number,
        required: true
      },
      longitude: {
        type: Number,
        required: true
      }
    }
  },
  scheduling: {
    preferredDate: Date,
    preferredTime: String,
    actualDate: Date,
    actualTime: String,
    estimatedDuration: Number // in minutes
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true
    },
    materialCost: {
      type: Number,
      default: 0
    },
    serviceFee: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    }
  },
  payment: {
    method: {
      type: String,
      enum: ['card', 'upi', 'wallet', 'cash'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String,
    paidAt: Date
  },
  status: {
    type: String,
    enum: ['placed', 'accepted', 'technician_assigned', 'in_progress', 'completed', 'cancelled'],
    default: 'placed'
  },
  timeline: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String
  }],
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: String,
    ratedAt: Date
  },
  cancellation: {
    reason: String,
    cancelledBy: {
      type: String,
      enum: ['customer', 'business', 'system']
    },
    cancelledAt: Date
  }
}, {
  timestamps: true
});

// Indexes
orderSchema.index({ 'customer.userId': 1 });
orderSchema.index({ 'business.businessId': 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'location.coordinates': '2dsphere' });
orderSchema.index({ createdAt: -1 });

// Auto-generate order number
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    this.orderNumber = 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);