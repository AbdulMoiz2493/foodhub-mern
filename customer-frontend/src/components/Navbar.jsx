import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar({ restaurant }) {
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white sticky top-0 z-50 shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-xl font-bold text-yellow-600">Cheezious</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/menu" 
              className={`font-medium transition ${isActive('/menu') ? 'text-yellow-600' : 'text-gray-700 hover:text-yellow-600'}`}
            >
              Menu
            </Link>
            {isAuthenticated && (
              <Link 
                to="/orders" 
                className={`font-medium transition ${isActive('/orders') ? 'text-yellow-600' : 'text-gray-700 hover:text-yellow-600'}`}
              >
                My Orders
              </Link>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            <Link 
              to="/cart" 
              className="flex items-center space-x-2 bg-yellow-500 text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="font-medium">CART</span>
              {cartCount > 0 && (
                <span className="bg-white text-yellow-600 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center space-x-3">
                <span className="text-gray-700 font-medium">{user?.name}</span>
                <button 
                  onClick={logout} 
                  className="text-gray-500 hover:text-gray-700"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link 
                to="/login" 
                className="hidden md:flex items-center space-x-2 border border-gray-300 px-4 py-2 rounded-full hover:bg-gray-50 transition"
              >
                <User className="w-5 h-5" />
                <span className="font-medium">LOGIN</span>
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t space-y-3">
            <Link to="/menu" className="block py-2 font-medium" onClick={() => setMenuOpen(false)}>Menu</Link>
            {isAuthenticated ? (
              <>
                <Link to="/orders" className="block py-2 font-medium" onClick={() => setMenuOpen(false)}>My Orders</Link>
                <button onClick={() => { logout(); setMenuOpen(false); }} className="block py-2 font-medium text-red-500">Logout</button>
              </>
            ) : (
              <Link to="/login" className="block py-2 font-medium" onClick={() => setMenuOpen(false)}>Login</Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
