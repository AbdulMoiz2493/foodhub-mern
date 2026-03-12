const express = require('express');
const { body } = require('express-validator');
const Feedback = require('../models/Feedback');
const { auth, authorize, restaurantAccess } = require('../middleware/auth');
const { upload, setUploadFolder } = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

// Get feedback by restaurant
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { status, rating, page = 1, limit = 20 } = req.query;
    const query = { restaurant: req.params.restaurantId };

    if (status) query.status = status;
    if (rating) query['ratings.overall'] = parseInt(rating);

    const feedback = await Feedback.find(query)
      .populate('order', 'orderNumber')
      .populate('customer', 'name email')
      .populate('response.respondedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments(query);

    // Get rating summary
    const summary = await Feedback.aggregate([
      { $match: { restaurant: require('mongoose').Types.ObjectId(req.params.restaurantId) } },
      { $group: {
        _id: null,
        avgOverall: { $avg: '$ratings.overall' },
        avgFood: { $avg: '$ratings.food' },
        avgService: { $avg: '$ratings.service' },
        avgAmbiance: { $avg: '$ratings.ambiance' },
        avgValue: { $avg: '$ratings.value' },
        total: { $sum: 1 }
      }}
    ]);

    res.json({
      feedback,
      summary: summary[0] || {},
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get public reviews for restaurant
router.get('/restaurant/:restaurantId/public', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const feedback = await Feedback.find({
      restaurant: req.params.restaurantId,
      isPublic: true,
      status: { $in: ['reviewed', 'resolved'] }
    })
      .select('ratings comment response.message createdAt customerInfo.name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments({
      restaurant: req.params.restaurantId,
      isPublic: true
    });

    res.json({
      reviews: feedback,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit feedback (public)
router.post('/', [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('ratings.overall').isInt({ min: 1, max: 5 }).withMessage('Overall rating required (1-5)'),
  validate
], async (req, res) => {
  try {
    const feedback = new Feedback(req.body);
    await feedback.save();
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload feedback images
router.post('/:id/images', 
  setUploadFolder('feedback'),
  upload.array('images', 5),
  async (req, res) => {
    try {
      const feedback = await Feedback.findById(req.params.id);
      if (!feedback) {
        return res.status(404).json({ error: 'Feedback not found' });
      }

      const images = req.files.map(f => `/uploads/feedback/${f.filename}`);
      feedback.images.push(...images);
      await feedback.save();
      res.json(feedback);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Respond to feedback
router.post('/:id/respond', auth, authorize('superadmin', 'owner', 'manager'), [
  body('message').trim().notEmpty().withMessage('Response message required'),
  validate
], async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    feedback.response = {
      message: req.body.message,
      respondedBy: req.user._id,
      respondedAt: new Date()
    };
    feedback.status = 'reviewed';
    await feedback.save();

    const updated = await Feedback.findById(feedback._id)
      .populate('response.respondedBy', 'name');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Guest recovery action
router.post('/:id/recover', auth, authorize('superadmin', 'owner', 'manager'), [
  body('action').trim().notEmpty().withMessage('Recovery action required'),
  validate
], async (req, res) => {
  try {
    const { action, compensation } = req.body;
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    feedback.recovery = {
      action,
      compensation,
      performedBy: req.user._id,
      performedAt: new Date()
    };
    feedback.status = 'resolved';
    await feedback.save();

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update feedback status
router.patch('/:id/status', auth, authorize('superadmin', 'owner', 'manager'), async (req, res) => {
  try {
    const { status } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete feedback
router.delete('/:id', auth, authorize('superadmin', 'owner'), async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
