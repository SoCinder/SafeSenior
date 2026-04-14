import React, { createContext, useContext, useEffect, useState } from "react";
import { setAuthToken, clearAuthToken } from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [avatarKey, setAvatarKey] = useState(Date.now());

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken) setToken(storedToken);
    // inform api wrapper about existing token
    if (storedToken) setAuthToken(storedToken);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        setUser(null);
      }
    }
  }, []);

  const login = (newUser, newToken) => {
    setUser(newUser);
    setToken(newToken);
    setAuthToken(newToken);
    if (newToken) localStorage.setItem("token", newToken);
    if (newUser) localStorage.setItem("user", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    clearAuthToken();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const updateUser = (patch) => {
    setUser((u) => {
      const updated = { ...(u || {}), ...patch };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  };

  const refreshAvatar = () => {
    setAvatarKey(Date.now());
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, avatarKey, refreshAvatar }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
