import { createContext, useContext, useState, useEffect } from 'react';
import { getProfile, setRestaurantId } from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      getProfile()
        .then(res => {
          const userData = res.data.user;
          if (!['superadmin', 'owner', 'manager', 'staff'].includes(userData.role)) {
            throw new Error('Unauthorized');
          }
          setUser(userData);
          if (userData.restaurant) {
            setRestaurantId(userData.restaurant);
          }
        })
        .catch(() => {
          localStorage.removeItem('adminToken');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const loginUser = (userData, token) => {
    localStorage.setItem('adminToken', token);
    if (userData.restaurant) {
      setRestaurantId(userData.restaurant);
    }
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('restaurantId');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
