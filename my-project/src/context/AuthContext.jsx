import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Create the auth context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in (on component mount)
  useEffect(() => {
    const checkLoggedIn = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        
        if (token) {
          // Configure axios headers
          axios.defaults.headers.common['x-auth-token'] = token;
          
          // Fetch user data
          const res = await axios.get('http://localhost:3001/api/auth/user');
          setUser(res.data);
        }
      } catch (err) {
        console.error('Authentication error:', err);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['x-auth-token'];
      } finally {
        setLoading(false);
      }
    };
    
    checkLoggedIn();
  }, []);

  // Register user
  const register = async (formData) => {
    setLoading(true);
    setError(null);
    
    try {
      const res = await axios.post('http://localhost:3001/api/auth/register', formData);
      
      // Save token and set user
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['x-auth-token'] = res.data.token;
      
      // Fetch user data
      const userRes = await axios.get('http://localhost:3001/api/auth/user');
      setUser(userRes.data);
      
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (formData) => {
    setLoading(true);
    setError(null);
    
    try {
      const res = await axios.post('http://localhost:3001/api/auth/login', formData);
      
      // Save token and set user
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['x-auth-token'] = res.data.token;
      
      // Fetch user data
      const userRes = await axios.get('http://localhost:3001/api/auth/user');
      setUser(userRes.data);
      
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Google login
  const googleLogin = async (googleData) => {
    setLoading(true);
    setError(null);
    
    try {
      const res = await axios.post('http://localhost:3001/api/auth/google', {
        name: googleData.name,
        email: googleData.email,
        googleId: googleData.googleId
      });
      
      // Save token and set user
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['x-auth-token'] = res.data.token;
      
      // Fetch user data
      const userRes = await axios.get('http://localhost:3001/api/auth/user');
      setUser(userRes.data);
      
      return true;
    } catch (err) {
      setError(err.response?.data?.error || 'Google login failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['x-auth-token'];
    setUser(null);
  };

  // Context value
  const value = {
    user,
    loading,
    error,
    register,
    login,
    googleLogin,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
