import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const RESTAURANT_ID = localStorage.getItem('restaurantId') || '';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const setRestaurantId = (id) => localStorage.setItem('restaurantId', id);
export const getRestaurantId = () => localStorage.getItem('restaurantId');
export const getSessionId = () => {
  let sid = localStorage.getItem('sessionId');
  if (!sid) {
    sid = 'sess_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('sessionId', sid);
  }
  return sid;
};

// Auth
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', { ...data, role: 'customer' });
export const getProfile = () => api.get('/auth/me');

// Restaurant
export const getRestaurants = () => api.get('/restaurants');
export const getRestaurantBySlug = (slug) => api.get(`/restaurants/slug/${slug}`);

// Menu
export const getCategories = (restaurantId) => api.get(`/categories/restaurant/${restaurantId}`);
export const getMenuItems = (restaurantId, params) => api.get(`/menu-items/restaurant/${restaurantId}`, { params });

// Cart
export const getCart = (restaurantId) => {
  const customerId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  return api.get(`/cart/${restaurantId}`, { params: customerId ? { customerId } : { sessionId } });
};
export const addToCart = (data) => {
  const customerId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  return api.post('/cart/add', { ...data, ...(customerId ? { customerId } : { sessionId }) });
};
export const updateCartItem = (itemId, data) => {
  const customerId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  return api.put(`/cart/item/${itemId}`, { ...data, ...(customerId ? { customerId } : { sessionId }) });
};
export const removeCartItem = (itemId, restaurantId) => {
  const customerId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  return api.delete(`/cart/item/${itemId}`, { params: { restaurant: restaurantId, ...(customerId ? { customerId } : { sessionId }) } });
};
export const applyPromo = (data) => {
  const customerId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  return api.post('/cart/promo', { ...data, ...(customerId ? { customerId } : { sessionId }) });
};

// Orders
export const createOrder = (data) => {
  const customerId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  return api.post('/orders', { ...data, ...(customerId ? { customerId } : { sessionId }) });
};
export const getMyOrders = (restaurantId) => api.get('/orders/my-orders', { params: { restaurant: restaurantId } });
export const getOrder = (id) => api.get(`/orders/${id}`);

// Feedback
export const submitFeedback = (data) => api.post('/feedback', data);
export const getPublicReviews = (restaurantId) => api.get(`/feedback/restaurant/${restaurantId}/public`);

export default api;
