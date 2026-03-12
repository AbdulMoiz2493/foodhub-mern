const express = require('express');
const { body } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const { upload, setUploadFolder } = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

// Get menu items by restaurant (public)
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const { category, featured, available, search } = req.query;
    const query = { restaurant: req.params.restaurantId };

    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (available !== 'false') query.isAvailable = true;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') }
      ];
    }

    const items = await MenuItem.find(query)
      .populate('category', 'name')
      .sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get menu items by category
router.get('/category/:categoryId', async (req, res) => {
  try {
    const items = await MenuItem.find({ 
      category: req.params.categoryId,
      isAvailable: true 
    }).sort({ sortOrder: 1, name: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single menu item
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id)
      .populate('category', 'name')
      .populate('restaurant', 'name slug');
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create menu item
router.post('/', auth, authorize('superadmin', 'owner', 'manager'), [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('category').notEmpty().withMessage('Category ID required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('price').isNumeric().withMessage('Valid price required'),
  validate
], restaurantAccess, async (req, res) => {
  try {
    const item = new MenuItem(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update menu item
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    const updates = ['name', 'description', 'price', 'discountPrice', 'category',
      'preparationTime', 'calories', 'ingredients', 'allergens', 'tags',
      'variants', 'addons', 'isAvailable', 'isFeatured', 'sortOrder'];
    
    updates.forEach(field => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload menu item image
router.post('/:id/image', auth, authorize('superadmin', 'owner', 'manager'),
  setUploadFolder('menu-items'),
  upload.single('image'),
  async (req, res) => {
    try {
      const item = await MenuItem.findById(req.params.id);
      if (!item) {
        return res.status(404).json({ error: 'Menu item not found' });
      }

      item.image = `/uploads/menu-items/${req.file.filename}`;
      await item.save();
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Bulk update availability
router.patch('/bulk/availability', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { itemIds, isAvailable } = req.body;
    await MenuItem.updateMany(
      { _id: { $in: itemIds } },
      { isAvailable }
    );
    res.json({ message: 'Items updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete menu item
router.delete('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
