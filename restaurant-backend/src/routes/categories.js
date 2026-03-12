const express = require('express');
const { body } = require('express-validator');
const Category = require('../models/Category');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const { upload, setUploadFolder } = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

// Get categories by restaurant (public)
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const categories = await Category.find({ 
      restaurant: req.params.restaurantId,
      isActive: true 
    }).sort({ sortOrder: 1, name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single category
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create category
router.post('/', auth, authorize('superadmin', 'owner', 'manager'), [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  validate
], restaurantAccess, async (req, res) => {
  try {
    const { restaurant, name, description, sortOrder } = req.body;

    const existing = await Category.findOne({ restaurant, name });
    if (existing) {
      return res.status(400).json({ error: 'Category already exists' });
    }

    const category = new Category({ restaurant, name, description, sortOrder });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update category
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    req.body.restaurant = category.restaurant;
    const updates = ['name', 'description', 'sortOrder', 'isActive'];
    updates.forEach(field => {
      if (req.body[field] !== undefined) {
        category[field] = req.body[field];
      }
    });

    await category.save();
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload category image
router.post('/:id/image', auth, authorize('superadmin', 'owner', 'manager'),
  setUploadFolder('categories'),
  upload.single('image'),
  async (req, res) => {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      category.image = `/uploads/categories/${req.file.filename}`;
      await category.save();
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Delete category
router.delete('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
