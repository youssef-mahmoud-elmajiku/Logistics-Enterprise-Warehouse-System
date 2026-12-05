import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('logistics_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { localStorage.removeItem('logistics_user'); }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/login.php', { username, password });
    if (res.data.success) {
      setUser(res.data.user);
      localStorage.setItem('logistics_user', JSON.stringify(res.data.user));
      return res.data.user;
    }
    throw new Error(res.data.message || 'بيانات الدخول غير صحيحة');
  };

  const logout = async () => {
    await api.post('/logout.php').catch(() => {});
    setUser(null);
    localStorage.removeItem('logistics_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
