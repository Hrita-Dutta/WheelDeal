import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles }) => {
  const token = localStorage.getItem("token");

  // you can store role in localStorage OR read from redux
  const role = localStorage.getItem("role"); // "admin" | "owner" | "customer"

  // 1) not logged in
  if (!token) return <Navigate to="/login" replace />;

  // 2) role check (only if allowedRoles is provided)
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
