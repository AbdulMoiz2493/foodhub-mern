const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true },
  sku: { type: String },
  category: { type: String },
  unit: { type: String, required: true }, // kg, liter, piece, etc.
  currentStock: { type: Number, required: true, default: 0 },
  minStock: { type: Number, default: 0 },
  maxStock: { type: Number },
  costPerUnit: { type: Number, default: 0 },
  supplier: {
    name: String,
    contact: String,
    email: String
  },
  lastRestocked: { type: Date },
  expiryDate: { type: Date },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

inventorySchema.index({ restaurant: 1, name: 1 }, { unique: true });
inventorySchema.index({ restaurant: 1, currentStock: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);
