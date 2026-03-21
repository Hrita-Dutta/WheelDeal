import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Calendar,
  Heart,
  List,
  CreditCard,
  Bell,
  User,
  Settings,
  HelpCircle,
  LogOut,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { logout } from "../../../features/auth/authSlice";

const linkClass = ({ isActive }) =>
  `block w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
    isActive ? "bg-white text-[#FF6D3A]" : "text-gray-400 hover:bg-[#112237]"
  }`;

const CustomerSidebar = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    nav("/login");
  };

  return (
    <div className="w-56 bg-[#1E3A5F] min-h-screen p-4 flex flex-col">
      <div className="mb-8">
        <NavLink to="/" className="text-2xl font-bold">
          <span className="text-white">Customer</span>
          <span className="text-[#FF6D3A]">Panel</span>
        </NavLink>
      </div>

      <nav className="flex-1">
        <NavLink to="/customer/dashboard" className={linkClass}>
          <Home size={18} />
          <span className="text-sm font-medium">Dashboard</span>
        </NavLink>

        <NavLink to="/bookings" className={linkClass}>
          <Calendar size={18} />
          <span className="text-sm font-medium">My Bookings</span>
        </NavLink>

        <NavLink to="/customer/favorites" className={linkClass}>
          <Heart size={18} />
          <span className="text-sm font-medium">Favorites</span>
        </NavLink>

        <NavLink to="/vehicles" className={linkClass}>
          <List size={18} />
          <span className="text-sm font-medium">Browse Vehicles</span>
        </NavLink>

        <NavLink to="/customer/payments" className={linkClass}>
          <CreditCard size={18} />
          <span className="text-sm font-medium">Payments</span>
        </NavLink>

        <NavLink to="/customer/notifications" className={linkClass}>
          <Bell size={18} />
          <span className="text-sm font-medium">Notifications</span>
        </NavLink>

        <NavLink to="/customer/profile" className={linkClass}>
          <User size={18} />
          <span className="text-sm font-medium">Profile</span>
        </NavLink>

        <NavLink to="/customer/settings" className={linkClass}>
          <Settings size={18} />
          <span className="text-sm font-medium">Settings</span>
        </NavLink>

        <NavLink to="/customer/help" className={linkClass}>
          <HelpCircle size={18} />
          <span className="text-sm font-medium">Help</span>
        </NavLink>
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
      >
        <LogOut size={18} />
        <span className="text-sm font-medium">Logout</span>
      </button>
    </div>
  );
};

export default CustomerSidebar;
