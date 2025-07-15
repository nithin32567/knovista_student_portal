import React from "react";
import { clsx } from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "xl";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary:
      "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-sm",
    secondary:
      "bg-secondary-500 text-white hover:bg-secondary-600 focus:ring-secondary-400 shadow-sm",
    outline:
      "border-2 border-primary-600 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 focus:ring-primary-500",
    ghost:
      "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:ring-gray-500",
    danger:
      "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm",
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm rounded-md",
    md: "px-4 py-2 text-sm rounded-lg",
    lg: "px-6 py-3 text-base rounded-lg",
    xl: "px-8 py-4 text-lg rounded-xl",
  };

  const widthClasses = fullWidth ? "w-full" : "";

  const buttonClasses = clsx(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    widthClasses,
    {
      "cursor-not-allowed": loading || disabled,
    },
    className
  );

  const iconSizeClasses = {
    sm: "h-4 w-4",
    md: "h-4 w-4",
    lg: "h-5 w-5",
    xl: "h-6 w-6",
  };

  const IconWrapper: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => (
    <span className={clsx(iconSizeClasses[size], "flex-shrink-0")}>
      {children}
    </span>
  );

  const LoadingSpinner = () => (
    <IconWrapper>
      <svg className="animate-spin" fill="none" viewBox="0 0 24 24">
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
    </IconWrapper>
  );

  return (
    <button className={buttonClasses} disabled={loading || disabled} {...props}>
      {loading ? (
        <>
          <LoadingSpinner />
          {size !== "sm" && <span className="ml-2">Loading...</span>}
        </>
      ) : (
        <>
          {leftIcon && (
            <>
              <IconWrapper>{leftIcon}</IconWrapper>
              <span className="ml-2">{children}</span>
            </>
          )}

          {!leftIcon && !rightIcon && children}

          {rightIcon && (
            <>
              <span className="mr-2">{children}</span>
              <IconWrapper>{rightIcon}</IconWrapper>
            </>
          )}
        </>
      )}
    </button>
  );
};

export default Button;
