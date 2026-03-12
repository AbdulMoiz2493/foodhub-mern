import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Plus, Minus, Trash2, Tag, ArrowRight } from 'lucide-react';
import { applyPromo } from '../api';
import toast from 'react-hot-toast';

export default function Cart({ restaurantId }) {
  const { cart, updateQuantity, removeItem, fetchCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setApplyingPromo(true);
    try {
      await applyPromo({ restaurant: restaurantId, promoCode });
      await fetchCart();
      toast.success('Promo code applied!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid promo code');
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast('Please login to checkout', { icon: '🔐' });
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  const getEmoji = (name) => {
    if (!name) return '🍽️';
    if (name.toLowerCase().includes('pizza')) return '🍕';
    if (name.toLowerCase().includes('burger')) return '🍔';
    if (name.toLowerCase().includes('fries')) return '🍟';
    if (name.toLowerCase().includes('wings')) return '🍗';
    return '🍽️';
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-yellow-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some delicious items to get started!</p>
          <Link 
            to="/menu" 
            className="inline-flex items-center space-x-2 bg-yellow-500 text-white px-6 py-3 rounded-full font-medium hover:bg-yellow-600 transition"
          >
            <span>Browse Menu</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Cart</h1>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map(item => (
              <div key={item._id} className="bg-white rounded-2xl shadow-sm p-4 flex items-center space-x-4">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  {item.menuItem?.image ? (
                    <img src={`http://localhost:5000${item.menuItem.image}`} alt={item.menuItem?.name} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <span className="text-3xl">{getEmoji(item.menuItem?.name)}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-800 truncate">{item.menuItem?.name}</h4>
                  <p className="text-yellow-600 font-bold mt-1">Rs. {item.itemTotal}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => removeItem(item._id)}
                    className="w-8 h-8 text-red-500 hover:bg-red-50 rounded-full flex items-center justify-center ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Add More */}
            <Link 
              to="/menu"
              className="block text-center py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 hover:border-yellow-500 hover:text-yellow-600 transition"
            >
              + Add more items
            </Link>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl shadow-sm p-6 h-fit sticky top-24">
            <h3 className="font-bold text-lg mb-4">Order Summary</h3>
            
            {/* Promo Code */}
            <div className="flex space-x-2 mb-6">
              <div className="flex-1 relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="w-full pl-10 pr-3 py-2 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>
              <button
                onClick={handleApplyPromo}
                disabled={applyingPromo}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 disabled:opacity-50"
              >
                Apply
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">Rs. {cart.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Fee</span>
                <span className="font-medium">Rs. {cart.deliveryFee || 0}</span>
              </div>
              {cart.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-Rs. {cart.discount}</span>
                </div>
              )}
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-yellow-600">Rs. {cart.total?.toFixed(0) || 0}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full mt-6 bg-yellow-500 text-white py-4 rounded-full font-bold hover:bg-yellow-600 transition flex items-center justify-center space-x-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {!isAuthenticated && (
              <p className="text-center text-sm text-gray-500 mt-3">
                You'll need to login to complete your order
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
