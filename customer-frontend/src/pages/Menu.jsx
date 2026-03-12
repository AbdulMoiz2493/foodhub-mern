import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getCategories, getMenuItems } from '../api';
import { Search, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function Menu({ restaurantId }) {
  const { categoryId } = useParams();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState(categoryId || null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!restaurantId) return;
    getCategories(restaurantId).then(res => {
      setCategories(res.data);
      if (!activeCategory && res.data.length > 0) {
        setActiveCategory(res.data[0]._id);
      }
    });
  }, [restaurantId]);

  useEffect(() => {
    if (categoryId) {
      setActiveCategory(categoryId);
    }
  }, [categoryId]);

  useEffect(() => {
    if (!restaurantId) return;
    setLoading(true);
    const params = {};
    if (activeCategory) params.category = activeCategory;
    if (search) params.search = search;
    
    getMenuItems(restaurantId, params)
      .then(res => setItems(res.data))
      .finally(() => setLoading(false));
  }, [restaurantId, activeCategory, search]);

  const handleAddToCart = (item) => {
    setSelectedItem(item);
    setQuantity(1);
  };

  const confirmAddToCart = () => {
    addToCart({ menuItem: selectedItem._id, quantity });
    setSelectedItem(null);
    setQuantity(1);
  };

  const getEmoji = (name) => {
    if (name.toLowerCase().includes('pizza')) return '🍕';
    if (name.toLowerCase().includes('burger')) return '🍔';
    if (name.toLowerCase().includes('fries') || name.toLowerCase().includes('starter')) return '🍟';
    if (name.toLowerCase().includes('wings')) return '🍗';
    if (name.toLowerCase().includes('deal')) return '🎁';
    if (name.toLowerCase().includes('wrap')) return '🌯';
    if (name.toLowerCase().includes('bread')) return '🥖';
    return '🍽️';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          {/* Search */}
          <div className="relative max-w-md mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search menu..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setActiveCategory(null); }}
              className="w-full pl-12 pr-4 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>

          {/* Categories */}
          <div className="flex overflow-x-auto space-x-3 pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat._id}
                onClick={() => { setActiveCategory(cat._id); setSearch(''); }}
                className={`px-5 py-2 rounded-full whitespace-nowrap font-medium transition ${
                  activeCategory === cat._id 
                    ? 'bg-yellow-500 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No items found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map(item => (
              <div 
                key={item._id} 
                className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer"
                onClick={() => handleAddToCart(item)}
              >
                <div className="relative h-48 bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">
                  {item.image ? (
                    <img src={`http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-6xl">{getEmoji(item.name)}</span>
                  )}
                  {item.isFeatured && (
                    <span className="absolute top-3 left-3 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                      Featured
                    </span>
                  )}
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm">Unavailable</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800">{item.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-lg font-bold text-yellow-600">Rs. {item.price}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(item); }}
                      disabled={!item.isAvailable}
                      className="bg-yellow-500 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-yellow-600 transition disabled:opacity-50"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add to Cart Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md overflow-hidden">
            <div className="h-48 bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">
              {selectedItem.image ? (
                <img src={`http://localhost:5000${selectedItem.image}`} alt={selectedItem.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-8xl">{getEmoji(selectedItem.name)}</span>
              )}
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-800">{selectedItem.name}</h3>
              <p className="text-gray-500 mt-2">{selectedItem.description}</p>
              
              <div className="flex items-center justify-between mt-6">
                <span className="text-2xl font-bold text-yellow-600">Rs. {selectedItem.price * quantity}</span>
                <div className="flex items-center space-x-4 bg-gray-100 rounded-full px-4 py-2">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-yellow-600"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="text-lg font-bold w-8 text-center">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-yellow-600"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="flex-1 py-3 border border-gray-300 rounded-full font-medium hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAddToCart}
                  className="flex-1 py-3 bg-yellow-500 text-white rounded-full font-medium hover:bg-yellow-600 transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
