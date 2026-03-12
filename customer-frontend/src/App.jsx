import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { getRestaurants, setRestaurantId, getRestaurantId } from './api';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Feedback from './pages/Feedback';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AppContent() {
  const [restaurantId, setRestId] = useState(getRestaurantId());
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRestaurants().then(res => {
      if (res.data.length > 0) {
        const rest = res.data[0];
        setRestaurantId(rest._id);
        setRestId(rest._id);
        setRestaurant(rest);
      }
    }).catch(err => {
      console.error('Failed to load restaurant:', err);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Cheezious...</p>
        </div>
      </div>
    );
  }

  if (!restaurantId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">No Restaurant Found</h1>
          <p className="text-gray-600">Please run the seed script first:</p>
          <code className="block mt-2 bg-gray-100 p-2 rounded">cd restaurant-backend && npm run seed</code>
        </div>
      </div>
    );
  }

  return (
    <CartProvider restaurantId={restaurantId}>
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar restaurant={restaurant} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home restaurantId={restaurantId} />} />
            <Route path="/menu" element={<Menu restaurantId={restaurantId} />} />
            <Route path="/menu/:categoryId" element={<Menu restaurantId={restaurantId} />} />
            <Route path="/cart" element={<Cart restaurantId={restaurantId} />} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout restaurantId={restaurantId} /></ProtectedRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/orders" element={<ProtectedRoute><Orders restaurantId={restaurantId} /></ProtectedRoute>} />
            <Route path="/order/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
            <Route path="/feedback/:orderId" element={<Feedback restaurantId={restaurantId} />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </CartProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
        <Toaster position="top-center" />
      </AuthProvider>
    </BrowserRouter>
  );
}
