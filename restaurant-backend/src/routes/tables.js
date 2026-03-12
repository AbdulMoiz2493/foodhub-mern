const express = require('express');
const { body } = require('express-validator');
const Table = require('../models/Table');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Get tables by restaurant
router.get('/restaurant/:restaurantId', auth, async (req, res) => {
  try {
    const { status } = req.query;
    const query = { restaurant: req.params.restaurantId, isActive: true };
    if (status) query.status = status;

    const tables = await Table.find(query)
      .populate('currentOrder', 'orderNumber status total')
      .sort({ tableNumber: 1 });
    res.json(tables);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single table
router.get('/:id', auth, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
      .populate('currentOrder');
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create table
router.post('/', auth, authorize('superadmin', 'owner', 'manager'), [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('tableNumber').trim().notEmpty().withMessage('Table number required'),
  body('capacity').isInt({ min: 1 }).withMessage('Valid capacity required'),
  validate
], restaurantAccess, async (req, res) => {
  try {
    const { restaurant, tableNumber, capacity, location } = req.body;

    const existing = await Table.findOne({ restaurant, tableNumber });
    if (existing) {
      return res.status(400).json({ error: 'Table number already exists' });
    }

    const table = new Table({ restaurant, tableNumber, capacity, location });
    await table.save();
    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update table
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    const updates = ['tableNumber', 'capacity', 'location', 'status', 'currentOrder', 'isActive'];
    updates.forEach(field => {
      if (req.body[field] !== undefined) {
        table[field] = req.body[field];
      }
    });

    await table.save();
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update table status
router.patch('/:id/status', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { status } = req.body;
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete table
router.delete('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }
    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
