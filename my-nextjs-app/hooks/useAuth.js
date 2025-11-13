// hooks/useAuth.js
'use client';
import { useState, useEffect } from 'react';

export function useAuth() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem('accessToken');
    setToken(t);
  }, []);

  const login = (accessToken) => {
    localStorage.setItem('accessToken', accessToken);
    setToken(accessToken);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    setToken(null);
    window.location.href = '/login';
  };

  return { token, login, logout };
}
