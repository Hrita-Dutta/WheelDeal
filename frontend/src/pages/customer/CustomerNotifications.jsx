import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Bell, CheckCheck } from "lucide-react";
import { showSuccess, showError } from "../../utils/toast";

const API_BASE = "http://localhost:8080/api";

const CustomerNotifications = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [markingId, setMarkingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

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
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchNotifications();
  }, [token]);

  const unreadCount = useMemo(() => {
    return notifications.filter((item) => !item.isRead).length;
  }, [notifications]);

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

      showSuccess("Notification marked as read");
    } catch (err) {
      showError(err.response?.data?.message || "Failed to mark as read");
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

      showSuccess("All notifications marked as read");
    } catch (err) {
      showError(err.response?.data?.message || "Failed to mark all as read");
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          Loading notifications...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            You have {unreadCount} unread notification
            {unreadCount !== 1 ? "s" : ""}
          </p>
        </div>

        {notifications.length > 0 && unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={markingAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <CheckCheck size={16} />
            {markingAll ? "Please wait..." : "Mark all as read"}
          </button>
        )}
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((item) => (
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
                    <h3 className="text-lg font-bold text-slate-800">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2">
                      {item.message}
                    </p>
                    <p className="text-xs text-slate-400 mt-3">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {!item.isRead && (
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
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center text-slate-500">
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerNotifications;
