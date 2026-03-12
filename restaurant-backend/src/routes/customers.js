const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get customers by restaurant (based on orders)
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    // Get unique customers who ordered from this restaurant
    const customerIds = await Order.distinct('customer', { 
      restaurant: req.params.restaurantId,
      customer: { $ne: null }
    });

    const query = { _id: { $in: customerIds }, role: 'customer' };
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const customers = await User.find(query)
      .select('-password')
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    // Get order stats for each customer
    const customersWithStats = await Promise.all(customers.map(async (customer) => {
      const stats = await Order.aggregate([
        { $match: { restaurant: require('mongoose').Types.ObjectId(req.params.restaurantId), customer: customer._id } },
        { $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$total' },
          lastOrder: { $max: '$createdAt' }
        }}
      ]);

      return {
        ...customer.toObject(),
        stats: stats[0] || { totalOrders: 0, totalSpent: 0, lastOrder: null }
      };
    }));

    res.json({
      customers: customersWithStats,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single customer with order history
router.get('/:id', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { restaurantId } = req.query;
    
    const customer = await User.findById(req.params.id).select('-password');
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    const orderQuery = { customer: req.params.id };
    if (restaurantId) orderQuery.restaurant = restaurantId;

    const orders = await Order.find(orderQuery)
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    const stats = await Order.aggregate([
      { $match: orderQuery },
      { $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: '$total' },
        avgOrderValue: { $avg: '$total' }
      }}
    ]);

    res.json({
      customer,
      orders,
      stats: stats[0] || { totalOrders: 0, totalSpent: 0, avgOrderValue: 0 }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update customer notes (for CRM purposes)
router.patch('/:id/notes', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { notes } = req.body;
    const customer = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { 'metadata.notes': notes } },
      { new: true }
    ).select('-password');

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
