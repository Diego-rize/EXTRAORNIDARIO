const express = require('express');
const { body, validationResult } = require('express-validator');
const Tour = require('../models/Tour');
const { auth, adminAuth } = require('../middlewares/auth');

const router = express.Router();

// Get all tours
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', category = '', difficulty = '' } = req.query;
    
    const query = { isActive: true };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      query.category = category;
    }
    
    if (difficulty) {
      query.difficulty = difficulty;
    }

    const tours = await Tour.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Tour.countDocuments(query);

    res.json({
      tours,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get tours error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tour by ID
router.get('/:id', async (req, res) => {
  try {
    const tour = await Tour.findById(req.params.id);
    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' });
    }
    res.json(tour);
  } catch (error) {
    console.error('Get tour error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new tour
router.post('/', [
  auth,
  adminAuth,
  body('name').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('duration').isNumeric().withMessage('Duration must be a number'),
  body('price').isNumeric().withMessage('Price must be a number'),
  body('maxCapacity').isNumeric().withMessage('Max capacity must be a number'),
  body('location.city').notEmpty().trim(),
  body('location.country').notEmpty().trim(),
  body('category').isIn(['Adventure', 'Cultural', 'Relaxation', 'Educational', 'Food', 'Nature']),
  body('difficulty').isIn(['Easy', 'Moderate', 'Difficult', 'Expert'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const tour = new Tour(req.body);
    await tour.save();

    res.status(201).json({
      message: 'Tour created successfully',
      tour
    });
  } catch (error) {
    console.error('Create tour error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update tour
router.put('/:id', [
  auth,
  adminAuth,
  body('name').optional().notEmpty().trim(),
  body('description').optional().notEmpty().trim(),
  body('duration').optional().isNumeric().withMessage('Duration must be a number'),
  body('price').optional().isNumeric().withMessage('Price must be a number'),
  body('maxCapacity').optional().isNumeric().withMessage('Max capacity must be a number'),
  body('location.city').optional().notEmpty().trim(),
  body('location.country').optional().notEmpty().trim(),
  body('category').optional().isIn(['Adventure', 'Cultural', 'Relaxation', 'Educational', 'Food', 'Nature']),
  body('difficulty').optional().isIn(['Easy', 'Moderate', 'Difficult', 'Expert'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const tour = await Tour.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' });
    }

    res.json({
      message: 'Tour updated successfully',
      tour
    });
  } catch (error) {
    console.error('Update tour error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete tour
router.delete('/:id', [auth, adminAuth], async (req, res) => {
  try {
    const tour = await Tour.findByIdAndDelete(req.params.id);
    
    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' });
    }

    res.json({ message: 'Tour deleted successfully' });
  } catch (error) {
    console.error('Delete tour error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add available date to tour
router.post('/:id/available-dates', [
  auth,
  adminAuth,
  body('date').isISO8601(),
  body('availableSpots').isNumeric().withMessage('Available spots must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const tour = await Tour.findById(req.params.id);
    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' });
    }

    tour.availableDates.push(req.body);
    await tour.save();

    res.json({
      message: 'Available date added successfully',
      tour
    });
  } catch (error) {
    console.error('Add available date error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tour categories
router.get('/categories/list', async (req, res) => {
  try {
    const categories = ['Adventure', 'Cultural', 'Relaxation', 'Educational', 'Food', 'Nature'];
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tour difficulties
router.get('/difficulties/list', async (req, res) => {
  try {
    const difficulties = ['Easy', 'Moderate', 'Difficult', 'Expert'];
    res.json(difficulties);
  } catch (error) {
    console.error('Get difficulties error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
