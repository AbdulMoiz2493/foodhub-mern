# 🍕 FoodHub - Multi-Tenant Restaurant Management System

A comprehensive MERN stack restaurant management system with multi-tenant architecture, featuring separate customer and admin interfaces. Built with modern technologies and inspired by popular food delivery platforms.

**Live Demo:** [Coming Soon]  
**Repository:** [https://github.com/AbdulMoiz2493/foodhub-mern](https://github.com/AbdulMoiz2493/foodhub-mern)

## 👨‍💻 Author

**Abdul Moiz**  
GitHub: [@AbdulMoiz2493](https://github.com/AbdulMoiz2493)

## ✨ Features

### 🛒 Customer Frontend
- **Browse Menu** - View menu items without login requirement
- **Category Navigation** - Easy filtering by food categories
- **Shopping Cart** - Add/remove items with quantity management
- **Guest Checkout** - Order without creating an account
- **User Authentication** - Register and login for order tracking
- **Order History** - View past orders and their status
- **Feedback System** - Rate and review orders
- **Responsive Design** - Mobile-first Cheezious-inspired UI
- **Real-time Cart** - Session-based cart for guests, persistent for users

### 🎛️ Admin Panel
- **Dashboard** - Analytics with charts and key metrics
- **Order Management** - View and update order status
- **Menu Management** - CRUD operations for menu items with image upload
- **Category Management** - Organize menu items by categories
- **Staff Management** - Manage restaurant staff and roles
- **Inventory Tracking** - Monitor stock levels and logs
- **Promotions** - Create and manage promo codes
- **Feedback Reviews** - View customer feedback and ratings
- **Role-Based Access** - Different permissions for staff/manager/owner

### 🔧 Backend API
- **Multi-Tenant Architecture** - Single backend for multiple restaurants
- **JWT Authentication** - Secure token-based auth
- **Role-Based Authorization** - 5 roles (superadmin, owner, manager, staff, customer)
- **RESTful API** - 14 comprehensive route modules
- **Image Upload** - Multer integration for menu item images
- **Data Isolation** - Restaurant-specific data segregation
- **Session Management** - Guest cart support via session IDs
- **Promo Code System** - Discount and promotion management

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icon library
- **Recharts** - Charts for admin dashboard

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Express Validator** - Input validation
- **Nodemon** - Auto-restart during development

## 📁 Project Structure

```
foodhub-mern/
├── restaurant-backend/          # Backend API
│   ├── src/
│   │   ├── models/             # Mongoose schemas (12 models)
│   │   │   ├── User.js
│   │   │   ├── Restaurant.js
│   │   │   ├── Category.js
│   │   │   ├── MenuItem.js
│   │   │   ├── Cart.js
│   │   │   ├── Order.js
│   │   │   ├── Table.js
│   │   │   ├── Inventory.js
│   │   │   ├── InventoryLog.js
│   │   │   ├── Reservation.js
│   │   │   ├── Feedback.js
│   │   │   └── Promotion.js
│   │   ├── routes/             # API endpoints (14 routes)
│   │   │   ├── auth.js
│   │   │   ├── restaurants.js
│   │   │   ├── categories.js
│   │   │   ├── menuItems.js
│   │   │   ├── cart.js
│   │   │   ├── orders.js
│   │   │   ├── tables.js
│   │   │   ├── inventory.js
│   │   │   ├── reservations.js
│   │   │   ├── feedback.js
│   │   │   ├── promotions.js
│   │   │   ├── staff.js
│   │   │   ├── customers.js
│   │   │   └── reports.js
│   │   ├── middleware/         # Auth & validation
│   │   │   ├── auth.js
│   │   │   └── validate.js
│   │   ├── server.js           # Express app setup
│   │   └── seed.js             # Database seeding
│   ├── uploads/                # Uploaded images
│   ├── .env                    # Environment variables
│   └── package.json
│
├── customer-frontend/          # Customer-facing website
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Menu.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── OrderDetail.jsx
│   │   │   └── Feedback.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── api/
│   │   │   └── index.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── admin-frontend/             # Admin dashboard
    ├── src/
    │   ├── components/
    │   │   └── Sidebar.jsx
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Orders.jsx
    │   │   ├── MenuItems.jsx
    │   │   ├── Categories.jsx
    │   │   ├── Staff.jsx
    │   │   ├── Inventory.jsx
    │   │   ├── Promotions.jsx
    │   │   ├── Feedback.jsx
    │   │   └── Login.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── api/
    │   │   └── index.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/AbdulMoiz2493/foodhub-mern.git
cd foodhub-mern
```

2. **Setup Backend**
```bash
cd restaurant-backend
npm install
```

3. **Configure Environment Variables**
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your configuration
MONGODB_URI=mongodb://localhost:27017/restaurant_management
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
```

4. **Seed the Database**
```bash
npm run seed
```
This creates:
- Admin user: `admin@cheezious.com` / `admin123`
- Sample restaurant (Cheezious)
- 6 categories
- 16 menu items

5. **Start Backend Server**
```bash
npm run dev
```
Backend runs on http://localhost:5000

6. **Setup Customer Frontend**
```bash
cd ../customer-frontend
npm install
npm run dev
```
Customer site runs on http://localhost:3000

7. **Setup Admin Panel**
```bash
cd ../admin-frontend
npm install
npm run dev
```
Admin panel runs on http://localhost:3001

## 🔑 Default Credentials

### Admin Panel
- **Email:** admin@cheezious.com
- **Password:** admin123

### Customer Site
- Register a new account or use guest checkout

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Restaurants
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/slug/:slug` - Get restaurant by slug
- `POST /api/restaurants` - Create restaurant (owner+)
- `PUT /api/restaurants/:id` - Update restaurant (owner+)

### Categories
- `GET /api/categories/restaurant/:id` - Get categories by restaurant
- `POST /api/categories` - Create category (staff+)
- `PUT /api/categories/:id` - Update category (staff+)
- `DELETE /api/categories/:id` - Delete category (manager+)

### Menu Items
- `GET /api/menu-items/restaurant/:id` - Get menu items
- `POST /api/menu-items` - Create menu item (staff+)
- `PUT /api/menu-items/:id` - Update menu item (staff+)
- `DELETE /api/menu-items/:id` - Delete menu item (manager+)

### Cart
- `GET /api/cart/:restaurantId` - Get cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/item/:id` - Update cart item
- `DELETE /api/cart/item/:id` - Remove cart item
- `POST /api/cart/promo` - Apply promo code

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (staff+)

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/restaurant/:id/public` - Get public reviews

## 🎨 Design Features

### Customer Frontend
- **Cheezious-inspired theme** - Yellow/orange color scheme
- **Hero banner** - Eye-catching landing section
- **Category carousel** - Horizontal scrolling categories
- **Featured items** - Highlighted menu items
- **Floating ORDER NOW button** - Quick access to menu
- **Modal cart interactions** - Smooth add-to-cart experience
- **Responsive design** - Works on all devices

### Admin Panel
- **Sidebar navigation** - Easy access to all features
- **Dashboard charts** - Visual analytics with Recharts
- **Data tables** - Sortable and searchable tables
- **Image upload** - Drag-and-drop menu item images
- **Status badges** - Color-coded order statuses
- **Real-time updates** - Instant data refresh

## 🔐 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- Protected routes on frontend
- CORS configuration
- Environment variable protection

## 🌟 Multi-Tenant Architecture

The system supports multiple restaurants on a single backend:
- Each restaurant has isolated data
- Restaurant ID is stored in localStorage
- All API calls include restaurant context
- Data filtering at database level
- Shared user accounts across restaurants (optional)

## 🛠️ Development

### Backend Development
```bash
cd restaurant-backend
npm run dev  # Auto-restart with nodemon
```

### Frontend Development
```bash
# Customer frontend
cd customer-frontend
npm run dev

# Admin panel
cd admin-frontend
npm run dev
```

### Build for Production
```bash
# Customer frontend
cd customer-frontend
npm run build

# Admin panel
cd admin-frontend
npm run build
```

## 📝 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/restaurant_management
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Inspired by [Cheezious](https://cheezious.com) design
- Built with modern MERN stack best practices
- Icons by [Lucide](https://lucide.dev)

## 📧 Contact

**Abdul Moiz**
- GitHub: [@AbdulMoiz2493](https://github.com/AbdulMoiz2493)
- Email: abdulmoiz8895@gmail.com

---

⭐ If you find this project useful, please consider giving it a star!
