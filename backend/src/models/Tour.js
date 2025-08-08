const mongoose = require('mongoose');

const tourSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: Number,
    required: true,
    min: 1 // Duration in hours
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'MXN']
  },
  maxCapacity: {
    type: Number,
    required: true,
    min: 1
  },
  availableDates: [{
    date: {
      type: Date,
      required: true
    },
    availableSpots: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  location: {
    city: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  category: {
    type: String,
    required: true,
    enum: ['Adventure', 'Cultural', 'Relaxation', 'Educational', 'Food', 'Nature']
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Moderate', 'Difficult', 'Expert']
  },
  included: [{
    type: String,
    trim: true
  }],
  notIncluded: [{
    type: String,
    trim: true
  }],
  requirements: [{
    type: String,
    trim: true
  }],
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: {
      type: String,
      trim: true
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
tourSchema.index({ category: 1, isActive: 1 });
tourSchema.index({ 'location.city': 1, 'location.country': 1 });

module.exports = mongoose.model('Tour', tourSchema);
