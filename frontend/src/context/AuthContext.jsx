import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('medislot_user');
    return raw ? JSON.parse(raw) : null;
  });

  const role = user?.role || null;

  const login = (newToken, newUser) => {
    localStorage.setItem('medislot_token', newToken);
    localStorage.setItem('medislot_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
