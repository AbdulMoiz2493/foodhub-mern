const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  inventory: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
  type: {
    type: String,
    enum: ['restock', 'usage', 'adjustment', 'waste', 'return'],
    required: true
  },
  quantity: { type: Number, required: true },
  previousStock: { type: Number, required: true },
  newStock: { type: Number, required: true },
  reason: { type: String },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

inventoryLogSchema.index({ restaurant: 1, inventory: 1 });
inventoryLogSchema.index({ restaurant: 1, createdAt: -1 });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
