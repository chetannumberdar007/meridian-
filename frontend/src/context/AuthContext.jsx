import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../api.js";

const AuthContext = createContext(null);
const STORAGE_KEY = "meridian_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  // On load (or refresh), if a token is stored, ask the API who it belongs
  // to — this is how the app "recognizes" an already-authenticated user.
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me(token)
      .then(({ user }) => setUser(user))
      .catch(() => {
        // Token expired or invalid — clear it.
        localStorage.removeItem(STORAGE_KEY);
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const applySession = useCallback(({ token, user }) => {
    localStorage.setItem(STORAGE_KEY, token);
    setToken(token);
    setUser(user);
  }, []);

  const register = useCallback(
    async ({ name, email, password }) => {
      const data = await api.register({ name, email, password });
      applySession(data);
      return data.user;
    },
    [applySession]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const data = await api.login({ email, password });
      applySession(data);
      return data.user;
    },
    [applySession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
