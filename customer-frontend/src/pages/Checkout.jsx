import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../api';
import toast from 'react-hot-toast';
import { MapPin, CreditCard, Banknote, Truck, ShoppingBag, CheckCircle } from 'lucide-react';

export default function Checkout({ restaurantId }) {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderType, setOrderType] = useState('delivery');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [address, setAddress] = useState({ street: '', city: '', instructions: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (orderType === 'delivery' && !address.street) {
      toast.error('Please enter delivery address');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        restaurant: restaurantId,
        orderType,
        paymentMethod,
        customerInfo: { name: user.name, phone: user.phone, email: user.email }
      };

      if (orderType === 'delivery') {
        orderData.deliveryAddress = address;
      }

      const res = await createOrder(orderData);
      toast.success('Order placed successfully!');
      await fetchCart();
      navigate(`/order/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const getEmoji = (name) => {
    if (!name) return '🍽️';
    if (name.toLowerCase().includes('pizza')) return '🍕';
    if (name.toLowerCase().includes('burger')) return '🍔';
    return '🍽️';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h1>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Order Type */}
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h3 className="font-bold text-lg mb-4">Order Type</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setOrderType('delivery')}
                  className={`p-4 rounded-xl border-2 flex items-center space-x-3 transition ${
                    orderType === 'delivery' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200'
                  }`}
                >
                  <Truck className={`w-6 h-6 ${orderType === 'delivery' ? 'text-yellow-600' : 'text-gray-400'}`} />
                  <span className="font-medium">Delivery</span>
                  {orderType === 'delivery' && <CheckCircle className="w-5 h-5 text-yellow-600 ml-auto" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('pickup')}
                  className={`p-4 rounded-xl border-2 flex items-center space-x-3 transition ${
                    orderType === 'pickup' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200'
                  }`}
                >
                  <ShoppingBag className={`w-6 h-6 ${orderType === 'pickup' ? 'text-yellow-600' : 'text-gray-400'}`} />
                  <span className="font-medium">Pickup</span>
                  {orderType === 'pickup' && <CheckCircle className="w-5 h-5 text-yellow-600 ml-auto" />}
                </button>
              </div>
            </div>

            {/* Delivery Address */}
            {orderType === 'delivery' && (
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <h3 className="font-bold text-lg mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-yellow-600" />
                  Delivery Address
                </h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Street address *"
                    value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    required
                    className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                  <textarea
                    placeholder="Delivery instructions (optional)"
                    value={address.instructions}
                    onChange={(e) => setAddress({ ...address, instructions: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h3 className="font-bold text-lg mb-4">Payment Method</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-4 rounded-xl border-2 flex items-center space-x-3 transition ${
                    paymentMethod === 'cash' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200'
                  }`}
                >
                  <Banknote className={`w-6 h-6 ${paymentMethod === 'cash' ? 'text-yellow-600' : 'text-gray-400'}`} />
                  <span className="font-medium">Cash on Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-xl border-2 flex items-center space-x-3 transition ${
                    paymentMethod === 'card' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200'
                  }`}
                >
                  <CreditCard className={`w-6 h-6 ${paymentMethod === 'card' ? 'text-yellow-600' : 'text-gray-400'}`} />
                  <span className="font-medium">Card Payment</span>
                </button>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white p-6 rounded-2xl shadow-sm h-fit sticky top-24">
            <h3 className="font-bold text-lg mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {cart.items?.map(item => (
                <div key={item._id} className="flex items-center space-x-3">
                  <span className="text-xl">{getEmoji(item.menuItem?.name)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.menuItem?.name}</p>
                    <p className="text-xs text-gray-500">x{item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium">Rs. {item.itemTotal}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>Rs. {cart.subtotal}</span>
              </div>
              {orderType === 'delivery' && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery Fee</span>
                  <span>Rs. {cart.deliveryFee || 100}</span>
                </div>
              )}
              {cart.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-Rs. {cart.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t">
                <span>Total</span>
                <span className="text-yellow-600">Rs. {(cart.total + (orderType === 'delivery' ? 100 : 0)).toFixed(0)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-yellow-500 text-white py-4 rounded-full font-bold hover:bg-yellow-600 transition disabled:opacity-50"
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
