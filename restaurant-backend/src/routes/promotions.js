const express = require('express');
const { body } = require('express-validator');
const Promotion = require('../models/Promotion');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Get promotions by restaurant
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { active, type } = req.query;
    const query = { restaurant: req.params.restaurantId };

    if (active === 'true') {
      query.isActive = true;
      query.startDate = { $lte: new Date() };
      query.endDate = { $gte: new Date() };
    }
    if (type) query.type = type;

    const promotions = await Promotion.find(query)
      .populate('applicableItems', 'name')
      .populate('applicableCategories', 'name')
      .sort({ createdAt: -1 });
    res.json(promotions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Validate promo code (public)
router.get('/validate/:code', async (req, res) => {
  try {
    const { restaurant } = req.query;
    if (!restaurant) {
      return res.status(400).json({ error: 'Restaurant ID required' });
    }

    const promo = await Promotion.findOne({
      restaurant,
      code: req.params.code.toUpperCase(),
      isActive: true,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() }
    });

    if (!promo) {
      return res.status(404).json({ valid: false, error: 'Invalid or expired promo code' });
    }

    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
      return res.status(400).json({ valid: false, error: 'Promo code usage limit reached' });
    }

    res.json({
      valid: true,
      promotion: {
        name: promo.name,
        type: promo.type,
        value: promo.value,
        minOrderAmount: promo.minOrderAmount,
        maxDiscount: promo.maxDiscount,
        terms: promo.terms
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single promotion
router.get('/:id', auth, async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id)
      .populate('applicableItems', 'name price')
      .populate('applicableCategories', 'name');
    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }
    res.json(promotion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create promotion
router.post('/', auth, authorize('superadmin', 'owner', 'manager'), [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('code').trim().notEmpty().withMessage('Promo code is required'),
  body('type').isIn(['percentage', 'fixed', 'bogo', 'free-item', 'free-delivery']),
  body('value').isNumeric().withMessage('Value is required'),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('endDate').isISO8601().withMessage('Valid end date required'),
  validate
], restaurantAccess, async (req, res) => {
  try {
    const promoData = { ...req.body, code: req.body.code.toUpperCase() };

    const existing = await Promotion.findOne({ 
      restaurant: promoData.restaurant, 
      code: promoData.code 
    });
    if (existing) {
      return res.status(400).json({ error: 'Promo code already exists' });
    }

    const promotion = new Promotion(promoData);
    await promotion.save();
    res.status(201).json(promotion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update promotion
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }

    const updates = ['name', 'description', 'type', 'value', 'minOrderAmount', 'maxDiscount',
      'applicableItems', 'applicableCategories', 'usageLimit', 'perUserLimit',
      'startDate', 'endDate', 'isActive', 'terms'];
    
    updates.forEach(field => {
      if (req.body[field] !== undefined) {
        promotion[field] = req.body[field];
      }
    });

    await promotion.save();
    res.json(promotion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle promotion status
router.patch('/:id/toggle', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }

    promotion.isActive = !promotion.isActive;
    await promotion.save();
    res.json(promotion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete promotion
router.delete('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const promotion = await Promotion.findByIdAndDelete(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }
    res.json({ message: 'Promotion deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
