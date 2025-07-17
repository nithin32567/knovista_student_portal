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
      type: initialType = "text",
      disabled,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [type, setType] = useState(initialType);

    // Handle password visibility toggle
    React.useEffect(() => {
      if (showPasswordToggle && initialType === "password") {
        setType(showPassword ? "text" : "password");
      }
    }, [showPassword, showPasswordToggle, initialType]);

    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const hasError = !!error;
    const hasSuccess = success && !hasError;
    const hasLeftIcon = !!leftIcon;
    const hasRightIcon =
      !!rightIcon ||
      loading ||
      (showPasswordToggle && initialType === "password");

    // Base classes
    const baseClasses =
      "transition-all duration-200 focus:outline-none placeholder-gray-400 dark:placeholder-gray-500";

    // Size classes
    const sizeClasses = {
      sm: "text-sm",
      md: "text-sm",
      lg: "text-base",
    };

    const paddingClasses = {
      sm: clsx(
        hasLeftIcon ? "pl-9" : "pl-3",
        hasRightIcon ? "pr-9" : "pr-3",
        "py-2"
      ),
      md: clsx(
        hasLeftIcon ? "pl-10" : "pl-3",
        hasRightIcon ? "pr-10" : "pr-3",
        "py-3"
      ),
      lg: clsx(
        hasLeftIcon ? "pl-12" : "pl-4",
        hasRightIcon ? "pr-12" : "pr-4",
        "py-4"
      ),
    };

    // Variant classes
    const variantClasses = {
      default: clsx(
        "border rounded-lg bg-white dark:bg-gray-800",
        hasError
          ? "border-red-300 focus:border-red-500 focus:ring-red-500"
          : hasSuccess
          ? "border-green-300 focus:border-green-500 focus:ring-green-500"
          : "border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-primary-500",
        "focus:ring-2 focus:ring-opacity-20"
      ),
      filled: clsx(
        "border-0 rounded-lg",
        hasError
          ? "bg-red-50 dark:bg-red-900/20 focus:ring-red-500"
          : hasSuccess
          ? "bg-green-50 dark:bg-green-900/20 focus:ring-green-500"
          : "bg-gray-100 dark:bg-gray-700 focus:ring-primary-500",
        "focus:ring-2 focus:ring-opacity-20"
      ),
      underlined: clsx(
        "border-0 border-b-2 rounded-none bg-transparent",
        hasError
          ? "border-red-300 focus:border-red-500"
          : hasSuccess
          ? "border-green-300 focus:border-green-500"
          : "border-gray-300 dark:border-gray-600 focus:border-primary-500"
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

    // Render right icon content
    const renderRightIcon = () => {
      if (loading) {
        return (
          <div className={clsx("absolute", iconPositionClasses[size].right)}>
            <div
              className={clsx(
                "animate-spin text-gray-400",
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
              "absolute text-gray-400 hover:text-gray-600 dark:hover:text-gray-300",
              iconPositionClasses[size].right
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
              "absolute text-red-500",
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
              "absolute text-green-500",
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
              "absolute text-gray-400",
              iconPositionClasses[size].right
            )}
          >
            <span className={iconSizeClasses[size]}>{rightIcon}</span>
          </div>
        );
      }

      return null;
    };

    return (
      <div className={fullWidth ? "w-full" : ""}>
        {/* Label */}
        {label && (
          <label
            htmlFor={inputId}
            className={clsx(
              "block text-sm font-medium mb-2",
              hasError
                ? "text-red-700 dark:text-red-400"
                : hasSuccess
                ? "text-green-700 dark:text-green-400"
                : "text-gray-700 dark:text-gray-300"
            )}
          >
            {label}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div
              className={clsx(
                "absolute text-gray-400 pointer-events-none",
                iconPositionClasses[size].left
              )}
            >
              <span className={iconSizeClasses[size]}>{leftIcon}</span>
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            type={type}
            id={inputId}
            disabled={disabled}
            className={inputClasses}
            {...props}
          />

          {/* Right Icon */}
          {renderRightIcon()}
        </div>

        {/* Helper Text or Error Message */}
        {(error || helperText) && (
          <p
            className={clsx(
              "mt-2 text-sm",
              hasError
                ? "text-red-600 dark:text-red-400"
                : hasSuccess
                ? "text-green-600 dark:text-green-400"
                : "text-gray-500 dark:text-gray-400"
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
