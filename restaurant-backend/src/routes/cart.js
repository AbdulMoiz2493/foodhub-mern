const express = require('express');
const { body } = require('express-validator');
const Cart = require('../models/Cart');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const Promotion = require('../models/Promotion');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Helper to calculate cart totals
const calculateCartTotals = async (cart, restaurantId) => {
  const restaurant = await Restaurant.findById(restaurantId);
  
  cart.subtotal = cart.items.reduce((sum, item) => sum + item.itemTotal, 0);
  cart.tax = cart.subtotal * (restaurant?.settings?.taxRate || 0) / 100;
  cart.total = cart.subtotal + cart.tax + cart.deliveryFee - cart.discount;
  
  return cart;
};

// Get cart
router.get('/:restaurantId', async (req, res) => {
  try {
    const { sessionId } = req.query;
    const query = { restaurant: req.params.restaurantId };

    if (req.headers.authorization) {
      const { auth: authMiddleware } = require('../middleware/auth');
      // If authenticated, find by customer
      const token = req.headers.authorization.replace('Bearer ', '');
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
      query.customer = decoded.userId;
    } else if (sessionId) {
      query.sessionId = sessionId;
    } else {
      return res.status(400).json({ error: 'Session ID or authentication required' });
    }

    let cart = await Cart.findOne(query).populate('items.menuItem', 'name image price');
    if (!cart) {
      cart = { items: [], subtotal: 0, tax: 0, deliveryFee: 0, discount: 0, total: 0 };
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add item to cart
router.post('/add', [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('menuItem').notEmpty().withMessage('Menu item ID required'),
  body('quantity').isInt({ min: 1 }).withMessage('Valid quantity required'),
  validate
], async (req, res) => {
  try {
    const { restaurant, menuItem, quantity, variant, addons, specialInstructions, sessionId, customerId } = req.body;

    const item = await MenuItem.findById(menuItem);
    if (!item || !item.isAvailable) {
      return res.status(404).json({ error: 'Menu item not found or unavailable' });
    }

    // Calculate item total
    let itemPrice = variant?.price || item.price;
    const addonsTotal = addons?.reduce((sum, a) => sum + (a.price || 0), 0) || 0;
    const itemTotal = (itemPrice + addonsTotal) * quantity;

    const query = { restaurant };
    if (customerId) {
      query.customer = customerId;
    } else if (sessionId) {
      query.sessionId = sessionId;
    } else {
      return res.status(400).json({ error: 'Session ID or customer ID required' });
    }

    let cart = await Cart.findOne(query);
    if (!cart) {
      cart = new Cart({ ...query, items: [] });
    }

    // Check if same item with same variant/addons exists
    const existingIndex = cart.items.findIndex(i => 
      i.menuItem.toString() === menuItem &&
      JSON.stringify(i.variant) === JSON.stringify(variant) &&
      JSON.stringify(i.addons) === JSON.stringify(addons)
    );

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += quantity;
      cart.items[existingIndex].itemTotal += itemTotal;
    } else {
      cart.items.push({
        menuItem,
        quantity,
        variant,
        addons,
        specialInstructions,
        itemTotal
      });
    }

    await calculateCartTotals(cart, restaurant);
    await cart.save();

    cart = await Cart.findById(cart._id).populate('items.menuItem', 'name image price');
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update cart item quantity
router.put('/item/:itemId', async (req, res) => {
  try {
    const { quantity, restaurant, sessionId, customerId } = req.body;

    const query = { restaurant };
    if (customerId) query.customer = customerId;
    else if (sessionId) query.sessionId = sessionId;

    const cart = await Cart.findOne(query);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(i => i._id.toString() === req.params.itemId);
    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      const item = cart.items[itemIndex];
      const unitPrice = item.itemTotal / item.quantity;
      item.quantity = quantity;
      item.itemTotal = unitPrice * quantity;
    }

    await calculateCartTotals(cart, restaurant);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate('items.menuItem', 'name image price');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove item from cart
router.delete('/item/:itemId', async (req, res) => {
  try {
    const { restaurant, sessionId, customerId } = req.query;

    const query = { restaurant };
    if (customerId) query.customer = customerId;
    else if (sessionId) query.sessionId = sessionId;

    const cart = await Cart.findOne(query);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    await calculateCartTotals(cart, restaurant);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate('items.menuItem', 'name image price');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Apply promo code
router.post('/promo', async (req, res) => {
  try {
    const { restaurant, promoCode, sessionId, customerId } = req.body;

    const query = { restaurant };
    if (customerId) query.customer = customerId;
    else if (sessionId) query.sessionId = sessionId;

    const cart = await Cart.findOne(query);
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const promo = await Promotion.findOne({
      restaurant,
      code: promoCode.toUpperCase(),
      isActive: true,
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() }
    });

    if (!promo) {
      return res.status(400).json({ error: 'Invalid or expired promo code' });
    }

    if (promo.usageLimit && promo.usageCount >= promo.usageLimit) {
      return res.status(400).json({ error: 'Promo code usage limit reached' });
    }

    if (cart.subtotal < promo.minOrderAmount) {
      return res.status(400).json({ error: `Minimum order amount is ${promo.minOrderAmount}` });
    }

    let discount = 0;
    if (promo.type === 'percentage') {
      discount = cart.subtotal * promo.value / 100;
      if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
    } else if (promo.type === 'fixed') {
      discount = promo.value;
    } else if (promo.type === 'free-delivery') {
      cart.deliveryFee = 0;
    }

    cart.discount = discount;
    cart.promoCode = promoCode.toUpperCase();
    await calculateCartTotals(cart, restaurant);
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate('items.menuItem', 'name image price');
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear cart
router.delete('/:restaurantId', async (req, res) => {
  try {
    const { sessionId, customerId } = req.query;

    const query = { restaurant: req.params.restaurantId };
    if (customerId) query.customer = customerId;
    else if (sessionId) query.sessionId = sessionId;

    await Cart.findOneAndDelete(query);
    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
