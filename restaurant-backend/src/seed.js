const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Category = require('./models/Category');
const MenuItem = require('./models/MenuItem');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Restaurant.deleteMany({});
    await Category.deleteMany({});
    await MenuItem.deleteMany({});

    // Create owner
    const owner = await User.create({
      name: 'Admin',
      email: 'admin@cheezious.com',
      password: 'admin123',
      role: 'owner'
    });

    // Create restaurant
    const restaurant = await Restaurant.create({
      name: 'Cheezious',
      slug: 'cheezious',
      description: 'Forun Aye Ga? Cheezious Hai!',
      owner: owner._id,
      contact: { phone: '111 44 66 99', email: 'info@cheezious.com' },
      settings: { currency: 'PKR', taxRate: 0, deliveryFee: 100 }
    });

    // Update owner with restaurant
    await User.findByIdAndUpdate(owner._id, { restaurant: restaurant._id });

    // Create categories
    const categories = await Category.insertMany([
      { restaurant: restaurant._id, name: 'Malai Tikka', sortOrder: 1 },
      { restaurant: restaurant._id, name: 'Thin Crust Pizza', sortOrder: 2 },
      { restaurant: restaurant._id, name: 'Turn Up The Heat', sortOrder: 3 },
      { restaurant: restaurant._id, name: 'Starters', sortOrder: 4 },
      { restaurant: restaurant._id, name: 'Burgers', sortOrder: 5 },
      { restaurant: restaurant._id, name: 'Deals', sortOrder: 6 },
    ]);

    // Create menu items
    const items = [
      { name: 'Malai Tikka Pizza', description: 'Creamy malai tikka with mozzarella cheese', price: 899, category: categories[0]._id, isFeatured: true },
      { name: 'Malai Tikka Burger', description: 'Juicy malai tikka patty with special sauce', price: 449, category: categories[0]._id },
      { name: 'Malai Tikka Wrap', description: 'Soft wrap filled with malai tikka', price: 349, category: categories[0]._id },
      { name: 'Margherita Pizza', description: 'Classic tomato and mozzarella', price: 699, category: categories[1]._id, isFeatured: true },
      { name: 'Pepperoni Pizza', description: 'Loaded with pepperoni slices', price: 849, category: categories[1]._id },
      { name: 'BBQ Chicken Pizza', description: 'BBQ sauce with grilled chicken', price: 899, category: categories[1]._id },
      { name: 'Peri Peri Pizza', description: 'Spicy peri peri chicken pizza', price: 949, category: categories[2]._id, isFeatured: true },
      { name: 'Fire Cracker Burger', description: 'Extra spicy burger with jalapenos', price: 499, category: categories[2]._id },
      { name: 'Loaded Fries', description: 'Crispy fries with cheese and toppings', price: 349, category: categories[3]._id },
      { name: 'Chicken Wings', description: '6 pcs crispy chicken wings', price: 449, category: categories[3]._id, isFeatured: true },
      { name: 'Garlic Bread', description: 'Toasted garlic bread with herbs', price: 249, category: categories[3]._id },
      { name: 'Cheese Burger', description: 'Classic beef burger with cheese', price: 399, category: categories[4]._id },
      { name: 'Zinger Burger', description: 'Crispy chicken zinger', price: 449, category: categories[4]._id, isFeatured: true },
      { name: 'Double Decker', description: 'Two patties, double the taste', price: 599, category: categories[4]._id },
      { name: 'Family Deal', description: '2 Large Pizzas + 1.5L Drink + Garlic Bread', price: 2499, category: categories[5]._id, isFeatured: true },
      { name: 'Couple Deal', description: '1 Medium Pizza + 2 Burgers + Fries', price: 1599, category: categories[5]._id },
    ];

    await MenuItem.insertMany(items.map(item => ({ ...item, restaurant: restaurant._id })));

    console.log('Seed completed successfully!');
    console.log('Admin login: admin@cheezious.com / admin123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
