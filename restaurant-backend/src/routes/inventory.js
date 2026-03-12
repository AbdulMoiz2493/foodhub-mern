const express = require('express');
const { body } = require('express-validator');
const Inventory = require('../models/Inventory');
const InventoryLog = require('../models/InventoryLog');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Get inventory by restaurant
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { category, lowStock, search } = req.query;
    const query = { restaurant: req.params.restaurantId, isActive: true };

    if (category) query.category = category;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$currentStock', '$minStock'] };
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { sku: new RegExp(search, 'i') }
      ];
    }

    const inventory = await Inventory.find(query).sort({ name: 1 });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get low stock alerts
router.get('/restaurant/:restaurantId/alerts', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const alerts = await Inventory.find({
      restaurant: req.params.restaurantId,
      isActive: true,
      $expr: { $lte: ['$currentStock', '$minStock'] }
    }).sort({ currentStock: 1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single inventory item
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create inventory item
router.post('/', auth, authorize('superadmin', 'owner', 'manager'), [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('unit').trim().notEmpty().withMessage('Unit is required'),
  validate
], restaurantAccess, async (req, res) => {
  try {
    const item = new Inventory(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Item with this name already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update inventory item
router.put('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    const updates = ['name', 'sku', 'category', 'unit', 'minStock', 'maxStock', 'costPerUnit', 'supplier', 'expiryDate', 'isActive'];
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

// Adjust stock
router.post('/:id/adjust', auth, authorize('superadmin', 'owner', 'manager', 'staff'), [
  body('type').isIn(['restock', 'usage', 'adjustment', 'waste', 'return']),
  body('quantity').isNumeric().withMessage('Valid quantity required'),
  validate
], async (req, res) => {
  try {
    const { type, quantity, reason } = req.body;
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    const previousStock = item.currentStock;
    let newStock;

    if (['restock', 'return'].includes(type)) {
      newStock = previousStock + Math.abs(quantity);
    } else if (['usage', 'waste'].includes(type)) {
      newStock = previousStock - Math.abs(quantity);
    } else {
      newStock = quantity; // adjustment sets exact value
    }

    if (newStock < 0) {
      return res.status(400).json({ error: 'Stock cannot be negative' });
    }

    item.currentStock = newStock;
    if (type === 'restock') {
      item.lastRestocked = new Date();
    }
    await item.save();

    // Log the adjustment
    await InventoryLog.create({
      restaurant: item.restaurant,
      inventory: item._id,
      type,
      quantity: Math.abs(quantity),
      previousStock,
      newStock,
      reason,
      performedBy: req.user._id
    });

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get inventory logs
router.get('/:id/logs', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const logs = await InventoryLog.find({ inventory: req.params.id })
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await InventoryLog.countDocuments({ inventory: req.params.id });

    res.json({
      logs,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete inventory item
router.delete('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
