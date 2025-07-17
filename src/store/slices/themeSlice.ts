import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface ThemeState {
  isDarkMode: boolean;
  systemPreference: "light" | "dark";
  userPreference: "light" | "dark" | "system";
}

const initialState: ThemeState = {
  isDarkMode: false,
  systemPreference: "light",
  userPreference: "system",
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    // Toggle between light and dark mode
    toggleTheme: (state) => {
      state.isDarkMode = !state.isDarkMode;
      state.userPreference = state.isDarkMode ? "dark" : "light";

      // Save to localStorage
      localStorage.setItem("knovista-theme-preference", state.userPreference);

      // Apply to document
      if (state.isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    },

    // Set specific theme
    setTheme: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload;
      state.userPreference = action.payload ? "dark" : "light";

      // Save to localStorage
      localStorage.setItem("knovista-theme-preference", state.userPreference);

      // Apply to document
      if (state.isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    },

    // Set theme preference (light, dark, or system)
    setThemePreference: (
      state,
      action: PayloadAction<"light" | "dark" | "system">
    ) => {
      state.userPreference = action.payload;

      // Calculate actual theme based on preference
      if (action.payload === "system") {
        state.isDarkMode = state.systemPreference === "dark";
      } else {
        state.isDarkMode = action.payload === "dark";
      }

      // Save to localStorage
      localStorage.setItem("knovista-theme-preference", state.userPreference);

      // Apply to document
      if (state.isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    },

    // Update system preference (detected from media query)
    setSystemPreference: (state, action: PayloadAction<"light" | "dark">) => {
      state.systemPreference = action.payload;

      // If user preference is system, update the actual theme
      if (state.userPreference === "system") {
        state.isDarkMode = action.payload === "dark";

        // Apply to document
        if (state.isDarkMode) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    },

    // Initialize theme from localStorage and system preference
    initializeTheme: (state) => {
      // Get saved preference
      const savedPreference = localStorage.getItem(
        "knovista-theme-preference"
      ) as "light" | "dark" | "system" | null;

      // Detect system preference
      const systemPrefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      state.systemPreference = systemPrefersDark ? "dark" : "light";

      // Set user preference
      state.userPreference = savedPreference || "system";

      // Calculate actual theme
      if (state.userPreference === "system") {
        state.isDarkMode = state.systemPreference === "dark";
      } else {
        state.isDarkMode = state.userPreference === "dark";
      }

      // Apply to document
      if (state.isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  setThemePreference,
  setSystemPreference,
  initializeTheme,
} = themeSlice.actions;

export default themeSlice.reducer;

// Selectors
export const selectTheme = (state: { theme: ThemeState }) => state.theme;
export const selectIsDarkMode = (state: { theme: ThemeState }) =>
  state.theme.isDarkMode;
export const selectThemePreference = (state: { theme: ThemeState }) =>
  state.theme.userPreference;
export const selectSystemPreference = (state: { theme: ThemeState }) =>
  state.theme.systemPreference;
