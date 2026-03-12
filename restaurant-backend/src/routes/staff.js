const express = require('express');
const { body } = require('express-validator');
const User = require('../models/User');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Get staff by restaurant
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { role, isActive } = req.query;
    const query = { 
      restaurant: req.params.restaurantId,
      role: { $in: ['manager', 'staff'] }
    };

    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const staff = await User.find(query)
      .select('-password')
      .sort({ name: 1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single staff member
router.get('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const staff = await User.findById(req.params.id).select('-password');
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add staff member
router.post('/', auth, authorize('superadmin', 'owner', 'manager'), [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['manager', 'staff']).withMessage('Invalid role'),
  validate
], restaurantAccess, async (req, res) => {
  try {
    const { restaurant, name, email, password, phone, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const staff = new User({
      name,
      email,
      password,
      phone,
      role,
      restaurant
    });

    await staff.save();
    
    const staffResponse = staff.toObject();
    delete staffResponse.password;
    
    res.status(201).json(staffResponse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update staff member
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    const updates = ['name', 'phone', 'role', 'isActive'];
    updates.forEach(field => {
      if (req.body[field] !== undefined) {
        staff[field] = req.body[field];
      }
    });

    await staff.save();
    
    const staffResponse = staff.toObject();
    delete staffResponse.password;
    
    res.json(staffResponse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset staff password
router.patch('/:id/password', auth, authorize('superadmin', 'owner', 'manager'), [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate
], async (req, res) => {
  try {
    const staff = await User.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    staff.password = req.body.password;
    await staff.save();
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete staff member
router.delete('/:id', auth, authorize('superadmin', 'owner'), async (req, res) => {
  try {
    const staff = await User.findByIdAndDelete(req.params.id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }
    res.json({ message: 'Staff member deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
