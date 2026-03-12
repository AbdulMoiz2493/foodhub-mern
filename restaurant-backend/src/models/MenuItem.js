const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  name: { type: String, required: true },
  description: { type: String },
  image: { type: String },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  preparationTime: { type: Number, default: 15 }, // in minutes
  calories: { type: Number },
  ingredients: [{ type: String }],
  allergens: [{ type: String }],
  tags: [{ type: String }], // vegetarian, vegan, spicy, etc.
  variants: [{
    name: { type: String, required: true },
    price: { type: Number, required: true }
  }],
  addons: [{
    name: { type: String, required: true },
    price: { type: Number, required: true }
  }],
  isAvailable: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

menuItemSchema.index({ restaurant: 1, category: 1 });
menuItemSchema.index({ restaurant: 1, name: 'text', description: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
