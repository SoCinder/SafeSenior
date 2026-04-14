import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { token, user } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === "Senior") return <Navigate to="/Senior" replace />;
    if (user.role === "Caregiver") return <Navigate to="/Caregiver" replace />;
    if (user.role === "Admin") return <Navigate to="/Admin" replace />;
    return <Navigate to="/login" replace />;
  }

  return children;
}
