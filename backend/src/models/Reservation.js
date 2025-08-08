const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  tour: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tour',
    required: true
  },
  tourDate: {
    type: Date,
    required: true
  },
  numberOfPeople: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'MXN']
  },
  specialRequests: {
    type: String,
    trim: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'cash', 'bank_transfer'],
    required: true
  },
  participants: [{
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true,
      min: 0
    },
    dietaryRestrictions: [{
      type: String,
      trim: true
    }],
    accessibilityNeeds: [{
      type: String,
      trim: true
    }]
  }],
  notes: {
    type: String,
    trim: true
  },
  cancellationReason: {
    type: String,
    trim: true
  },
  cancelledAt: {
    type: Date
  },
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for better query performance
reservationSchema.index({ customer: 1, status: 1 });
reservationSchema.index({ tour: 1, tourDate: 1 });
reservationSchema.index({ status: 1, tourDate: 1 });

// Virtual for total participants
reservationSchema.virtual('totalParticipants').get(function() {
  return this.participants.length;
});

// Ensure virtual fields are serialized
reservationSchema.set('toJSON', { virtuals: true });

// Pre-save middleware to calculate total price
reservationSchema.pre('save', async function(next) {
  if (this.isModified('numberOfPeople') || this.isModified('tour')) {
    try {
      const Tour = mongoose.model('Tour');
      const tour = await Tour.findById(this.tour);
      if (tour) {
        this.totalPrice = tour.price * this.numberOfPeople;
        this.currency = tour.currency;
      }
    } catch (error) {
      next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Reservation', reservationSchema);
