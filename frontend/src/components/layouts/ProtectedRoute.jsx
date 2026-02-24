import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles }) => {
  const token = useSelector((state) => state.auth.token);

  //  store role in localStorage OR read from redux
  const role = useSelector((state) => state.auth.user?.role); // "admin" | "owner" | "customer"

  // 1) not logged in
  if (!token) return <Navigate to="/login" replace />;

  // 2) role check (only if allowedRoles is provided)
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
