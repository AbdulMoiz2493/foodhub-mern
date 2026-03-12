const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  tableNumber: { type: String, required: true },
  capacity: { type: Number, required: true },
  location: { type: String }, // indoor, outdoor, patio, etc.
  status: { 
    type: String, 
    enum: ['available', 'occupied', 'reserved', 'cleaning'],
    default: 'available'
  },
  currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  qrCode: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

tableSchema.index({ restaurant: 1, tableNumber: 1 }, { unique: true });

module.exports = mongoose.model('Table', tableSchema);
