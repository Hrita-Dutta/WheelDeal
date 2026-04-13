import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const persistAuthState = (state) => {
  if (state.token) {
    localStorage.setItem("token", state.token);
  } else {
    localStorage.removeItem("token");
  }

  if (state.user) {
    localStorage.setItem("user", JSON.stringify(state.user));
  } else {
    localStorage.removeItem("user");
  }
};

// Async login action
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axios.post(
        "http://localhost:8080/api/auth/login",
        formData,
        // { withCredentials: true },
      );
      console.log(res.data);

      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Login failed");
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: JSON.parse(localStorage.getItem("user")) || null,
    token: localStorage.getItem("token") || null,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      persistAuthState(state);
    },
    updateCurrentUser: (state, action) => {
      if (!state.user) return;

      state.user = {
        ...state.user,
        ...action.payload,
        userId:
          action.payload.userId ||
          action.payload.id?.toString() ||
          state.user.userId,
      };

      persistAuthState(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;

        state.user = {
          userId: action.payload.userId,
          firstName: action.payload.firstName,
          lastName: action.payload.lastName,
          email: action.payload.email,
          image: action.payload.image || null,
          role: action.payload.role,
          status: action.payload.status,
        };

        persistAuthState(state);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, updateCurrentUser } = authSlice.actions;
export default authSlice.reducer;
