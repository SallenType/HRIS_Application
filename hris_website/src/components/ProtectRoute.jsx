// src/components/ProtectRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";

function ProtectRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Belum login → ke halaman login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Role tidak sesuai → ke halaman unauthorized
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default ProtectRoute;
