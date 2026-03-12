import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartItem({ item }) {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow">
      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
        {item.menuItem?.image ? (
          <img src={`http://localhost:5000${item.menuItem.image}`} alt={item.menuItem.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
        )}
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-dark">{item.menuItem?.name}</h4>
        {item.variant && <p className="text-sm text-gray-500">{item.variant.name}</p>}
        {item.specialInstructions && <p className="text-xs text-gray-400 italic">{item.specialInstructions}</p>}
        <p className="text-primary font-bold mt-1">Rs. {item.itemTotal}</p>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => updateQuantity(item._id, item.quantity - 1)}
          className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-8 text-center font-medium">{item.quantity}</span>
        <button
          onClick={() => updateQuantity(item._id, item.quantity + 1)}
          className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => removeItem(item._id)}
          className="p-1 rounded-full text-red-500 hover:bg-red-50 ml-2"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
