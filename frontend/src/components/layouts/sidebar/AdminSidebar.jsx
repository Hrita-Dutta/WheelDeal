import React, { useCallback, useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Users,
  Car,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { logout } from "../../../features/auth/authSlice";

const API_BASE = "http://localhost:8080/api";

const linkClass = ({ isActive }) =>
  `wd-panel-link ${
    isActive ? "wd-panel-link-active" : ""
  }`;

const AdminSidebar = () => {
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
      {/* Logo */}
      <div className="mb-8">
        <h1 className="wd-panel-brand">
          <span className="text-white">Admin</span>
          <span className="text-[var(--wd-accent)]">Panel</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1">
        <NavLink to="/admin/dashboard" className={linkClass}>
          <Home size={18} />
          <span className="text-sm font-medium">Dashboard</span>
        </NavLink>

        <NavLink to="/admin/users" className={linkClass}>
          <Users size={18} />
          <span className="text-sm font-medium">Users</span>
        </NavLink>

        <NavLink to="/admin/vehicles" className={linkClass}>
          <Car size={18} />
          <span className="text-sm font-medium">Vehicles</span>
        </NavLink>

        <NavLink to="/admin/reviews" className={linkClass}>
          <MessageSquare size={18} />
          <span className="text-sm font-medium">Reviews</span>
        </NavLink>

        <NavLink to="/admin/notifications" className={linkClass}>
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

        <NavLink to="/admin/profile" className={linkClass}>
          <User size={18} />
          <span className="text-sm font-medium">Profile</span>
        </NavLink>

        <NavLink to="/admin/settings" className={linkClass}>
          <Settings size={18} />
          <span className="text-sm font-medium">Settings</span>
        </NavLink>
      </nav>

      {/* Logout */}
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

export default AdminSidebar;
