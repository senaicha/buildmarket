import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [vendeur, setVendeur] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('bm_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(({ data }) => { setUser(data.user); setVendeur(data.vendeur); })
      .catch(() => { localStorage.removeItem('bm_token'); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, mot_de_passe) => {
    const { data } = await api.post('/auth/login', { email, mot_de_passe });
    localStorage.setItem('bm_token', data.token);
    setUser(data.user);
    if (data.user.role === 'vendeur') {
      const me = await api.get('/auth/me');
      setVendeur(me.data.vendeur);
    }
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('bm_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('bm_token');
    setUser(null);
    setVendeur(null);
    window.location.href = '/login';
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
    setVendeur(data.vendeur);
  };

  return (
    <AuthContext.Provider value={{ user, vendeur, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
