const express = require('express');
const { body } = require('express-validator');
const slugify = require('slugify');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const { upload, setUploadFolder } = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

// Get all restaurants (public)
router.get('/', async (req, res) => {
  try {
    const { city, isActive = true } = req.query;
    const query = { isActive };
    if (city) query['address.city'] = new RegExp(city, 'i');

    const restaurants = await Restaurant.find(query)
      .select('name slug logo description address contact settings.currency')
      .sort({ name: 1 });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get restaurant by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ slug: req.params.slug, isActive: true })
      .populate('owner', 'name email');
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get restaurant by ID
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .populate('owner', 'name email');
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create restaurant (superadmin or owner)
router.post('/', auth, authorize('superadmin', 'owner'), [
  body('name').trim().notEmpty().withMessage('Name is required'),
  validate
], async (req, res) => {
  try {
    const { name, description, address, contact, settings, operatingHours } = req.body;
    
    let slug = slugify(name, { lower: true, strict: true });
    const existingSlug = await Restaurant.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    const restaurant = new Restaurant({
      name,
      slug,
      description,
      address,
      contact,
      settings,
      operatingHours,
      owner: req.user._id
    });

    await restaurant.save();

    // Update user's restaurant reference
    await User.findByIdAndUpdate(req.user._id, { restaurant: restaurant._id });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update restaurant
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }

    // Check ownership
    if (req.user.role !== 'superadmin' && restaurant.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updates = ['name', 'description', 'address', 'contact', 'settings', 'operatingHours', 'isActive'];
    updates.forEach(field => {
      if (req.body[field] !== undefined) {
        restaurant[field] = req.body[field];
      }
    });

    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload restaurant images
router.post('/:id/images', auth, authorize('superadmin', 'owner', 'manager'),
  setUploadFolder('restaurants'),
  upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'coverImage', maxCount: 1 }]),
  async (req, res) => {
    try {
      const restaurant = await Restaurant.findById(req.params.id);
      if (!restaurant) {
        return res.status(404).json({ error: 'Restaurant not found' });
      }

      if (req.files.logo) {
        restaurant.logo = `/uploads/restaurants/${req.files.logo[0].filename}`;
      }
      if (req.files.coverImage) {
        restaurant.coverImage = `/uploads/restaurants/${req.files.coverImage[0].filename}`;
      }

      await restaurant.save();
      res.json(restaurant);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Delete restaurant (superadmin only)
router.delete('/:id', auth, authorize('superadmin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found' });
    }
    res.json({ message: 'Restaurant deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
