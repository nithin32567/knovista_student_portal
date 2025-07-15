import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { clsx } from "clsx";
import { Sun, Moon, Monitor } from "lucide-react";
import type { RootState, AppDispatch } from "../../store/store";
import { toggleTheme, setTheme } from "../../store/slices/themeSlice";

interface ThemeToggleProps {
  variant?: "button" | "switch" | "dropdown";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = "button",
  size = "md",
  showLabel = false,
  className,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isDarkMode } = useSelector((state: RootState) => state.theme);
  const [isOpen, setIsOpen] = React.useState(false);

  const handleToggle = () => {
    dispatch(toggleTheme());
  };

  const handleThemeSelect = (theme: "light" | "dark" | "system") => {
    if (theme === "system") {
      // Detect system preference
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      dispatch(setTheme(prefersDark));
    } else {
      dispatch(setTheme(theme === "dark"));
    }
    setIsOpen(false);
  };

  // Size classes
  const sizeClasses = {
    sm: {
      icon: "h-4 w-4",
      padding: "p-1.5",
      text: "text-xs",
    },
    md: {
      icon: "h-5 w-5",
      padding: "p-2",
      text: "text-sm",
    },
    lg: {
      icon: "h-6 w-6",
      padding: "p-3",
      text: "text-base",
    },
  };

  // Button Variant
  if (variant === "button") {
    return (
      <button
        onClick={handleToggle}
        className={clsx(
          "inline-flex items-center justify-center rounded-lg transition-all duration-200",
          "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300",
          "hover:bg-gray-200 dark:hover:bg-gray-700",
          "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2",
          "active:scale-95",
          sizeClasses[size].padding,
          className
        )}
        title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDarkMode ? (
          <Sun
            className={clsx(
              sizeClasses[size].icon,
              "transition-transform duration-200"
            )}
          />
        ) : (
          <Moon
            className={clsx(
              sizeClasses[size].icon,
              "transition-transform duration-200"
            )}
          />
        )}
        {showLabel && (
          <span className={clsx("ml-2", sizeClasses[size].text)}>
            {isDarkMode ? "Light" : "Dark"}
          </span>
        )}
      </button>
    );
  }

  // Switch Variant
  if (variant === "switch") {
    return (
      <div className={clsx("flex items-center", className)}>
        {showLabel && (
          <span
            className={clsx(
              "mr-3 text-gray-700 dark:text-gray-300",
              sizeClasses[size].text
            )}
          >
            Theme
          </span>
        )}
        <button
          onClick={handleToggle}
          className={clsx(
            "relative inline-flex items-center rounded-full transition-colors duration-200",
            "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2",
            isDarkMode ? "bg-primary-600" : "bg-gray-300",
            size === "sm" ? "h-5 w-9" : size === "md" ? "h-6 w-11" : "h-7 w-13"
          )}
          title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          <span
            className={clsx(
              "inline-block rounded-full bg-white shadow-lg transform transition-transform duration-200",
              size === "sm" ? "h-4 w-4" : size === "md" ? "h-5 w-5" : "h-6 w-6",
              isDarkMode
                ? size === "sm"
                  ? "translate-x-4"
                  : size === "md"
                  ? "translate-x-5"
                  : "translate-x-6"
                : "translate-x-0.5"
            )}
          >
            <span className="flex items-center justify-center h-full">
              {isDarkMode ? (
                <Moon
                  className={
                    size === "sm"
                      ? "h-2.5 w-2.5"
                      : size === "md"
                      ? "h-3 w-3"
                      : "h-3.5 w-3.5"
                  }
                />
              ) : (
                <Sun
                  className={
                    size === "sm"
                      ? "h-2.5 w-2.5"
                      : size === "md"
                      ? "h-3 w-3"
                      : "h-3.5 w-3.5"
                  }
                />
              )}
            </span>
          </span>
        </button>
      </div>
    );
  }

  // Dropdown Variant
  if (variant === "dropdown") {
    return (
      <div className={clsx("relative", className)}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={clsx(
            "inline-flex items-center justify-center rounded-lg transition-all duration-200",
            "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300",
            "hover:bg-gray-200 dark:hover:bg-gray-700",
            "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2",
            sizeClasses[size].padding
          )}
          title="Change theme"
        >
          {isDarkMode ? (
            <Moon className={sizeClasses[size].icon} />
          ) : (
            <Sun className={sizeClasses[size].icon} />
          )}
          {showLabel && (
            <span className={clsx("ml-2", sizeClasses[size].text)}>Theme</span>
          )}
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Menu */}
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
              <div className="py-2">
                <button
                  onClick={() => handleThemeSelect("light")}
                  className={clsx(
                    "w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300",
                    "hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors",
                    !isDarkMode &&
                      "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400"
                  )}
                >
                  <Sun className="h-4 w-4 mr-3" />
                  Light Mode
                </button>

                <button
                  onClick={() => handleThemeSelect("dark")}
                  className={clsx(
                    "w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300",
                    "hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors",
                    isDarkMode &&
                      "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400"
                  )}
                >
                  <Moon className="h-4 w-4 mr-3" />
                  Dark Mode
                </button>

                <button
                  onClick={() => handleThemeSelect("system")}
                  className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Monitor className="h-4 w-4 mr-3" />
                  System
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return null;
};

export default ThemeToggle;
