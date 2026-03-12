const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
};

const restaurantAccess = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId || req.body.restaurant || req.query.restaurant;
    
    if (!restaurantId) {
      return res.status(400).json({ error: 'Restaurant ID required' });
    }

    // Superadmin has access to all restaurants
    if (req.user.role === 'superadmin') {
      req.restaurantId = restaurantId;
      return next();
    }

    // Check if user belongs to this restaurant
    if (req.user.restaurant?.toString() !== restaurantId) {
      return res.status(403).json({ error: 'Access denied to this restaurant' });
    }

    req.restaurantId = restaurantId;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { auth, authorize, restaurantAccess };
