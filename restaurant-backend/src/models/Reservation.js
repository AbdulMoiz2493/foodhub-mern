const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerInfo: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String
  },
  table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  partySize: { type: Number, required: true },
  duration: { type: Number, default: 90 }, // in minutes
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  specialRequests: { type: String },
  occasion: { type: String },
  notes: { type: String }
}, { timestamps: true });

reservationSchema.index({ restaurant: 1, date: 1, status: 1 });
reservationSchema.index({ restaurant: 1, customer: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
