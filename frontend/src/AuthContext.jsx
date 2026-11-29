import { createContext, useContext, useEffect, useState } from 'react';
import { request } from './api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('hirehub_token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    request('/auth/me', { token }).then(data => setUser(data.user))
      .catch(() => { localStorage.removeItem('hirehub_token'); setToken(''); })
      .finally(() => setLoading(false));
  }, [token]);
  const saveAuth = data => {
    localStorage.setItem('hirehub_token', data.token);
    setToken(data.token); setUser(data.user);
  };
  const login = async (email, password) => saveAuth(await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }));
  const register = async payload => saveAuth(await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }));
  const logout = () => { localStorage.removeItem('hirehub_token'); setToken(''); setUser(null); };
  return <AuthContext.Provider value={{ token, user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
