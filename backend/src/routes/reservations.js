const express = require('express');
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Tour = require('../models/Tour');
const Customer = require('../models/Customer');
const { auth, adminAuth } = require('../middlewares/auth');

const router = express.Router();

// Get all reservations
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', customer = '', tour = '' } = req.query;
    
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (customer) {
      query.customer = customer;
    }
    
    if (tour) {
      query.tour = tour;
    }

    const reservations = await Reservation.find(query)
      .populate('customer', 'firstName lastName email')
      .populate('tour', 'name price duration')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Reservation.countDocuments(query);

    res.json({
      reservations,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get reservations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reservation by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('customer')
      .populate('tour');
      
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }
    res.json(reservation);
  } catch (error) {
    console.error('Get reservation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new reservation
router.post('/', [
  auth,
  body('customer').isMongoId().withMessage('Valid customer ID required'),
  body('tour').isMongoId().withMessage('Valid tour ID required'),
  body('tourDate').isISO8601(),
  body('numberOfPeople').isNumeric().withMessage('Number of people must be a number'),
  body('paymentMethod').isIn(['credit_card', 'debit_card', 'cash', 'bank_transfer']),
  body('participants').isArray().withMessage('Participants must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { customer, tour, tourDate, numberOfPeople, participants } = req.body;

    // Check if customer exists
    const customerExists = await Customer.findById(customer);
    if (!customerExists) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Check if tour exists and is active
    const tourExists = await Tour.findById(tour);
    if (!tourExists || !tourExists.isActive) {
      return res.status(404).json({ message: 'Tour not found or inactive' });
    }

    // Check if tour date is available
    const availableDate = tourExists.availableDates.find(
      date => date.date.toISOString().split('T')[0] === new Date(tourDate).toISOString().split('T')[0]
    );

    if (!availableDate) {
      return res.status(400).json({ message: 'Tour date not available' });
    }

    if (availableDate.availableSpots < numberOfPeople) {
      return res.status(400).json({ message: 'Not enough spots available' });
    }

    // Validate participants array
    if (participants.length !== numberOfPeople) {
      return res.status(400).json({ message: 'Number of participants must match numberOfPeople' });
    }

    // Create reservation
    const reservation = new Reservation(req.body);
    await reservation.save();

    // Update available spots
    availableDate.availableSpots -= numberOfPeople;
    await tourExists.save();

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('customer')
      .populate('tour');

    res.status(201).json({
      message: 'Reservation created successfully',
      reservation: populatedReservation
    });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update reservation
router.put('/:id', [
  auth,
  body('tourDate').optional().isISO8601(),
  body('numberOfPeople').optional().isNumeric().withMessage('Number of people must be a number'),
  body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']),
  body('paymentStatus').optional().isIn(['pending', 'paid', 'refunded']),
  body('participants').optional().isArray().withMessage('Participants must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // If changing tour date or number of people, update available spots
    if (req.body.tourDate || req.body.numberOfPeople) {
      const tour = await Tour.findById(reservation.tour);
      if (tour) {
        // Restore previous spots
        const previousDate = tour.availableDates.find(
          date => date.date.toISOString().split('T')[0] === reservation.tourDate.toISOString().split('T')[0]
        );
        if (previousDate) {
          previousDate.availableSpots += reservation.numberOfPeople;
        }

        // Check new availability
        const newDate = req.body.tourDate || reservation.tourDate;
        const newNumberOfPeople = req.body.numberOfPeople || reservation.numberOfPeople;
        
        const availableDate = tour.availableDates.find(
          date => date.date.toISOString().split('T')[0] === new Date(newDate).toISOString().split('T')[0]
        );

        if (!availableDate) {
          return res.status(400).json({ message: 'Tour date not available' });
        }

        if (availableDate.availableSpots < newNumberOfPeople) {
          return res.status(400).json({ message: 'Not enough spots available' });
        }

        // Update available spots
        availableDate.availableSpots -= newNumberOfPeople;
        await tour.save();
      }
    }

    // Update reservation
    const updatedReservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('customer').populate('tour');

    res.json({
      message: 'Reservation updated successfully',
      reservation: updatedReservation
    });
  } catch (error) {
    console.error('Update reservation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel reservation
router.patch('/:id/cancel', [
  auth,
  body('cancellationReason').optional().notEmpty().trim()
], async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ message: 'Reservation is already cancelled' });
    }

    // Restore available spots
    const tour = await Tour.findById(reservation.tour);
    if (tour) {
      const availableDate = tour.availableDates.find(
        date => date.date.toISOString().split('T')[0] === reservation.tourDate.toISOString().split('T')[0]
      );
      if (availableDate) {
        availableDate.availableSpots += reservation.numberOfPeople;
        await tour.save();
      }
    }

    // Update reservation
    reservation.status = 'cancelled';
    reservation.cancellationReason = req.body.cancellationReason;
    reservation.cancelledAt = new Date();
    reservation.cancelledBy = req.user._id;
    
    await reservation.save();

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('customer')
      .populate('tour');

    res.json({
      message: 'Reservation cancelled successfully',
      reservation: populatedReservation
    });
  } catch (error) {
    console.error('Cancel reservation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete reservation
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    // Restore available spots if reservation is not cancelled
    if (reservation.status !== 'cancelled') {
      const tour = await Tour.findById(reservation.tour);
      if (tour) {
        const availableDate = tour.availableDates.find(
          date => date.date.toISOString().split('T')[0] === reservation.tourDate.toISOString().split('T')[0]
        );
        if (availableDate) {
          availableDate.availableSpots += reservation.numberOfPeople;
          await tour.save();
        }
      }
    }

    await Reservation.findByIdAndDelete(req.params.id);

    res.json({ message: 'Reservation deleted successfully' });
  } catch (error) {
    console.error('Delete reservation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reservation statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalReservations = await Reservation.countDocuments();
    const confirmedReservations = await Reservation.countDocuments({ status: 'confirmed' });
    const pendingReservations = await Reservation.countDocuments({ status: 'pending' });
    const cancelledReservations = await Reservation.countDocuments({ status: 'cancelled' });
    const completedReservations = await Reservation.countDocuments({ status: 'completed' });

    res.json({
      total: totalReservations,
      confirmed: confirmedReservations,
      pending: pendingReservations,
      cancelled: cancelledReservations,
      completed: completedReservations
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
