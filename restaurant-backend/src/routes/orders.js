const express = require('express');
const { body } = require('express-validator');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Table = require('../models/Table');
const Restaurant = require('../models/Restaurant');
const Promotion = require('../models/Promotion');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Generate order number
const generateOrderNumber = async (restaurantId) => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const count = await Order.countDocuments({
    restaurant: restaurantId,
    createdAt: { $gte: new Date(today.setHours(0, 0, 0, 0)) }
  });
  return `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
};

// Get orders by restaurant
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { status, orderType, date, page = 1, limit = 20 } = req.query;
    const query = { restaurant: req.params.restaurantId };

    if (status) query.status = status;
    if (orderType) query.orderType = orderType;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.createdAt = { $gte: startDate, $lt: endDate };
    }

    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber')
      .populate('rider', 'name phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get customer orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    const { restaurant, page = 1, limit = 10 } = req.query;
    const query = { customer: req.user._id };
    if (restaurant) query.restaurant = restaurant;

    const orders = await Order.find(query)
      .populate('restaurant', 'name slug logo')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name slug contact')
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber')
      .populate('items.menuItem', 'name image')
      .populate('rider', 'name phone');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create order (checkout)
router.post('/', [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('orderType').isIn(['walk-in', 'pickup', 'delivery', 'dine-in', 'drive-thru', 'kiosk']),
  validate
], async (req, res) => {
  try {
    const { 
      restaurant, orderType, table, customerInfo, deliveryAddress,
      paymentMethod, notes, sessionId, customerId 
    } = req.body;

    // Get cart
    const cartQuery = { restaurant };
    if (customerId) cartQuery.customer = customerId;
    else if (sessionId) cartQuery.sessionId = sessionId;

    const cart = await Cart.findOne(cartQuery).populate('items.menuItem');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Get restaurant settings
    const rest = await Restaurant.findById(restaurant);

    // Build order items
    const orderItems = cart.items.map(item => ({
      menuItem: item.menuItem._id,
      name: item.menuItem.name,
      quantity: item.quantity,
      price: item.menuItem.price,
      variant: item.variant,
      addons: item.addons,
      specialInstructions: item.specialInstructions,
      itemTotal: item.itemTotal
    }));

    const orderNumber = await generateOrderNumber(restaurant);

    const order = new Order({
      restaurant,
      orderNumber,
      customer: customerId || null,
      customerInfo,
      orderType,
      table: orderType === 'dine-in' ? table : null,
      items: orderItems,
      subtotal: cart.subtotal,
      tax: cart.tax,
      serviceCharge: cart.subtotal * (rest?.settings?.serviceCharge || 0) / 100,
      deliveryFee: orderType === 'delivery' ? (rest?.settings?.deliveryFee || 0) : 0,
      discount: cart.discount,
      total: cart.total,
      promoCode: cart.promoCode,
      paymentMethod,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress : null,
      notes
    });

    await order.save();

    // Update promo usage
    if (cart.promoCode) {
      await Promotion.findOneAndUpdate(
        { restaurant, code: cart.promoCode },
        { $inc: { usageCount: 1 } }
      );
    }

    // Update table status if dine-in
    if (orderType === 'dine-in' && table) {
      await Table.findByIdAndUpdate(table, { status: 'occupied', currentOrder: order._id });
    }

    // Clear cart
    await Cart.findByIdAndDelete(cart._id);

    const populatedOrder = await Order.findById(order._id)
      .populate('restaurant', 'name slug')
      .populate('table', 'tableNumber');

    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.patch('/:id/status', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { status, cancelReason } = req.body;
    const update = { status, processedBy: req.user._id };

    if (status === 'cancelled' && cancelReason) {
      update.cancelReason = cancelReason;
    }
    if (status === 'delivered') {
      update.actualDeliveryTime = new Date();
    }

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Free up table if order completed/cancelled
    if (['completed', 'cancelled'].includes(status) && order.table) {
      await Table.findByIdAndUpdate(order.table, { status: 'cleaning', currentOrder: null });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update item status in order
router.patch('/:id/item/:itemId/status', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const item = order.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    item.status = status;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update payment status
router.patch('/:id/payment', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { paymentStatus, paymentMethod } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus, paymentMethod },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign rider
router.patch('/:id/rider', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { rider, estimatedDeliveryTime } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { rider, estimatedDeliveryTime, status: 'out-for-delivery' },
      { new: true }
    ).populate('rider', 'name phone');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
