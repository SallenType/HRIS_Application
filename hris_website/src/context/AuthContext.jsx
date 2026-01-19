import React, { createContext, useState, useEffect } from "react";
import jwtDecode from "jwt-decode";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [profile, setProfile] = useState({
    email: localStorage.getItem("email") || null,
    nip: localStorage.getItem("nip") || null,
    role: localStorage.getItem("role") || null,
  });

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const now = Date.now() / 1000;
        if (decoded.exp < now) {
          logout();
        } else {
          setUser(decoded);
        }
      } catch {
        logout();
      }
    }
  }, [token]);

  const login = (newToken, extraData = {}) => {
    // Simpan token
    localStorage.setItem("token", newToken);
    setToken(newToken);

    // Simpan data user tambahan
    if (extraData.email) localStorage.setItem("email", extraData.email);
    if (extraData.nip) localStorage.setItem("nip", extraData.nip);
    if (extraData.role) localStorage.setItem("role", extraData.role);

    setProfile({
      email: extraData.email || null,
      nip: extraData.nip || null,
      role: extraData.role || null,
    });

    // Decode token untuk dapat data JWT-nya
    const decoded = jwtDecode(newToken);
    setUser(decoded);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("nip");
    localStorage.removeItem("role");
    setToken(null);
    setUser(null);
    setProfile({ email: null, nip: null, role: null });
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ user, token, profile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
