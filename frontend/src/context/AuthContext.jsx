/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session in localStorage on page load
  useEffect(() => {
    const fetchUser = async () => {
      const storedId = localStorage.getItem('userId');
      if (storedId) {
        try {
          const res = await fetch(`http://localhost:8080/api/users/${storedId}`);
          if (res.ok) {
            setUser(await res.json());
          } else {
             localStorage.removeItem('userId'); // Invalid ID
          }
        } catch (err) {
          console.error("Auth Fetch Error:", err);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const register = async (name, email, password) => {
    const res = await fetch('http://localhost:8080/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) throw new Error('Failed to register');
    const data = await res.json();
    setUser(data);
    localStorage.setItem('userId', data.id);
  };

  const login = async (email, password) => {
    const res = await fetch('http://localhost:8080/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!res.ok) throw new Error('Invalid Credentials');
    const data = await res.json();
    setUser(data);
    localStorage.setItem('userId', data.id);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('userId');
  };

  const sendForgotPasswordOtp = async (email) => {
    const res = await fetch('http://localhost:8080/api/users/password/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) throw new Error('Failed to send OTP');
  };

  const resetPassword = async (email, otp, newPassword) => {
    const res = await fetch('http://localhost:8080/api/users/password/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, newPassword })
    });
    if (!res.ok) throw new Error('Failed to reset password');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, register, login, logout, sendForgotPasswordOtp, resetPassword, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
