import React, { useEffect, useMemo, useRef } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  closeNotifications,
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  toggleNotifications,
} from "../../features/notifications/notificationsSlice";

const relativeTime = (value) => {
  if (!value) return "Just now";

  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();

  if (Number.isNaN(diffMs)) return "Just now";

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
};

const prettyType = (value) =>
  String(value || "general")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const NotificationBell = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const panelRef = useRef(null);

  const { open, items, unreadCount, loadingList, markingAll, activeItemId } =
    useSelector((state) => state.notifications);

  const token =
    useSelector((state) => state.auth.token) || localStorage.getItem("token");

  useEffect(() => {
    if (!token) return undefined;

    dispatch(fetchUnreadCount());

    const interval = window.setInterval(() => {
      dispatch(fetchUnreadCount());
      if (open) dispatch(fetchNotifications());
    }, 15000);

    const handleFocus = () => {
      dispatch(fetchUnreadCount());
      if (open) dispatch(fetchNotifications());
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [dispatch, open, token]);

  useEffect(() => {
    if (!open) return undefined;

    dispatch(fetchNotifications());

    const handleClickOutside = (event) => {
      if (!panelRef.current?.contains(event.target)) {
        dispatch(closeNotifications());
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        dispatch(closeNotifications());
      }
    };

    document.addEventListener("click", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [dispatch, open]);

  const sortedItems = useMemo(
    () =>
      [...items].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [items],
  );

  const handleToggle = () => {
    dispatch(toggleNotifications());
  };

  const handleMarkOne = (id) => {
    dispatch(markNotificationRead(id));
  };

  const handleOpenNotification = async (item) => {
    try {
      if (!item.isRead) {
        await dispatch(markNotificationRead(item.id)).unwrap();
      }

      dispatch(closeNotifications());

      if (item.link) {
        navigate(item.link);
      }
    } catch {
      // slice already handles state and errors
    }
  };

  const handleMarkAll = () => {
    dispatch(markAllNotificationsRead());
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          handleToggle();
        }}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#1E3A5F] transition hover:bg-slate-50"
        aria-label="Open notifications"
      >
        <Bell size={18} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#FF6D3A] px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-3 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-[#1E3A5F]">
                Notifications
              </div>
              <div className="text-xs text-slate-500">
                {unreadCount} unread
              </div>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleMarkAll();
              }}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#1E3A5F] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300"
            >
              <CheckCheck size={14} />
              {markingAll ? "Marking..." : "Mark all"}
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loadingList ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                Loading notifications...
              </div>
            ) : sortedItems.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-slate-500">
                No notifications yet.
              </div>
            ) : (
              sortedItems.map((item) => (
                <div
                  key={item.id}
                  className={`border-b border-slate-100 px-4 py-3 last:border-b-0 ${
                    item.isRead ? "bg-white" : "bg-orange-50/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800">
                          {item.title || "Notification"}
                        </span>
                        {!item.isRead && (
                          <span className="h-2 w-2 rounded-full bg-[#FF6D3A]" />
                        )}
                      </div>

                      <div className="mt-1 text-sm text-slate-600">
                        {item.message}
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-500">
                          {prettyType(item.type)}
                        </span>
                        <span>{relativeTime(item.createdAt)}</span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {item.link && !item.isRead ? (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleOpenNotification(item);
                          }}
                          disabled={activeItemId === item.id}
                          className="wd-btn-secondary rounded-lg px-3 py-1.5 text-[11px] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {activeItemId === item.id
                            ? "Opening..."
                            : "Open"}
                        </button>
                      ) : !item.isRead ? (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleMarkOne(item.id);
                          }}
                          disabled={activeItemId === item.id}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-[#1E3A5F] hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {activeItemId === item.id ? "..." : "Read"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
