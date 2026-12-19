import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('nexus-token');
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('nexus:unauthorized', handleUnauthorized);
    const token = localStorage.getItem('nexus-token');
    if (!token) {
      setLoading(false);
    } else {
      api.get('/auth/me')
        .then(({ data }) => setUser(data.user))
        .catch(clearSession)
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener('nexus:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const authenticate = useCallback(async (path, credentials) => {
    const { data } = await api.post(`/auth/${path}`, credentials);
    localStorage.setItem('nexus-token', data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem('nexus-token')) await api.post('/auth/logout');
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(() => ({ user, loading, login: (body) => authenticate('login', body), register: (body) => authenticate('register', body), logout }), [user, loading, authenticate, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
