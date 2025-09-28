const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  businessName: {
    type: String,
    required: true,
    trim: true
  },
  ownerName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  businessType: {
    type: String,
    enum: ['individual', 'company', 'franchise'],
    required: true
  },
  services: [{
    category: {
      type: String,
      enum: ['electrical', 'plumbing', 'cctv', 'it_support', 'carpentry', 'cleaning', 'appliance_repair', 'painting', 'pest_control'],
      required: true
    },
    subcategories: [String],
    pricing: {
      basePrice: Number,
      hourlyRate: Number,
      serviceFee: Number
    },
    availability: {
      days: [String], // ['monday', 'tuesday', ...]
      hours: {
        from: String, // '09:00'
        to: String    // '18:00'
      }
    }
  }],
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
    },
    serviceRadius: {
      type: Number, // in kilometers
      default: 10
    }
  },
  documents: {
    businessLicense: String,
    insurance: String,
    taxId: String,
    certifications: [String]
  },
  rating: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  },
  technicians: [{
    name: String,
    phone: String,
    email: String,
    specializations: [String],
    isActive: {
      type: Boolean,
      default: true
    },
    currentLocation: {
      latitude: Number,
      longitude: Number,
      lastUpdated: Date
    }
  }],
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String,
    bankName: String
  },
  commission: {
    percentage: {
      type: Number,
      default: 15 // Platform commission percentage
    }
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'suspended', 'rejected'],
    default: 'pending'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isOnline: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
businessSchema.index({ 'location.coordinates': '2dsphere' });
businessSchema.index({ 'services.category': 1 });
businessSchema.index({ status: 1, isActive: 1 });

module.exports = mongoose.model('Business', businessSchema);