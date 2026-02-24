import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Car,
  Calendar,
  DollarSign,
  Star,
  Bell,
  User,
  Settings,
  LogOut,
  PlusCircle,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { logout } from "../../../features/auth/authSlice";

const linkClass = ({ isActive }) =>
  `block w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
    isActive ? "bg-white text-[#FF6D3A]" : "text-gray-400 hover:bg-[#112237]"
  }`;

const OwnerSidebar = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    nav("/login");
  };

  return (
    <div className="w-56 bg-[#1E3A5F] min-h-screen p-4 flex flex-col">
      {/* Logo */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          <span className="text-white">Owner</span>
          <span className="text-[#FF6D3A]">Panel</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1">
        <NavLink to="/owner/dashboard" className={linkClass}>
          <Home size={18} />
          <span className="text-sm font-medium">Dashboard</span>
        </NavLink>

        <NavLink to="/owner/vehicles" className={linkClass}>
          <Car size={18} />
          <span className="text-sm font-medium">My Vehicles</span>
        </NavLink>

        <NavLink to="/owner/vehicles/add" className={linkClass}>
          <PlusCircle size={18} />
          <span className="text-sm font-medium">Add Vehicle</span>
        </NavLink>

        <NavLink to="/owner/bookings" className={linkClass}>
          <Calendar size={18} />
          <span className="text-sm font-medium">Bookings</span>
        </NavLink>

        <NavLink to="/owner/earnings" className={linkClass}>
          <DollarSign size={18} />
          <span className="text-sm font-medium">Earnings</span>
        </NavLink>

        <NavLink to="/owner/reviews" className={linkClass}>
          <Star size={18} />
          <span className="text-sm font-medium">Reviews</span>
        </NavLink>

        <NavLink to="/owner/notifications" className={linkClass}>
          <Bell size={18} />
          <span className="text-sm font-medium">Notifications</span>
        </NavLink>

        <NavLink to="/owner/profile" className={linkClass}>
          <User size={18} />
          <span className="text-sm font-medium">Profile</span>
        </NavLink>

        <NavLink to="/owner/settings" className={linkClass}>
          <Settings size={18} />
          <span className="text-sm font-medium">Settings</span>
        </NavLink>
      </nav>

      {/* Logout */}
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

export default OwnerSidebar;
