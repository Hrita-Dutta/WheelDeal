import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { logout } from "../auth/authSlice";

const API_BASE = "http://localhost:8080/api";

const getAuthToken = (state) =>
  state.notifications.tokenOverride ||
  state.auth.token ||
  localStorage.getItem("token") ||
  null;

const buildAuthConfig = (state) => {
  const token = getAuthToken(state);

  if (!token) {
    throw new Error("Authentication required");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const fetchUnreadCount = createAsyncThunk(
  "notifications/fetchUnreadCount",
  async (_, { getState, rejectWithValue }) => {
    try {
      const res = await axios.get(
        `${API_BASE}/notifications/unread-count`,
        buildAuthConfig(getState()),
      );

      return res.data.count || 0;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to load unread count",
      );
    }
  },
);

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (_, { getState, rejectWithValue }) => {
    try {
      const res = await axios.get(
        `${API_BASE}/notifications`,
        buildAuthConfig(getState()),
      );

      return res.data.notifications || [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to load notifications",
      );
    }
  },
);

export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",
  async (notificationId, { getState, rejectWithValue }) => {
    try {
      const res = await axios.patch(
        `${API_BASE}/notifications/${notificationId}/read`,
        {},
        buildAuthConfig(getState()),
      );

      const countRes = await axios.get(
        `${API_BASE}/notifications/unread-count`,
        buildAuthConfig(getState()),
      );

      return {
        notification: res.data.notification,
        unreadCount: Number(countRes.data.count || 0),
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to mark notification as read",
      );
    }
  },
);

export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",
  async (_, { getState, rejectWithValue }) => {
    try {
      await axios.patch(
        `${API_BASE}/notifications/read-all/all`,
        {},
        buildAuthConfig(getState()),
      );

      const countRes = await axios.get(
        `${API_BASE}/notifications/unread-count`,
        buildAuthConfig(getState()),
      );

      return Number(countRes.data.count || 0);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message ||
          err.message ||
          "Failed to mark all notifications as read",
      );
    }
  },
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState: {
    items: [],
    unreadCount: 0,
    loadingList: false,
    loadingCount: false,
    open: false,
    error: "",
    actionError: "",
    markingAll: false,
    activeItemId: null,
    tokenOverride: null,
  },
  reducers: {
    openNotifications: (state) => {
      state.open = true;
    },
    closeNotifications: (state) => {
      state.open = false;
    },
    toggleNotifications: (state) => {
      state.open = !state.open;
    },
    clearNotificationsState: (state) => {
      state.items = [];
      state.unreadCount = 0;
      state.loadingList = false;
      state.loadingCount = false;
      state.open = false;
      state.error = "";
      state.actionError = "";
      state.markingAll = false;
      state.activeItemId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, (state) => {
        state.items = [];
        state.unreadCount = 0;
        state.loadingList = false;
        state.loadingCount = false;
        state.open = false;
        state.error = "";
        state.actionError = "";
        state.markingAll = false;
        state.activeItemId = null;
      })
      .addCase(fetchUnreadCount.pending, (state) => {
        state.loadingCount = true;
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.loadingCount = false;
        state.unreadCount = Number(action.payload || 0);
      })
      .addCase(fetchUnreadCount.rejected, (state, action) => {
        state.loadingCount = false;
        state.error = action.payload || "Failed to load unread count";
      })
      .addCase(fetchNotifications.pending, (state) => {
        state.loadingList = true;
        state.error = "";
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loadingList = false;
        state.items = action.payload;
        state.unreadCount = action.payload.filter((item) => !item.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loadingList = false;
        state.error = action.payload || "Failed to load notifications";
      })
      .addCase(markNotificationRead.pending, (state, action) => {
        state.activeItemId = action.meta.arg;
        state.actionError = "";
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const updated = action.payload.notification;
        const nextItems = state.items.map((item) =>
          item.id === updated.id ? { ...item, ...updated, isRead: true } : item,
        );

        state.activeItemId = null;
        state.items = nextItems;
        state.unreadCount = Number(
          action.payload.unreadCount ??
            nextItems.filter((item) => !item.isRead).length,
        );
      })
      .addCase(markNotificationRead.rejected, (state, action) => {
        state.activeItemId = null;
        state.actionError =
          action.payload || "Failed to mark notification as read";
      })
      .addCase(markAllNotificationsRead.pending, (state) => {
        state.markingAll = true;
        state.actionError = "";
      })
      .addCase(markAllNotificationsRead.fulfilled, (state, action) => {
        state.markingAll = false;
        state.items = state.items.map((item) => ({ ...item, isRead: true }));
        state.unreadCount = Number(action.payload || 0);
      })
      .addCase(markAllNotificationsRead.rejected, (state, action) => {
        state.markingAll = false;
        state.actionError =
          action.payload || "Failed to mark all notifications as read";
      });
  },
});

export const {
  openNotifications,
  closeNotifications,
  toggleNotifications,
  clearNotificationsState,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
