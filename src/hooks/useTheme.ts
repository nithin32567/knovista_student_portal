import { useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import { RootState, AppDispatch } from "../store/store";
import {
  toggleTheme,
  setTheme,
  setThemePreference,
  setSystemPreference,
  initializeTheme,
} from "../store/slices/themeSlice";

export const useTheme = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { isDarkMode, systemPreference, userPreference } = useSelector(
    (state: RootState) => state.theme
  );

  // Initialize theme on first load
  useEffect(() => {
    dispatch(initializeTheme());
  }, [dispatch]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      dispatch(setSystemPreference(e.matches ? "dark" : "light"));
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, [dispatch]);

  // Toggle between light and dark mode
  const toggle = () => {
    dispatch(toggleTheme());
  };

  // Set specific theme
  const setDarkMode = (dark: boolean) => {
    dispatch(setTheme(dark));
  };

  // Set theme preference (light, dark, or system)
  const setPreference = (preference: "light" | "dark" | "system") => {
    dispatch(setThemePreference(preference));
  };

  // Set to light mode
  const setLightMode = () => {
    setDarkMode(false);
  };

  // Set to dark mode
  const setDarkModeOn = () => {
    setDarkMode(true);
  };

  // Follow system preference
  const followSystem = () => {
    setPreference("system");
  };

  // Get theme class for Tailwind
  const getThemeClass = () => {
    return isDarkMode ? "dark" : "";
  };

  // Get theme value as string
  const getTheme = () => {
    return isDarkMode ? "dark" : "light";
  };

  // Check if currently following system preference
  const isFollowingSystem = () => {
    return userPreference === "system";
  };

  // Get opposite theme
  const getOppositeTheme = () => {
    return isDarkMode ? "light" : "dark";
  };

  // Apply theme to specific element
  const applyThemeToElement = (element: HTMLElement) => {
    if (isDarkMode) {
      element.classList.add("dark");
    } else {
      element.classList.remove("dark");
    }
  };

  // Get CSS custom properties for current theme
  const getThemeVariables = () => {
    return {
      "--color-primary": isDarkMode ? "#6366f1" : "#2E04C4",
      "--color-secondary": isDarkMode ? "#f59e0b" : "#FFA01C",
      "--color-background": isDarkMode ? "#111827" : "#ffffff",
      "--color-foreground": isDarkMode ? "#f9fafb" : "#111827",
      "--color-muted": isDarkMode ? "#374151" : "#6b7280",
      "--color-border": isDarkMode ? "#374151" : "#d1d5db",
    };
  };

  // Set CSS custom properties on document
  const applyCSSVariables = () => {
    const variables = getThemeVariables();
    const root = document.documentElement;

    Object.entries(variables).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
  };

  // Get theme-aware colors for components
  const getColors = () => {
    return {
      primary: {
        50: isDarkMode ? "#eef2ff" : "#eef2ff",
        100: isDarkMode ? "#e0e7ff" : "#e0e7ff",
        500: isDarkMode ? "#6366f1" : "#2E04C4",
        600: isDarkMode ? "#5b21b6" : "#1e1b4b",
        900: isDarkMode ? "#312e81" : "#1e1b4b",
      },
      secondary: {
        500: isDarkMode ? "#f59e0b" : "#FFA01C",
        600: isDarkMode ? "#d97706" : "#ea580c",
      },
      gray: {
        50: isDarkMode ? "#f9fafb" : "#f9fafb",
        100: isDarkMode ? "#f3f4f6" : "#f3f4f6",
        200: isDarkMode ? "#e5e7eb" : "#e5e7eb",
        300: isDarkMode ? "#d1d5db" : "#d1d5db",
        400: isDarkMode ? "#9ca3af" : "#9ca3af",
        500: isDarkMode ? "#6b7280" : "#6b7280",
        600: isDarkMode ? "#4b5563" : "#4b5563",
        700: isDarkMode ? "#374151" : "#374151",
        800: isDarkMode ? "#1f2937" : "#1f2937",
        900: isDarkMode ? "#111827" : "#111827",
      },
    };
  };

  // Get theme icon
  const getThemeIcon = () => {
    if (userPreference === "system") {
      return "💻"; // Computer/monitor icon
    }
    return isDarkMode ? "🌙" : "☀️";
  };

  // Get theme label
  const getThemeLabel = () => {
    if (userPreference === "system") {
      return `System (${systemPreference})`;
    }
    return isDarkMode ? "Dark" : "Light";
  };

  // Persist theme to localStorage manually (if needed)
  const persistTheme = () => {
    localStorage.setItem("knovista-theme-preference", userPreference);
  };

  // Load theme from localStorage manually (if needed)
  const loadPersistedTheme = () => {
    const saved = localStorage.getItem("knovista-theme-preference") as
      | "light"
      | "dark"
      | "system"
      | null;
    if (saved) {
      setPreference(saved);
    }
  };

  return {
    // State
    isDarkMode,
    systemPreference,
    userPreference,

    // Actions
    toggle,
    setDarkMode,
    setLightMode,
    setDarkModeOn,
    setPreference,
    followSystem,

    // Utilities
    getTheme,
    getThemeClass,
    getOppositeTheme,
    isFollowingSystem,
    getThemeIcon,
    getThemeLabel,
    getColors,
    getThemeVariables,

    // Advanced
    applyThemeToElement,
    applyCSSVariables,
    persistTheme,
    loadPersistedTheme,
  };
};
