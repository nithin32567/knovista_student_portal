import React from "react";
import { clsx } from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "xl";
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  animated?: boolean;
  animationDelay?: number;
  ripple?: boolean;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  animated = true,
  animationDelay = 0,
  ripple = true,
  disabled,
  className,
  children,
  onClick,
  ...props
}) => {
  const [isPressed, setIsPressed] = React.useState(false);
  const [ripples, setRipples] = React.useState<
    Array<{ x: number; y: number; id: number }>
  >([]);

  // Handle ripple effect
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (ripple && !disabled && !loading) {
      const button = e.currentTarget;
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const newRipple = { x, y, id: Date.now() };
      setRipples((prev) => [...prev, newRipple]);

      // Remove ripple after animation
      setTimeout(() => {
        setRipples((prev) =>
          prev.filter((ripple) => ripple.id !== newRipple.id)
        );
      }, 600);
    }

    onClick?.(e);
  };

  // Handle press states for better feedback
  const handleMouseDown = () => setIsPressed(true);
  const handleMouseUp = () => setIsPressed(false);
  const handleMouseLeave = () => setIsPressed(false);

  const baseClasses = clsx(
    "relative inline-flex items-center justify-center font-medium",
    "transition-all duration-200 ease-out",
    "focus:outline-none focus:ring-2 focus:ring-offset-2",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    "overflow-hidden", // For ripple effect
    animated && "transform",
    animated && !disabled && !loading && "hover:scale-105 active:scale-95",
    isPressed && animated && "scale-95"
  );

  const variantClasses = {
    primary: clsx(
      "bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-sm",
      "hover:from-primary-700 hover:to-primary-800 hover:shadow-lg",
      "focus:ring-primary-500",
      "active:from-primary-800 active:to-primary-900",
      animated && "hover:shadow-primary-500/25"
    ),
    secondary: clsx(
      "bg-gradient-to-r from-secondary-500 to-secondary-600 text-white shadow-sm",
      "hover:from-secondary-600 hover:to-secondary-700 hover:shadow-lg",
      "focus:ring-secondary-400",
      "active:from-secondary-700 active:to-secondary-800",
      animated && "hover:shadow-secondary-500/25"
    ),
    outline: clsx(
      "border-2 border-primary-600 text-primary-600 bg-transparent",
      "hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-700",
      "focus:ring-primary-500",
      "active:bg-primary-100 dark:active:bg-primary-900/40",
      animated && "hover:shadow-lg"
    ),
    ghost: clsx(
      "text-gray-700 dark:text-gray-300 bg-transparent",
      "hover:bg-gray-100 dark:hover:bg-gray-800",
      "focus:ring-gray-500",
      "active:bg-gray-200 dark:active:bg-gray-700",
      animated && "hover:shadow-md"
    ),
    danger: clsx(
      "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-sm",
      "hover:from-red-700 hover:to-red-800 hover:shadow-lg",
      "focus:ring-red-500",
      "active:from-red-800 active:to-red-900",
      animated && "hover:shadow-red-500/25"
    ),
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm rounded-md",
    md: "px-4 py-2 text-sm rounded-lg",
    lg: "px-6 py-3 text-base rounded-lg",
    xl: "px-8 py-4 text-lg rounded-xl",
  };

  const widthClasses = fullWidth ? "w-full" : "";

  // Animation classes
  const animationClasses = animated
    ? clsx(
        "transform transition-all duration-200 ease-out",
        "opacity-0 translate-y-2 animate-slideIn"
      )
    : "";

  const buttonClasses = clsx(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    widthClasses,
    animationClasses,
    {
      "cursor-not-allowed": loading || disabled,
      "pointer-events-none": loading,
    },
    className
  );

  const iconSizeClasses = {
    sm: "h-4 w-4",
    md: "h-4 w-4",
    lg: "h-5 w-5",
    xl: "h-6 w-6",
  };

  const IconWrapper: React.FC<{
    children: React.ReactNode;
    className?: string;
  }> = ({ children, className: iconClassName }) => (
    <span
      className={clsx(iconSizeClasses[size], "flex-shrink-0", iconClassName)}
    >
      {children}
    </span>
  );

  const LoadingSpinner = () => (
    <IconWrapper className="animate-spin">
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
    </IconWrapper>
  );

  const RippleEffect = () => (
    <>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute bg-white/30 rounded-full animate-ping pointer-events-none"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
            animationDuration: "600ms",
          }}
        />
      ))}
    </>
  );

  return (
    <button
      className={buttonClasses}
      disabled={loading || disabled}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      style={animated ? { animationDelay: `${animationDelay}ms` } : {}}
      {...props}
    >
      {/* Ripple Effect */}
      {ripple && <RippleEffect />}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center">
          <LoadingSpinner />
          {size !== "sm" && (
            <span className={clsx("ml-2 transition-opacity duration-200")}>
              {typeof children === "string" ? "Loading..." : children}
            </span>
          )}
        </div>
      ) : (
        // Normal State
        <div className="flex items-center">
          {leftIcon && (
            <IconWrapper
              className={clsx(
                "transition-transform duration-200",
                animated && "group-hover:scale-110"
              )}
            >
              {leftIcon}
            </IconWrapper>
          )}

          <span
            className={clsx(
              "transition-all duration-200",
              leftIcon && "ml-2",
              rightIcon && "mr-2",
              animated && "group-hover:tracking-wide"
            )}
          >
            {children}
          </span>

          {rightIcon && (
            <IconWrapper
              className={clsx(
                "transition-transform duration-200",
                animated && "group-hover:scale-110"
              )}
            >
              {rightIcon}
            </IconWrapper>
          )}
        </div>
      )}

      {/* Gradient Overlay for Enhanced Effect */}
      {animated && !disabled && !loading && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      )}
    </button>
  );
};

export default Button;
