import { createContext, useContext, useState, useEffect } from 'react';
import { getCart, addToCart as apiAddToCart, updateCartItem, removeCartItem } from '../api';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children, restaurantId }) => {
  const [cart, setCart] = useState({ items: [], subtotal: 0, tax: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!restaurantId) return;
    try {
      const res = await getCart(restaurantId);
      setCart(res.data);
    } catch (err) {
      console.error('Failed to fetch cart');
    }
  };

  useEffect(() => {
    fetchCart();
  }, [restaurantId]);

  const addToCart = async (item) => {
    setLoading(true);
    try {
      const res = await apiAddToCart({
        restaurant: restaurantId,
        menuItem: item.menuItem,
        quantity: item.quantity || 1,
        variant: item.variant,
        addons: item.addons,
        specialInstructions: item.specialInstructions
      });
      setCart(res.data);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    setLoading(true);
    try {
      const res = await updateCartItem(itemId, { quantity, restaurant: restaurantId });
      setCart(res.data);
    } catch (err) {
      toast.error('Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId) => {
    setLoading(true);
    try {
      const res = await removeCartItem(itemId, restaurantId);
      setCart(res.data);
      toast.success('Item removed');
    } catch (err) {
      toast.error('Failed to remove item');
    } finally {
      setLoading(false);
    }
  };

  const cartCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, cartCount, loading, addToCart, updateQuantity, removeItem, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
