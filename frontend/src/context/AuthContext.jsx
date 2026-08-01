import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("fiq_token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("fiq_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem("fiq_token", token);
    else localStorage.removeItem("fiq_token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("fiq_user", JSON.stringify(user));
    else localStorage.removeItem("fiq_user");
  }, [user]);

  function login({ token, user }) {
    setToken(token);
    setUser(user);
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
