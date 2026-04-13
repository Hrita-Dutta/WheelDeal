import React, { useEffect, useState, useCallback } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Heart,
  CreditCard,
  Bell,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { logout } from "../../../features/auth/authSlice";

const API_BASE = "http://localhost:8080/api";

const linkClass = ({ isActive }) =>
  `wd-panel-link ${
    isActive ? "wd-panel-link-active" : ""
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

    const handleNotificationsUpdated = () => {
      fetchUnreadCount();
    };

    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener(
      "notifications-updated",
      handleNotificationsUpdated,
    );

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener(
        "notifications-updated",
        handleNotificationsUpdated,
      );
    };
  }, [fetchUnreadCount]);

  const handleLogout = () => {
    dispatch(logout());
    nav("/login");
  };

  return (
    <div className="wd-panel-sidebar">
      <div className="mb-8">
        <NavLink to="/" className="wd-panel-brand">
          <span className="text-white">Customer</span>
          <span className="text-[var(--wd-accent)]">Panel</span>
        </NavLink>
      </div>

      <nav className="flex-1">
        <NavLink to="/customer/dashboard" className={linkClass}>
          <Home size={18} />
          <span className="text-sm font-medium">Dashboard</span>
        </NavLink>

        <NavLink to="/customer/favorites" className={linkClass}>
          <Heart size={18} />
          <span className="text-sm font-medium">Favorites</span>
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
              <span className="wd-panel-badge ml-2">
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
      </nav>

      <button
        onClick={handleLogout}
        className="wd-panel-logout"
      >
        <LogOut size={18} />
        <span className="text-sm font-medium">Logout</span>
      </button>
    </div>
  );
};

export default CustomerSidebar;
