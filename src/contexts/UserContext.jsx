import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi, registerApi } from '../services/api';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for stored user data on initial load
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (phone, password) => {
    setLoading(true);
    const response = await loginApi(phone, password);
    if (response.success) {
      setCurrentUser(response.user);
      localStorage.setItem('currentUser', JSON.stringify(response.user));
      if (response.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/player');
      }
    } else {
      alert(response.message);
    }
    setLoading(false);
  };

  const register = async (phone, password) => {
    setLoading(true);
    const response = await registerApi(phone, password);
    if (response.success) {
      setCurrentUser(response.user);
      localStorage.setItem('currentUser', JSON.stringify(response.user));
      navigate('/player');
    } else {
      alert(response.message);
    }
    setLoading(false);
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  return (
    <UserContext.Provider value={{ currentUser, login, register, logout, loading, setCurrentUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);

