import React, { useState } from "react";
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
import Button from "../ui/Button";
import Input from "../ui/Input";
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

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setError,
    watch,
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    mode: "onChange",
  });

  // Watch form values for real-time validation feedback
  const watchedFields = watch();

  const onSubmit = async (data: LoginFormData) => {
    try {
      setServerError(null);
      dispatch(loginStart());

      // Simulate API call - replace with actual authentication service
      const response = await simulateLogin(data.email, data.password);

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
      dispatch(loginFailure());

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

  // Demo login function - replace with actual API call
  const handleDemoLogin = (role: "student" | "admin") => {
    const demoCredentials = {
      student: { email: "student@demo.com", password: "demo123" },
      admin: { email: "admin@demo.com", password: "demo123" },
    };

    onSubmit({
      ...demoCredentials[role],
      rememberMe: false,
    });
  };

  const formContent = (
    <div className="space-y-6">
      {/* Title */}
      {showTitle && (
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome Back
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Sign in to your account to continue learning
          </p>
        </div>
      )}

      {/* Server Error */}
      {serverError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mr-3" />
            <p className="text-sm text-red-700 dark:text-red-400">
              {serverError}
            </p>
          </div>
        </div>
      )}

      {/* Demo Login Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDemoLogin("student")}
          disabled={loading}
        >
          Demo Student
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleDemoLogin("admin")}
          disabled={loading}
        >
          Demo Admin
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300 dark:border-gray-600" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
            Or continue with
          </span>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Field */}
        <Input
          label="Email Address"
          type="email"
          leftIcon={<User className="h-4 w-4" />}
          placeholder="Enter your email"
          error={errors.email?.message}
          success={
            !errors.email &&
            watchedFields.email &&
            watchedFields.email.length > 0
          }
          {...register("email")}
        />

        {/* Password Field */}
        <Input
          label="Password"
          type="password"
          leftIcon={<Lock className="h-4 w-4" />}
          placeholder="Enter your password"
          showPasswordToggle
          error={errors.password?.message}
          success={
            !errors.password &&
            watchedFields.password &&
            watchedFields.password.length >= 6
          }
          {...register("password")}
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="rememberMe"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded"
              {...register("rememberMe")}
            />
            <label
              htmlFor="rememberMe"
              className="ml-2 block text-sm text-gray-700 dark:text-gray-300"
            >
              Remember me
            </label>
          </div>
          <Link
            to="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          fullWidth
          loading={loading}
          disabled={!isValid || loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      {/* Register Link */}
      <div className="text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
          >
            Create account
          </Link>
        </p>
      </div>

      {/* Social Login (Optional) */}
      <div className="space-y-3">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
              Or sign in with
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" size="sm" disabled>
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google
          </Button>
          <Button variant="outline" size="sm" disabled>
            <svg
              className="h-4 w-4 mr-2"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            Facebook
          </Button>
        </div>
      </div>
    </div>
  );

  // Render based on variant
  if (variant === "modal" || variant === "embedded") {
    return <div className={className}>{formContent}</div>;
  }

  return (
    <Card className={`max-w-md mx-auto ${className}`} size="lg">
      {formContent}
    </Card>
  );
};

// Simulate login API call - replace with actual implementation
async function simulateLogin(email: string, password: string): Promise<any> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Demo accounts
      const demoAccounts = {
        "student@demo.com": { role: "student", name: "John Student" },
        "admin@demo.com": { role: "admin", name: "Jane Admin" },
        "user@example.com": { role: "student", name: "Demo User" },
      };

      const account = demoAccounts[email as keyof typeof demoAccounts];

      if (account && (password === "demo123" || password === "password")) {
        resolve({
          success: true,
          user: {
            id: Math.random().toString(),
            email,
            name: account.name,
            role: account.role,
          },
          token: "demo-jwt-token-" + Math.random(),
        });
      } else if (email === "unverified@example.com") {
        reject(new Error("Account not verified"));
      } else if (email === "suspended@example.com") {
        reject(new Error("Account suspended"));
      } else {
        reject(new Error("Invalid credentials"));
      }
    }, 1000); // Simulate network delay
  });
}

export default LoginForm;
