import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, getMenuItems } from '../api';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Home({ restaurantId }) {
  const [categories, setCategories] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!restaurantId) return;
    
    Promise.all([
      getCategories(restaurantId),
      getMenuItems(restaurantId, { featured: 'true' })
    ]).then(([catsRes, itemsRes]) => {
      setCategories(catsRes.data);
      setFeaturedItems(itemsRes.data);
    }).finally(() => setLoading(false));
  }, [restaurantId]);

  const handleAddToCart = (item) => {
    addToCart({ menuItem: item._id, quantity: 1 });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-yellow-600 via-yellow-500 to-amber-800 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzMiAyIDIgNC0yIDQtMiA0LTItMi0yLTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-20">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-white z-10">
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Forun Aye Ga?</h2>
              <h1 className="text-5xl md:text-7xl font-extrabold mb-4">
                <span className="text-white">Cheez</span>
                <span className="text-yellow-300">ious</span>
                <span className="block text-4xl md:text-5xl mt-2">hai!</span>
              </h1>
              <div className="mt-6 space-y-2">
                <p className="text-2xl md:text-3xl font-bold">111 44 66 99</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-medium">Download the App</span>
                  <span className="bg-white text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">cheezious.com</span>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="relative">
                <div className="w-64 h-64 bg-yellow-400/30 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                <div className="relative z-10 text-center">
                  <div className="w-48 h-48 mx-auto bg-yellow-500 rounded-full flex items-center justify-center shadow-2xl">
                    <span className="text-6xl">🍕</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 50L60 45C120 40 240 30 360 35C480 40 600 60 720 65C840 70 960 60 1080 50C1200 40 1320 30 1380 25L1440 20V100H1380C1320 100 1200 100 1080 100C960 100 840 100 720 100C600 100 480 100 360 100C240 100 120 100 60 100H0V50Z" fill="#f9fafb"/>
          </svg>
        </div>
      </div>

      {/* Explore Menu Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Explore Menu</h2>
          <Link to="/menu" className="text-yellow-600 hover:text-yellow-700 font-medium">
            VIEW ALL
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full"></div>
          </div>
        ) : (
          <>
            {/* Categories Carousel */}
            <div className="relative mb-12">
              <div className="flex overflow-x-auto space-x-6 pb-4 scrollbar-hide">
                {categories.map(cat => (
                  <Link
                    key={cat._id}
                    to={`/menu/${cat._id}`}
                    className="flex-shrink-0 group"
                  >
                    <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-2xl shadow-md overflow-hidden border-2 border-transparent group-hover:border-yellow-500 transition">
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-yellow-50 to-orange-50">
                        <span className="text-5xl">
                          {cat.name.includes('Pizza') ? '🍕' : 
                           cat.name.includes('Burger') ? '🍔' : 
                           cat.name.includes('Starter') ? '🍟' :
                           cat.name.includes('Deal') ? '🎁' :
                           cat.name.includes('Tikka') ? '🍗' : '🔥'}
                        </span>
                      </div>
                    </div>
                    <p className="text-center mt-3 font-medium text-gray-700 group-hover:text-yellow-600 transition">
                      {cat.name.toUpperCase()}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Featured Items */}
            {featuredItems.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-6">Featured Items</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {featuredItems.slice(0, 4).map(item => (
                    <div key={item._id} className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition group">
                      <div className="relative h-48 bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">
                        {item.image ? (
                          <img src={`http://localhost:5000${item.image}`} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-6xl">
                            {item.name.includes('Pizza') ? '🍕' : 
                             item.name.includes('Burger') ? '🍔' : 
                             item.name.includes('Fries') || item.name.includes('Wings') ? '🍟' :
                             item.name.includes('Deal') ? '🎁' : '🍗'}
                          </span>
                        )}
                        <span className="absolute top-3 left-3 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                          Featured
                        </span>
                      </div>
                      <div className="p-4">
                        <h4 className="font-semibold text-gray-800">{item.name}</h4>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                        <div className="flex items-center justify-between mt-4">
                          <span className="text-lg font-bold text-yellow-600">Rs. {item.price}</span>
                          <button
                            onClick={() => handleAddToCart(item)}
                            className="bg-yellow-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-yellow-600 transition"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Order Now Button (Fixed) */}
      <Link
        to="/menu"
        className="fixed bottom-6 right-6 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg hover:bg-red-600 transition flex items-center space-x-2 z-40"
      >
        <ShoppingBag className="w-5 h-5" />
        <span className="font-medium">ORDER NOW</span>
      </Link>
    </div>
  );
}
