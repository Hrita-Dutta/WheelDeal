import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { showSuccess, showError } from "../../utils/toast";
import {
  CustomerPanelShell,
  CustomerSurface,
} from "../../components/common/CustomerPanelShell";
import DashboardPagination from "../../components/common/DashboardPagination";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 8;

const notifySidebarRefresh = () => {
  window.dispatchEvent(new Event("notifications-updated"));
};

const prettyText = (value) => {
  const s = String(value || "").trim();
  if (!s) return "General";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const CustomerNotifications = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [markingId, setMarkingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await axios.get(`${API_BASE}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications(res.data.notifications || []);
      notifySidebarRefresh();
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetchNotifications();
  }, [token]);

  useEffect(() => {
    if (!token) return undefined;

    const interval = window.setInterval(() => {
      fetchNotifications();
    }, 15000);

    const handleFocus = () => {
      fetchNotifications();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [token]);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => !item.isRead).length;
  }, [notifications]);

  useEffect(() => {
    setCurrentPage(1);
  }, [notifications.length]);

  const totalPages = Math.max(
    1,
    Math.ceil(notifications.length / ITEMS_PER_PAGE),
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedNotifications = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return notifications.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [notifications, currentPage]);

  const handleMarkAsRead = async (id) => {
    try {
      setMarkingId(id);

      await axios.patch(
        `${API_BASE}/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
      );

      notifySidebarRefresh();
      showSuccess("Notification marked as read");
    } catch (err) {
      showError(err.response?.data?.message || "Failed to mark as read");
    } finally {
      setMarkingId(null);
    }
  };

  const handleOpenNotification = async (item) => {
    try {
      if (!item.isRead) {
        setMarkingId(item.id);

        await axios.patch(
          `${API_BASE}/notifications/${item.id}/read`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === item.id
              ? { ...notification, isRead: true }
              : notification,
          ),
        );

        notifySidebarRefresh();
      }

      if (item.link) {
        nav(item.link);
      }
    } catch (err) {
      showError(err.response?.data?.message || "Failed to open notification");
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAll(true);

      await axios.patch(
        `${API_BASE}/notifications/read-all/all`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
        })),
      );

      notifySidebarRefresh();
      showSuccess("All notifications marked as read");
    } catch (err) {
      showError(err.response?.data?.message || "Failed to mark all as read");
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading notifications...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <CustomerPanelShell
      title="Notifications"
      description="Track booking approvals, payment updates, and follow-up actions in one place."
      stats={[
        { label: "Total Alerts", value: notifications.length },
        { label: "Unread", value: unreadCount },
      ]}
      actions={
        notifications.length > 0 && unreadCount > 0 ? (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={markingAll}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/16 disabled:opacity-60"
          >
            <CheckCheck size={16} />
            {markingAll ? "Please wait..." : "Mark all as read"}
          </button>
        ) : null
      }
    >
      <CustomerSurface
        title="Recent Updates"
        description={`You have ${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`}
      >
        <div className="space-y-4 p-6">
          {notifications.length > 0 ? (
            paginatedNotifications.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border shadow-sm p-5 transition ${
                item.isRead
                  ? "bg-white border-slate-200"
                  : "bg-orange-50 border-orange-200"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-1 h-10 w-10 rounded-full flex items-center justify-center ${
                      item.isRead
                        ? "bg-slate-100 text-slate-500"
                        : "bg-orange-100 text-orange-600"
                    }`}
                  >
                    <Bell size={18} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-800">
                        {item.title}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          item.isRead
                            ? "bg-slate-100 text-slate-600"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {prettyText(item.type)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">
                      {item.message}
                    </p>
                    <p className="text-xs text-slate-400 mt-3">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.link && !item.isRead && (
                    <button
                      type="button"
                      onClick={() => handleOpenNotification(item)}
                      disabled={markingId === item.id}
                      className="px-3 py-2 rounded-lg bg-[#1E3A5F] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                    >
                      {markingId === item.id ? "Loading..." : "Open Booking"}
                    </button>
                  )}

                  {!item.isRead && !item.link && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item.id)}
                      disabled={markingId === item.id}
                      className="px-3 py-2 rounded-lg bg-[#1E3A5F] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                    >
                      {markingId === item.id ? "Loading..." : "Mark as read"}
                    </button>
                  )}
                </div>
              </div>
            </div>
            ))
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center text-slate-500">
              No notifications yet.
            </div>
          )}
        </div>
        <DashboardPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={notifications.length}
          pageSize={ITEMS_PER_PAGE}
          itemLabel="notifications"
        />
      </CustomerSurface>
    </CustomerPanelShell>
  );
};

export default CustomerNotifications;
