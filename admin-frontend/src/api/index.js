import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getRestaurantId = () => localStorage.getItem('restaurantId');
export const setRestaurantId = (id) => localStorage.setItem('restaurantId', id);

// Auth
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/me');

// Restaurant
export const getRestaurants = () => api.get('/restaurants');
export const getRestaurant = (id) => api.get(`/restaurants/${id}`);
export const updateRestaurant = (id, data) => api.put(`/restaurants/${id}`, data);

// Categories
export const getCategories = (restaurantId) => api.get(`/categories/restaurant/${restaurantId}`);
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

// Menu Items
export const getMenuItems = (restaurantId, params) => api.get(`/menu-items/restaurant/${restaurantId}`, { params });
export const getMenuItem = (id) => api.get(`/menu-items/${id}`);
export const createMenuItem = (data) => api.post('/menu-items', data);
export const updateMenuItem = (id, data) => api.put(`/menu-items/${id}`, data);
export const deleteMenuItem = (id) => api.delete(`/menu-items/${id}`);
export const uploadMenuItemImage = (id, formData) => api.post(`/menu-items/${id}/image`, formData);

// Orders
export const getOrders = (restaurantId, params) => api.get(`/orders/restaurant/${restaurantId}`, { params });
export const getOrder = (id) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id, status, cancelReason) => api.patch(`/orders/${id}/status`, { status, cancelReason });
export const updatePaymentStatus = (id, data) => api.patch(`/orders/${id}/payment`, data);

// Staff
export const getStaff = (restaurantId) => api.get(`/staff/restaurant/${restaurantId}`);
export const createStaff = (data) => api.post('/staff', data);
export const updateStaff = (id, data) => api.put(`/staff/${id}`, data);
export const deleteStaff = (id) => api.delete(`/staff/${id}`);

// Feedback
export const getFeedback = (restaurantId, params) => api.get(`/feedback/restaurant/${restaurantId}`, { params });
export const respondToFeedback = (id, message) => api.post(`/feedback/${id}/respond`, { message });
export const updateFeedbackStatus = (id, status) => api.patch(`/feedback/${id}/status`, { status });

// Reports
export const getDashboard = (restaurantId) => api.get(`/reports/dashboard/${restaurantId}`);
export const getSalesReport = (restaurantId, params) => api.get(`/reports/sales/${restaurantId}`, { params });
export const getTopItems = (restaurantId, params) => api.get(`/reports/top-items/${restaurantId}`, { params });

// Promotions
export const getPromotions = (restaurantId) => api.get(`/promotions/restaurant/${restaurantId}`);
export const createPromotion = (data) => api.post('/promotions', data);
export const updatePromotion = (id, data) => api.put(`/promotions/${id}`, data);
export const deletePromotion = (id) => api.delete(`/promotions/${id}`);

// Inventory
export const getInventory = (restaurantId, params) => api.get(`/inventory/restaurant/${restaurantId}`, { params });
export const createInventory = (data) => api.post('/inventory', data);
export const updateInventory = (id, data) => api.put(`/inventory/${id}`, data);
export const adjustStock = (id, data) => api.post(`/inventory/${id}/adjust`, data);

export default api;
