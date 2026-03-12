import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrder } from '../api';
import { CheckCircle, Clock, Truck, Package, XCircle, ArrowLeft, MessageSquare } from 'lucide-react';

const statusSteps = ['pending', 'confirmed', 'preparing', 'ready', 'out-for-delivery', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(id)
      .then(res => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Order not found</p>
      </div>
    );
  }

  const currentStep = statusSteps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';
  const isCompleted = ['delivered', 'completed'].includes(order.status);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/orders" className="flex items-center text-gray-600 hover:text-gray-800">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Orders
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
          {/* Status Header */}
          <div className={`p-6 ${isCancelled ? 'bg-red-500' : isCompleted ? 'bg-green-500' : 'bg-yellow-500'} text-white`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Order Number</p>
                <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  {isCancelled ? <XCircle className="w-6 h-6" /> : isCompleted ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                  <span className="font-bold capitalize">{order.status.replace('-', ' ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress */}
          {!isCancelled && order.orderType === 'delivery' && (
            <div className="p-6 border-b">
              <div className="flex justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200">
                  <div 
                    className="h-full bg-yellow-500 transition-all" 
                    style={{ width: `${Math.min((currentStep / 4) * 100, 100)}%` }}
                  ></div>
                </div>
                {['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered'].map((step, idx) => (
                  <div key={step} className="flex flex-col items-center relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      idx <= currentStep ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-400'
                    }`}>
                      {idx <= currentStep ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                    </div>
                    <span className="text-xs mt-2 text-gray-500 hidden sm:block">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Details */}
          <div className="p-6">
            <h3 className="font-bold text-lg mb-4">Order Items</h3>
            <div className="space-y-3">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3 border-b last:border-0">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-medium">Rs. {item.itemTotal}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span>Rs. {order.subtotal}</span>
              </div>
              {order.deliveryFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Delivery Fee</span>
                  <span>Rs. {order.deliveryFee}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span>-Rs. {order.discount}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span className="text-yellow-600">Rs. {order.total}</span>
              </div>
            </div>

            {order.deliveryAddress && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <h4 className="font-medium mb-2 flex items-center">
                  <Truck className="w-4 h-4 mr-2" />
                  Delivery Address
                </h4>
                <p className="text-gray-600">{order.deliveryAddress.street}</p>
                {order.deliveryAddress.city && <p className="text-gray-600">{order.deliveryAddress.city}</p>}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="p-6 bg-gray-50 flex flex-col sm:flex-row gap-3">
            <Link to="/menu" className="flex-1 text-center py-3 border border-gray-300 rounded-full font-medium hover:bg-white transition">
              Order Again
            </Link>
            {isCompleted && (
              <Link 
                to={`/feedback/${order._id}`} 
                className="flex-1 text-center py-3 bg-yellow-500 text-white rounded-full font-medium hover:bg-yellow-600 transition flex items-center justify-center space-x-2"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Leave Feedback</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
