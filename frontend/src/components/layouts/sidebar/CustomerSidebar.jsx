import React, { useEffect, useState, useCallback } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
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
import axios from "axios";
import { logout } from "../../../features/auth/authSlice";

const API_BASE = "http://localhost:8080/api";

const linkClass = ({ isActive }) =>
  `block w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
    isActive ? "bg-white text-[#FF6D3A]" : "text-gray-400 hover:bg-[#112237]"
  }`;

const CustomerSidebar = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get(`${API_BASE}/notifications/unread-count`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUnreadCount(res.data.count || 0);
    } catch (err) {
      console.log("Failed to fetch unread notification count");
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount, location.pathname]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 10000);

    const handleWindowFocus = () => {
      fetchUnreadCount();
    };

    window.addEventListener("focus", handleWindowFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [fetchUnreadCount]);

  const handleLogout = () => {
    dispatch(logout());
    nav("/login");
  };

  return (
    <div className="w-56 bg-[#1E3A5F] min-h-screen p-4 flex flex-col">
      <div className="mb-8">
        <NavLink to="/customer/dashboard" className="text-2xl font-bold">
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
          <div className="flex items-center justify-between w-full">
            <span className="text-sm font-medium">Notifications</span>

            {unreadCount > 0 && (
              <span className="ml-2 min-w-6 h-6 px-2 flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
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
