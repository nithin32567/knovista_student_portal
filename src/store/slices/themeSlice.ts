import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface ThemeState {
  isDarkMode: boolean;
  userPreference: "light" | "dark";
}

const initialState: ThemeState = {
  isDarkMode: false,
  userPreference: "light", // Default to light theme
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

    // Set theme preference (light or dark only)
    setThemePreference: (state, action: PayloadAction<"light" | "dark">) => {
      state.userPreference = action.payload;
      state.isDarkMode = action.payload === "dark";

      // Save to localStorage
      localStorage.setItem("knovista-theme-preference", state.userPreference);

      // Apply to document
      if (state.isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    },

    // Initialize theme from localStorage
    initializeTheme: (state) => {
      // Get saved preference
      const savedPreference = localStorage.getItem(
        "knovista-theme-preference"
      ) as "light" | "dark" | null;

      // Set user preference (default to light if no saved preference)
      state.userPreference = savedPreference || "light";
      state.isDarkMode = state.userPreference === "dark";

      // Apply to document
      if (state.isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    },
  },
});

export const { toggleTheme, setTheme, setThemePreference, initializeTheme } =
  themeSlice.actions;

export default themeSlice.reducer;

// Selectors
export const selectTheme = (state: { theme: ThemeState }) => state.theme;
export const selectIsDarkMode = (state: { theme: ThemeState }) =>
  state.theme.isDarkMode;
export const selectThemePreference = (state: { theme: ThemeState }) =>
  state.theme.userPreference;
