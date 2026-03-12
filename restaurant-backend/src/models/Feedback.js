const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerInfo: {
    name: String,
    email: String,
    phone: String
  },
  ratings: {
    overall: { type: Number, min: 1, max: 5, required: true },
    food: { type: Number, min: 1, max: 5 },
    service: { type: Number, min: 1, max: 5 },
    ambiance: { type: Number, min: 1, max: 5 },
    value: { type: Number, min: 1, max: 5 }
  },
  comment: { type: String },
  images: [{ type: String }],
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'resolved', 'archived'],
    default: 'pending'
  },
  response: {
    message: String,
    respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    respondedAt: Date
  },
  recovery: {
    action: String,
    compensation: String,
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    performedAt: Date
  },
  isPublic: { type: Boolean, default: true }
}, { timestamps: true });

feedbackSchema.index({ restaurant: 1, status: 1 });
feedbackSchema.index({ restaurant: 1, createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
