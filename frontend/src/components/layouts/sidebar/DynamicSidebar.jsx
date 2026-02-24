import { useSelector } from "react-redux";
import AdminSidebar from "./AdminSidebar";
import CustomerSidebar from "./CustomerSidebar";
import OwnerSidebar from "./OwnerSidebar";

const DynamicSidebar = () => {
  const role = useSelector((state) => state.auth.user?.role);

  if (role === "admin") return <AdminSidebar />;
  if (role === "owner") return <OwnerSidebar />;
  if (role === "customer") return <CustomerSidebar />;

  // If role/user not loaded yet (or logged out), show nothing or a fallback
  return null;
};

export default DynamicSidebar;
