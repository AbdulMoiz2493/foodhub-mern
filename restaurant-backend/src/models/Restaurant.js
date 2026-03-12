const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  logo: { type: String },
  coverImage: { type: String },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  contact: {
    phone: String,
    email: String,
    website: String
  },
  operatingHours: [{
    day: { type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] },
    open: String,
    close: String,
    isClosed: { type: Boolean, default: false }
  }],
  settings: {
    currency: { type: String, default: 'USD' },
    taxRate: { type: Number, default: 0 },
    serviceCharge: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    minOrderAmount: { type: Number, default: 0 },
    acceptsOnlineOrders: { type: Boolean, default: true },
    acceptsReservations: { type: Boolean, default: true },
    orderTypes: {
      walkIn: { type: Boolean, default: true },
      pickup: { type: Boolean, default: true },
      delivery: { type: Boolean, default: true },
      dineIn: { type: Boolean, default: true },
      driveThru: { type: Boolean, default: false },
      kiosk: { type: Boolean, default: false }
    }
  },
  isActive: { type: Boolean, default: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
