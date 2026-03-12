const express = require('express');
const { body } = require('express-validator');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { auth, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Get reservations by restaurant
router.get('/restaurant/:restaurantId', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { date, status, page = 1, limit = 20 } = req.query;
    const query = { restaurant: req.params.restaurantId };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    if (status) query.status = status;

    const reservations = await Reservation.find(query)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber capacity')
      .sort({ date: 1, time: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Reservation.countDocuments(query);

    res.json({
      reservations,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available time slots
router.get('/restaurant/:restaurantId/availability', async (req, res) => {
  try {
    const { date, partySize } = req.query;
    if (!date || !partySize) {
      return res.status(400).json({ error: 'Date and party size required' });
    }

    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    // Get tables that can accommodate the party
    const tables = await Table.find({
      restaurant: req.params.restaurantId,
      capacity: { $gte: parseInt(partySize) },
      isActive: true
    });

    // Get existing reservations for the date
    const reservations = await Reservation.find({
      restaurant: req.params.restaurantId,
      date: { $gte: startDate, $lt: endDate },
      status: { $nin: ['cancelled', 'no-show'] }
    });

    // Generate time slots (simplified - you'd want to use restaurant hours)
    const slots = [];
    const bookedSlots = reservations.map(r => `${r.time}-${r.table?.toString()}`);

    for (let hour = 11; hour <= 21; hour++) {
      for (let min of ['00', '30']) {
        const time = `${hour.toString().padStart(2, '0')}:${min}`;
        const availableTables = tables.filter(t => 
          !bookedSlots.includes(`${time}-${t._id.toString()}`)
        );
        if (availableTables.length > 0) {
          slots.push({ time, availableTables: availableTables.length });
        }
      }
    }

    res.json(slots);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create reservation (public)
router.post('/', [
  body('restaurant').notEmpty().withMessage('Restaurant ID required'),
  body('customerInfo.name').trim().notEmpty().withMessage('Name required'),
  body('customerInfo.phone').trim().notEmpty().withMessage('Phone required'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('time').matches(/^\d{2}:\d{2}$/).withMessage('Valid time required (HH:MM)'),
  body('partySize').isInt({ min: 1 }).withMessage('Valid party size required'),
  validate
], async (req, res) => {
  try {
    const { restaurant, customerInfo, date, time, partySize, specialRequests, occasion } = req.body;

    // Find available table
    const reservationDate = new Date(date);
    const existingReservations = await Reservation.find({
      restaurant,
      date: reservationDate,
      time,
      status: { $nin: ['cancelled', 'no-show'] }
    });

    const bookedTableIds = existingReservations.map(r => r.table?.toString());

    const availableTable = await Table.findOne({
      restaurant,
      capacity: { $gte: partySize },
      isActive: true,
      _id: { $nin: bookedTableIds }
    }).sort({ capacity: 1 });

    const reservation = new Reservation({
      restaurant,
      customerInfo,
      date: reservationDate,
      time,
      partySize,
      table: availableTable?._id,
      specialRequests,
      occasion
    });

    await reservation.save();

    const populated = await Reservation.findById(reservation._id)
      .populate('table', 'tableNumber capacity');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update reservation status
router.patch('/:id/status', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('table', 'tableNumber');

    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }

    // Update table status if seated
    if (status === 'seated' && reservation.table) {
      await Table.findByIdAndUpdate(reservation.table._id, { status: 'reserved' });
    }

    res.json(reservation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign table to reservation
router.patch('/:id/table', auth, authorize('superadmin', 'owner', 'manager', 'staff'), async (req, res) => {
  try {
    const { table } = req.body;
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { table },
      { new: true }
    ).populate('table', 'tableNumber capacity');

    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel reservation
router.delete('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    );
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json({ message: 'Reservation cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
