import { useState, useEffect, createContext, useContext, createElement } from 'react';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = storage.getToken();
    const userData = storage.getUser();

    if (token && userData) {
      setIsAuthenticated(true);
      setUser(userData);
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }

    setLoading(false);
  };

  const login = (token, userData = null) => {
    storage.setToken(token);
    if (userData) {
      storage.setUser(userData);
      setUser(userData);
    } else {
      const defaultUser = { username: 'user' };
      storage.setUser(defaultUser);
      setUser(defaultUser);
    }
    setIsAuthenticated(true);
  };

  const logout = () => {
    storage.clear();
    setIsAuthenticated(false);
    setUser(null);
  };

  return createElement(
    AuthContext.Provider,
    {
      value: {
        isAuthenticated,
        user,
        loading,
        login,
        logout,
        checkAuth
      }
    },
    children
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
