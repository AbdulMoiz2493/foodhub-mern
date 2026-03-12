const express = require('express');
const Order = require('../models/Order');
const Feedback = require('../models/Feedback');
const MenuItem = require('../models/MenuItem');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Dashboard summary
router.get('/dashboard/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayStats, pendingOrders, recentOrders, topItems] = await Promise.all([
      // Today's stats
      Order.aggregate([
        { $match: { restaurant: restaurantId, createdAt: { $gte: today }, status: { $ne: 'cancelled' } } },
        { $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' }
        }}
      ]),
      // Pending orders count
      Order.countDocuments({ restaurant: req.params.restaurantId, status: { $in: ['pending', 'confirmed', 'preparing'] } }),
      // Recent orders
      Order.find({ restaurant: req.params.restaurantId })
        .select('orderNumber status total orderType createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      // Top selling items today
      Order.aggregate([
        { $match: { restaurant: restaurantId, createdAt: { $gte: today }, status: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.menuItem', name: { $first: '$items.name' }, totalQty: { $sum: '$items.quantity' } } },
        { $sort: { totalQty: -1 } },
        { $limit: 5 }
      ])
    ]);

    res.json({
      today: todayStats[0] || { totalOrders: 0, totalRevenue: 0, avgOrderValue: 0 },
      pendingOrders,
      recentOrders,
      topItems
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sales report
router.get('/sales/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);

    const matchStage = {
      restaurant: restaurantId,
      status: { $nin: ['cancelled', 'pending'] }
    };

    if (startDate && endDate) {
      matchStage.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    let dateFormat;
    if (groupBy === 'hour') dateFormat = { $hour: '$createdAt' };
    else if (groupBy === 'month') dateFormat = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
    else dateFormat = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };

    const sales = await Order.aggregate([
      { $match: matchStage },
      { $group: {
        _id: dateFormat,
        orders: { $sum: 1 },
        revenue: { $sum: '$total' },
        avgOrder: { $avg: '$total' }
      }},
      { $sort: { _id: 1 } }
    ]);

    const summary = await Order.aggregate([
      { $match: matchStage },
      { $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$total' },
        avgOrderValue: { $avg: '$total' },
        totalTax: { $sum: '$tax' },
        totalDiscount: { $sum: '$discount' }
      }}
    ]);

    res.json({ sales, summary: summary[0] || {} });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Order type breakdown
router.get('/order-types/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);

    const matchStage = { restaurant: restaurantId, status: { $nin: ['cancelled'] } };
    if (startDate && endDate) {
      matchStage.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const breakdown = await Order.aggregate([
      { $match: matchStage },
      { $group: {
        _id: '$orderType',
        count: { $sum: 1 },
        revenue: { $sum: '$total' }
      }},
      { $sort: { count: -1 } }
    ]);

    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Top selling items
router.get('/top-items/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { startDate, endDate, limit = 10 } = req.query;
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);

    const matchStage = { restaurant: restaurantId, status: { $nin: ['cancelled'] } };
    if (startDate && endDate) {
      matchStage.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const topItems = await Order.aggregate([
      { $match: matchStage },
      { $unwind: '$items' },
      { $group: {
        _id: '$items.menuItem',
        name: { $first: '$items.name' },
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.itemTotal' }
      }},
      { $sort: { totalQuantity: -1 } },
      { $limit: parseInt(limit) }
    ]);

    res.json(topItems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Payment methods breakdown
router.get('/payments/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);

    const matchStage = { restaurant: restaurantId, paymentStatus: 'paid' };
    if (startDate && endDate) {
      matchStage.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const breakdown = await Order.aggregate([
      { $match: matchStage },
      { $group: {
        _id: '$paymentMethod',
        count: { $sum: 1 },
        total: { $sum: '$total' }
      }},
      { $sort: { total: -1 } }
    ]);

    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Customer insights
router.get('/customers/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);

    const matchStage = { restaurant: restaurantId, customer: { $ne: null } };
    if (startDate && endDate) {
      matchStage.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const [topCustomers, newVsReturning] = await Promise.all([
      Order.aggregate([
        { $match: matchStage },
        { $group: {
          _id: '$customer',
          orders: { $sum: 1 },
          totalSpent: { $sum: '$total' }
        }},
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'customer' } },
        { $unwind: '$customer' },
        { $project: { name: '$customer.name', email: '$customer.email', orders: 1, totalSpent: 1 } }
      ]),
      Order.aggregate([
        { $match: matchStage },
        { $group: { _id: '$customer', orderCount: { $sum: 1 } } },
        { $group: {
          _id: null,
          newCustomers: { $sum: { $cond: [{ $eq: ['$orderCount', 1] }, 1, 0] } },
          returningCustomers: { $sum: { $cond: [{ $gt: ['$orderCount', 1] }, 1, 0] } }
        }}
      ])
    ]);

    res.json({ topCustomers, newVsReturning: newVsReturning[0] || { newCustomers: 0, returningCustomers: 0 } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Feedback summary
router.get('/feedback/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const restaurantId = require('mongoose').Types.ObjectId(req.params.restaurantId);

    const summary = await Feedback.aggregate([
      { $match: { restaurant: restaurantId } },
      { $group: {
        _id: null,
        totalFeedback: { $sum: 1 },
        avgOverall: { $avg: '$ratings.overall' },
        avgFood: { $avg: '$ratings.food' },
        avgService: { $avg: '$ratings.service' },
        avgAmbiance: { $avg: '$ratings.ambiance' },
        avgValue: { $avg: '$ratings.value' }
      }}
    ]);

    const ratingDistribution = await Feedback.aggregate([
      { $match: { restaurant: restaurantId } },
      { $group: { _id: '$ratings.overall', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({ summary: summary[0] || {}, ratingDistribution });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
