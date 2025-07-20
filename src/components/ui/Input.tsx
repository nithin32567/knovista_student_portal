import React, { forwardRef, useState } from "react";
import { clsx } from "clsx";
import { Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";

interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  helperText?: string;
  success?: boolean;
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  variant?: "default" | "filled" | "underlined";
  fullWidth?: boolean;
  showPasswordToggle?: boolean;
  animated?: boolean;
  animationDelay?: number;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      success = false,
      size = "md",
      leftIcon,
      rightIcon,
      loading = false,
      variant = "default",
      fullWidth = true,
      showPasswordToggle = false,
      animated = true,
      animationDelay = 0,
      type: initialType = "text",
      disabled,
      className,
      id,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [type, setType] = useState(initialType);
    const [isFocused, setIsFocused] = useState(false);
    const [hasBeenFocused, setHasBeenFocused] = useState(false);

    // Handle password visibility toggle
    React.useEffect(() => {
      if (showPasswordToggle && initialType === "password") {
        setType(showPassword ? "text" : "password");
      }
    }, [showPassword, showPasswordToggle, initialType]);

    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const hasError = !!error;
    const hasSuccess = success && !hasError && hasBeenFocused;
    const hasLeftIcon = !!leftIcon;
    const hasRightIcon =
      !!rightIcon ||
      loading ||
      (showPasswordToggle && initialType === "password") ||
      hasError ||
      hasSuccess;

    // Handle focus events
    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      setHasBeenFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    // Animation classes
    const animationClasses = animated
      ? "transform transition-all duration-300 ease-out"
      : "";

    const containerAnimationClasses = animated
      ? clsx(
          "transform transition-all duration-500 ease-out",
          "opacity-0 translate-y-2 animate-slideIn"
        )
      : "";

    // Base classes with enhanced animations
    const baseClasses = clsx(
      "transition-all duration-300 ease-out focus:outline-none",
      "placeholder-gray-400 dark:placeholder-gray-500",
      animationClasses,
      isFocused && animated && "scale-[1.01]",
      !disabled && "hover:scale-[1.005]"
    );

    // Size classes
    const sizeClasses = {
      sm: "text-sm",
      md: "text-sm",
      lg: "text-base",
    };

    const paddingClasses = {
      sm: clsx(
        hasLeftIcon ? "pl-9" : "pl-3",
        hasRightIcon ? "pr-10" : "pr-3",
        "py-2"
      ),
      md: clsx(
        hasLeftIcon ? "pl-10" : "pl-3",
        hasRightIcon ? "pr-12" : "pr-3",
        "py-3"
      ),
      lg: clsx(
        hasLeftIcon ? "pl-12" : "pl-4",
        hasRightIcon ? "pr-14" : "pr-4",
        "py-4"
      ),
    };

    // Enhanced variant classes with animations
    const variantClasses = {
      default: clsx(
        "border rounded-lg bg-white dark:bg-gray-800",
        "transition-all duration-300 ease-out",
        hasError
          ? "border-red-300 focus:border-red-500 focus:ring-red-500 bg-red-50 dark:bg-red-900/20 animate-shake"
          : hasSuccess
          ? "border-green-300 focus:border-green-500 focus:ring-green-500 bg-green-50 dark:bg-green-900/20"
          : isFocused
          ? "border-primary-500 ring-2 ring-primary-500/20 shadow-lg"
          : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500",
        "focus:ring-2 focus:ring-opacity-20"
      ),
      filled: clsx(
        "border-0 rounded-lg transition-all duration-300 ease-out",
        hasError
          ? "bg-red-50 dark:bg-red-900/20 focus:ring-red-500 animate-shake"
          : hasSuccess
          ? "bg-green-50 dark:bg-green-900/20 focus:ring-green-500"
          : isFocused
          ? "bg-gray-50 dark:bg-gray-700 ring-2 ring-primary-500/20 shadow-lg"
          : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600",
        "focus:ring-2 focus:ring-opacity-20"
      ),
      underlined: clsx(
        "border-0 border-b-2 rounded-none bg-transparent transition-all duration-300 ease-out",
        hasError
          ? "border-red-300 focus:border-red-500 animate-shake"
          : hasSuccess
          ? "border-green-300 focus:border-green-500"
          : isFocused
          ? "border-primary-500 shadow-sm"
          : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
      ),
    };

    // Text color classes
    const textClasses = clsx(
      "text-gray-900 dark:text-white",
      disabled && "text-gray-400 dark:text-gray-500"
    );

    // Width classes
    const widthClasses = fullWidth ? "w-full" : "";

    // Combine all classes
    const inputClasses = clsx(
      baseClasses,
      sizeClasses[size],
      paddingClasses[size],
      variantClasses[variant],
      textClasses,
      widthClasses,
      disabled && "cursor-not-allowed opacity-60",
      className
    );

    // Icon positioning classes
    const iconPositionClasses = {
      sm: {
        left: "left-3 top-1/2 -translate-y-1/2",
        right: "right-3 top-1/2 -translate-y-1/2",
      },
      md: {
        left: "left-3 top-1/2 -translate-y-1/2",
        right: "right-3 top-1/2 -translate-y-1/2",
      },
      lg: {
        left: "left-4 top-1/2 -translate-y-1/2",
        right: "right-4 top-1/2 -translate-y-1/2",
      },
    };

    const iconSizeClasses = {
      sm: "h-4 w-4",
      md: "h-5 w-5",
      lg: "h-6 w-6",
    };

    // Enhanced icon color classes
    const getIconColorClasses = (isInteractive = false) =>
      clsx(
        "transition-colors duration-200",
        hasError
          ? "text-red-500"
          : hasSuccess
          ? "text-green-500"
          : isFocused
          ? "text-primary-600 dark:text-primary-400"
          : "text-gray-400 dark:text-gray-500",
        isInteractive && "hover:text-gray-600 dark:hover:text-gray-300"
      );

    // Render right icon content
    const renderRightIcon = () => {
      if (loading) {
        return (
          <div className={clsx("absolute", iconPositionClasses[size].right)}>
            <div
              className={clsx(
                "animate-spin",
                getIconColorClasses(),
                iconSizeClasses[size]
              )}
            >
              <svg fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            </div>
          </div>
        );
      }

      if (showPasswordToggle && initialType === "password") {
        return (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={clsx(
              "absolute transition-all duration-200 hover:scale-110 active:scale-95",
              getIconColorClasses(true),
              iconPositionClasses[size].right,
              "focus:outline-none focus:ring-2 focus:ring-primary-500/20 rounded"
            )}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className={iconSizeClasses[size]} />
            ) : (
              <Eye className={iconSizeClasses[size]} />
            )}
          </button>
        );
      }

      if (hasError) {
        return (
          <div
            className={clsx(
              "absolute animate-bounce",
              getIconColorClasses(),
              iconPositionClasses[size].right
            )}
          >
            <AlertCircle className={iconSizeClasses[size]} />
          </div>
        );
      }

      if (hasSuccess) {
        return (
          <div
            className={clsx(
              "absolute animate-pulse",
              getIconColorClasses(),
              iconPositionClasses[size].right
            )}
          >
            <CheckCircle className={iconSizeClasses[size]} />
          </div>
        );
      }

      if (rightIcon) {
        return (
          <div
            className={clsx(
              "absolute",
              getIconColorClasses(),
              iconPositionClasses[size].right
            )}
          >
            <div className={iconSizeClasses[size]}>{rightIcon}</div>
          </div>
        );
      }

      return null;
    };

    return (
      <div
        className={clsx(fullWidth ? "w-full" : "", containerAnimationClasses)}
        style={animated ? { animationDelay: `${animationDelay}ms` } : {}}
      >
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={clsx(
              "block text-sm font-medium mb-2 transition-colors duration-200",
              hasError
                ? "text-red-700 dark:text-red-400"
                : hasSuccess
                ? "text-green-700 dark:text-green-400"
                : isFocused
                ? "text-primary-700 dark:text-primary-400"
                : "text-gray-700 dark:text-gray-300",
              animated && "transform transition-all duration-200",
              isFocused && animated && "scale-105"
            )}
          >
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className="relative group">
          {/* Left Icon */}
          {leftIcon && (
            <div
              className={clsx(
                "absolute pointer-events-none transition-all duration-200 z-10",
                getIconColorClasses(),
                iconPositionClasses[size].left,
                animated && isFocused && "scale-110"
              )}
            >
              <div className={iconSizeClasses[size]}>{leftIcon}</div>
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            type={type}
            id={inputId}
            disabled={disabled}
            className={inputClasses}
            onFocus={handleFocus}
            onBlur={handleBlur}
            {...props}
          />

          {/* Right Icon */}
          {renderRightIcon()}

          {/* Focus ring animation */}
          {animated && isFocused && variant !== "underlined" && (
            <div className="absolute inset-0 rounded-lg ring-2 ring-primary-500/20 animate-pulse pointer-events-none" />
          )}
        </div>

        {/* Helper Text or Error Message */}
        {(error || helperText) && (
          <p
            className={clsx(
              "mt-2 text-sm transition-all duration-300 ease-out",
              hasError
                ? "text-red-600 dark:text-red-400 animate-slideDown"
                : hasSuccess
                ? "text-green-600 dark:text-green-400 animate-slideDown"
                : "text-gray-500 dark:text-gray-400",
              animated && "transform translate-y-0 opacity-100"
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
