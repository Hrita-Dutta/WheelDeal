import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const RoleRedirect = ({ children }) => {
  const user = useSelector((state) => state.auth.user);

  const role =
    user?.role || JSON.parse(localStorage.getItem("user") || "null")?.role;

  if (role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (role === "owner") {
    return <Navigate to="/owner/dashboard" replace />;
  }

  return children;
};

export default RoleRedirect;
