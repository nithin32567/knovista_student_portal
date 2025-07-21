import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, AlertCircle } from "lucide-react";
import type { RootState } from "../../store/store";
import type { AppDispatch } from "../../store/store";
import {
  loginStart,
  loginSuccess,
  loginFailure,
} from "../../store/slices/authSlice";
import Button from "../ui/Button"; // Your enhanced Button component
import Input from "../ui/Input"; // Your enhanced Input component
import Card from "../ui/Card";

// Validation schema
const loginSchema = yup.object({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  rememberMe: yup.boolean(),
});

type LoginFormData = yup.InferType<typeof loginSchema>;

interface LoginFormProps {
  onSuccess?: () => void;
  redirectTo?: string;
  showTitle?: boolean;
  variant?: "default" | "modal" | "embedded";
  className?: string;
}

const LoginForm: React.FC<LoginFormProps> = ({
  onSuccess,
  redirectTo = "/dashboard",
  showTitle = true,
  variant = "default",
  className,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading } = useSelector((state: RootState) => state.auth);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setError,
    watch,
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema) as any,
    mode: "onChange",
  });

  // Watch form values for real-time validation feedback
  const watchedFields = watch();

  const onSubmit = async (_data: LoginFormData) => {
    try {
      setServerError(null);
      dispatch(loginStart());

      // Simulate API call - replace with actual authentication service
      const response: any = {
        success: 200,
        user: {
          id: "1",
          email: "prabinkumar1999@outlook.com",
          name: "Prabin Kumar Pradeep",
          role: "student",
        },
        token: "2233444555",
      };

      // Add slight delay to show loading animation
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (response.success) {
        dispatch(
          loginSuccess({
            user: response.user,
            token: response.token,
          })
        );

        // Handle success
        if (onSuccess) {
          onSuccess();
        } else {
          navigate(redirectTo);
        }
      } else {
        throw new Error(response.error || "Login failed");
      }
    } catch (error: any) {
      dispatch(loginFailure("test"));

      // Handle different types of errors
      if (error.message === "Invalid credentials") {
        setError("email", { message: "Invalid email or password" });
        setError("password", { message: "Invalid email or password" });
      } else if (error.message === "Account not verified") {
        setServerError("Please verify your email address before logging in.");
      } else if (error.message === "Account suspended") {
        setServerError(
          "Your account has been suspended. Please contact support."
        );
      } else {
        setServerError(
          error.message || "An unexpected error occurred. Please try again."
        );
      }
    }
  };

  const formContent = (
    <div
      className={`space-y-6 transform transition-all duration-700 ease-out ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
    >
      {/* Title */}
      {showTitle && (
        <div
          className={`text-center transform transition-all duration-500 ease-out ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <h2 className="text-4xl font-semibold text-gray-900 dark:text-white mb-2 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent animate-fadeIn">
            Welcome Back
          </h2>
          <p className="text-gray-600 dark:text-gray-400 animate-slideUp stagger-1">
            Sign in to your account to continue learning
          </p>
        </div>
      )}

      {/* Server Error */}
      {serverError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 animate-slideDown">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-3 animate-bounce" />
            <p className="text-sm text-red-700 dark:text-red-400">
              {serverError}
            </p>
          </div>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field - Using Enhanced Input */}
        <Input
          label="Email Address"
          type="email"
          leftIcon={<User className="h-4 w-4" />}
          placeholder="Enter your email"
          error={errors.email?.message as string}
          success={
            (!errors.email &&
              watchedFields.email &&
              watchedFields.email.length > 0) as boolean
          }
          animated={true}
          animationDelay={200}
          {...register("email")}
        />

        {/* Password Field - Using Enhanced Input */}
        <Input
          label="Password"
          type="password"
          leftIcon={<Lock className="h-4 w-4" />}
          placeholder="Enter your password"
          showPasswordToggle={true}
          error={errors.password?.message as string}
          success={
            (!errors.password &&
              watchedFields.password &&
              watchedFields.password.length >= 6) as boolean
          }
          animated={true}
          animationDelay={300}
          {...register("password")}
        />

        {/* Remember Me & Forgot Password */}
        <div
          className={`flex items-center justify-between transform transition-all duration-500 ease-out ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          } stagger-4`}
        >
          <div className="flex items-center group">
            <input
              type="checkbox"
              id="rememberMe"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded transition-all duration-200 hover:scale-110 enhanced-focus"
              {...register("rememberMe")}
            />
            <label
              htmlFor="rememberMe"
              className="ml-2 block text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200 cursor-pointer"
            >
              Remember me
            </label>
          </div>
          <Link
            to="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 transition-all duration-200 hover:underline hover:scale-105 interactive-element"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit Button - Using Enhanced Button */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth={true}
          disabled={!isValid || loading}
          loading={loading}
          animated={true}
          animationDelay={500}
          ripple={true}
          className="gpu-accelerated"
        >
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      {/* Register Link */}
      <div
        className={`text-center transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-6`}
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 transition-all duration-200 hover:underline hover:scale-105 interactive-element"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );

  // Render based on variant
  if (variant === "modal" || variant === "embedded") {
    return <div className={className}>{formContent}</div>;
  }

  return <Card className={`max-w-md mx-auto ${className}`}>{formContent}</Card>;
};

export default LoginForm;
