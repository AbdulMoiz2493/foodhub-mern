import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function MenuCard({ item }) {
  const { addToCart } = useCart();

  const handleAdd = () => {
    addToCart({ menuItem: item._id, quantity: 1 });
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition group">
      <div className="relative h-48 bg-gray-100">
        {item.image ? (
          <img src={`http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
        )}
        {item.isFeatured && (
          <span className="absolute top-2 left-2 bg-secondary text-dark text-xs px-2 py-1 rounded-full font-medium">Featured</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg text-dark">{item.name}</h3>
        <p className="text-gray-500 text-sm mt-1 line-clamp-2">{item.description}</p>
        <div className="flex items-center justify-between mt-3">
          <div>
            {item.discountPrice ? (
              <div className="flex items-center space-x-2">
                <span className="text-primary font-bold">Rs. {item.discountPrice}</span>
                <span className="text-gray-400 line-through text-sm">Rs. {item.price}</span>
              </div>
            ) : (
              <span className="text-primary font-bold">Rs. {item.price}</span>
            )}
          </div>
          <button
            onClick={handleAdd}
            className="bg-primary text-white p-2 rounded-full hover:bg-red-700 transition"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
