// store/store.ts
import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import authSlice, { restoreSession } from "./slices/authSlice";
import themeSlice, {
  initializeTheme,
  setSystemPreference,
} from "./slices/themeSlice";
import videoSlice from "./slices/videoSlice"; // New
import courseSlice from "./slices/courseSlice"; // New
import { apiSlice } from "./api/apiSlice";
import { dyntubeApi } from "./api/dyntubeApi"; // New

// Configure the store
export const store = configureStore({
  reducer: {
    auth: authSlice,
    theme: themeSlice,
    video: videoSlice, // New
    course: courseSlice, // New
    [apiSlice.reducerPath]: apiSlice.reducer,
    [dyntubeApi.reducerPath]: dyntubeApi.reducer, // New
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          // Ignore these action types
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/REGISTER",
        ],
      },
    }).concat(apiSlice.middleware, dyntubeApi.middleware), // Updated
  devTools: import.meta.env.DEV, // Fixed for Vite
});

// Setup listeners for refetchOnFocus/refetchOnReconnect behaviors
setupListeners(store.dispatch);

// Initialize app state
const initializeApp = () => {
  // Initialize theme
  store.dispatch(initializeTheme());

  // Listen for system theme changes
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleSystemThemeChange = (e: MediaQueryListEvent) => {
    store.dispatch(setSystemPreference(e.matches ? "dark" : "light"));
  };
  mediaQuery.addEventListener("change", handleSystemThemeChange);

  // Restore auth session from storage
  const restoreAuthSession = () => {
    try {
      // Check localStorage first (remember me)
      let token = localStorage.getItem("knovista-token");
      let userStr = localStorage.getItem("knovista-user");
      let rememberMe = true;

      // If not in localStorage, check sessionStorage
      if (!token) {
        token = sessionStorage.getItem("knovista-token");
        userStr = sessionStorage.getItem("knovista-user");
        rememberMe = false;
      }

      if (token && userStr) {
        const user = JSON.parse(userStr);

        // Validate token (you might want to verify with backend)
        if (user && user.id && user.email) {
          store.dispatch(restoreSession({ user, token, rememberMe }));
        } else {
          // Invalid user data, clear storage
          localStorage.removeItem("knovista-token");
          localStorage.removeItem("knovista-user");
          sessionStorage.removeItem("knovista-token");
          sessionStorage.removeItem("knovista-user");
        }
      }
    } catch (error) {
      console.error("Error restoring auth session:", error);
      // Clear corrupted data
      localStorage.removeItem("knovista-token");
      localStorage.removeItem("knovista-user");
      sessionStorage.removeItem("knovista-token");
      sessionStorage.removeItem("knovista-user");
    }
  };

  restoreAuthSession();

  // Listen for storage changes (for multi-tab sync)
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === "knovista-token" || e.key === "knovista-user") {
      if (e.newValue === null) {
        // Token was removed in another tab, logout
        store.dispatch({ type: "auth/logout" });
      } else if (e.newValue && e.key === "knovista-token") {
        // Token was updated in another tab, restore session
        restoreAuthSession();
      }
    }

    if (e.key === "knovista-theme-preference") {
      // Theme was changed in another tab, reinitialize
      store.dispatch(initializeTheme());
    }
  };

  window.addEventListener("storage", handleStorageChange);

  // Cleanup function
  return () => {
    mediaQuery.removeEventListener("change", handleSystemThemeChange);
    window.removeEventListener("storage", handleStorageChange);
  };
};

// Initialize the app
initializeApp();

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export store instance
export default store;

// Helper function to get current auth state
export const getCurrentUser = () => store.getState().auth.user;
export const getAuthToken = () => store.getState().auth.token;
export const isAuthenticated = () => store.getState().auth.isAuthenticated;

// Helper function to get current theme
export const getCurrentTheme = () =>
  store.getState().theme.isDarkMode ? "dark" : "light";

// Helper functions for video state
export const getCurrentVideo = () => store.getState().video.currentVideoId;
export const getVideoState = () => store.getState().video;
export const getCourseState = () => store.getState().course;

// Middleware for automatic logout on token expiration
const tokenExpirationMiddleware =
  (store: any) => (next: any) => (action: any) => {
    const result = next(action);

    // Check if we received a 401 error from any API call
    // Make sure action.type exists and is a string before calling endsWith
    if (
      action?.type &&
      typeof action.type === "string" &&
      action.type.endsWith("/rejected") &&
      action.payload?.status === 401
    ) {
      // Logout user if token is expired/invalid
      store.dispatch({ type: "auth/logout" });
    }

    return result;
  };

// Add the middleware to the store
store.dispatch = ((originalDispatch) => {
  const wrappedDispatch = tokenExpirationMiddleware(store)(originalDispatch);
  return wrappedDispatch;
})(store.dispatch);
