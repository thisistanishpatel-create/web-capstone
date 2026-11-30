import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('tm_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('tm_token'));

  const logout = useCallback(() => {
    localStorage.removeItem('tm_token');
    setToken(null); setUser(null);
  }, []);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api('/auth/me', { token })
      .then((d) => setUser(d.user))
      .catch(logout)
      .finally(() => setLoading(false));
  }, [token, logout]);

  const authenticate = async (path, body) => {
    const d = await api(path, { method: 'POST', body });
    localStorage.setItem('tm_token', d.token);
    setToken(d.token); setUser(d.user);
    return d.user;
  };

  const value = {
    user, token, loading, logout,
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: (form) => authenticate('/auth/register', form)
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
