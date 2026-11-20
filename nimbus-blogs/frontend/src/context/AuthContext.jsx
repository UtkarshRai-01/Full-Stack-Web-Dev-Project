import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const { data } = await authAPI.getMe();
      
      // CHECK IF ACCOUNT IS DEACTIVATED
      if (!data.isActive) {
        localStorage.setItem('accountDeactivated', 'true');
        navigate('/account-deactivated');
        setUser(null);
        setToken(null);
        setLoading(false);
        return;
      }
      
      setUser(data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      
      // Handle 403 error for deactivated accounts
      if (error.response?.status === 403 && error.response?.data?.isActive === false) {
        localStorage.setItem('accountDeactivated', 'true');
        navigate('/account-deactivated');
      }
      
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, userToken) => {
    // CHECK IF ACCOUNT IS DEACTIVATED
    if (!userData.isActive) {
      localStorage.setItem('accountDeactivated', 'true');
      navigate('/account-deactivated');
      return;
    }
    
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('token', userToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('accountDeactivated');
  };

  const updateUser = (updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
