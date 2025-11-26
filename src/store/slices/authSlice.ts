import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface User {
  id: number; // Changed from string to number to match your API
  email: string;
  name: string;
  role: "student" | "admin" | "instructor";
  firstName?: string;
  lastName?: string;
  avatar?: string;
  createdAt?: string;
  lastLogin?: string;
  username?: string; // Added to match your API
  status?: string; // Added to match your API
  gender?: string; // Added to match your API
  mobile_no?: string; // Added to match your API
  date_of_birth?: string; // Added to match your API
}

interface Poster {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  image: string;
  status: string;
}


interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  rememberMe: boolean;
  isBlocked: boolean;
  blockedMessage: string | null;
  posters: Poster[];
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  rememberMe: false,
  isBlocked: false,
  blockedMessage: null,
  posters: [],
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Login actions
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (
      state,
      action: PayloadAction<{ user: User; token: string; rememberMe?: boolean; posters: Poster[] }>
    ) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.error = null;
      state.rememberMe = action.payload.rememberMe || false;
      state.posters = action.payload.posters;

      // Store in localStorage if remember me is checked
      if (action.payload.rememberMe) {
        localStorage.setItem("knovista-token", action.payload.token);
        localStorage.setItem(
          "knovista-user",
          JSON.stringify(action.payload.user)
        );
      } else {
        sessionStorage.setItem("knovista-token", action.payload.token);
        sessionStorage.setItem(
          "knovista-user",
          JSON.stringify(action.payload.user)
        );
      }
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = action.payload;
    },

    // Register actions
    registerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.error = null;

      // Store in sessionStorage by default for new registrations
      sessionStorage.setItem("knovista-token", action.payload.token);
      sessionStorage.setItem(
        "knovista-user",
        JSON.stringify(action.payload.user)
      );
    },
    registerFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = action.payload;
    },

    // Logout action
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.rememberMe = false;

      // Clear storage
      localStorage.removeItem("knovista-token");
      localStorage.removeItem("knovista-user");
      sessionStorage.removeItem("knovista-token");
      sessionStorage.removeItem("knovista-user");
    },

    // Update user profile
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };

        // Update storage
        const storage = state.rememberMe ? localStorage : sessionStorage;
        storage.setItem("knovista-user", JSON.stringify(state.user));
      }
    },

    // Restore session from storage
    restoreSession: (
      state,
      action: PayloadAction<{ user: User; token: string; rememberMe: boolean }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.rememberMe = action.payload.rememberMe;
    },

    // Clear error
    clearError: (state) => {
      state.error = null;
    },

    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    // Block user action
    blockUser: (state, action: PayloadAction<string>) => {
      state.isBlocked = true;
      state.blockedMessage = action.payload;
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      // Clear storage
      localStorage.removeItem("knovista-token");
      localStorage.removeItem("knovista-user");
      sessionStorage.removeItem("knovista-token");
      sessionStorage.removeItem("knovista-user");
    },

    // Unblock user action
    unblockUser: (state) => {
      state.isBlocked = false;
      state.blockedMessage = null;
    },
    clearPosters(state) {
      state.posters = [];
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  logout,
  updateProfile,
  restoreSession,
  clearError,
  setLoading,
  blockUser,
  unblockUser,
  clearPosters,
} = authSlice.actions;

export default authSlice.reducer;

// Selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.isAuthenticated;
export const selectAuthLoading = (state: { auth: AuthState }) =>
  state.auth.loading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
