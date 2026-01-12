import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, AlertCircle } from "lucide-react";
import type { AppDispatch } from "../../store/store";
import { useLoginMutation } from "../../store/api/apiSlice";
import { loginSuccess } from "../../store/slices/authSlice";
import { useBlockedUser, type BlockedUserData } from "../../contexts/BlockedUserContext";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Card from "../ui/Card";

// Updated validation schema - accepts email OR username
const loginSchema = yup.object({
  login: yup
    .string()
    .required("Email or username is required")
    .test(
      "email-or-username",
      "Please enter a valid email address or username",
      function (value) {
        if (!value) return false;

        // If it contains @, validate as email
        if (value.includes("@")) {
          return yup.string().email().isValidSync(value);
        }

        // Otherwise, validate as username (3+ characters, alphanumeric + underscore)
        return /^[a-zA-Z0-9_]{3,}$/.test(value);
      }
    ),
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
  const { blockUser } = useBlockedUser();

  const [login, { isLoading, error, isError }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);



  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isError && error) {
      let errorMessage = "An unexpected error occurred. Please try again.";

      if ("status" in error && "data" in error) {
        // Handle your API's structured error response
        if (
          error.data &&
          typeof error.data === "object" &&
          "message" in error.data
        ) {
          errorMessage = error.data.message as string;
        } else {
          // Fallback for different status codes if no message provided
          switch (error.status) {
            case 401:
              errorMessage = "Invalid email/username or password";
              break;
            case 403:
              errorMessage = "Access denied. Please contact technical team.";
              break;
            case 422:
              errorMessage =
                "Please verify your email address before logging in.";
              break;
            case 500:
              errorMessage = "Server error. Please try again later.";
              break;
            default:
              errorMessage = `Request failed with status ${error.status}`;
          }
        }
      } else if ("message" in error) {
        errorMessage = error.message;
      }

      setServerError(errorMessage);
    } else {
      setServerError(null);
    }
  }, [isError, error]);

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

  const watchedFields = watch();

  // Helper function to determine input type based on content
  const getInputType = (value: string) => {
    return value && value.includes("@") ? "email" : "text";
  };

  // Helper function for placeholder text
  const getPlaceholder = () => {
    return "Enter your email or username";
  };

  // Helper function for label text
  const getLabel = () => {
    return "Email or Username";
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      setServerError(null);

      const result = await login({
        login: data.login, // This can be email or username
        password: data.password,
        rememberMe: data.rememberMe,
      } as any).unwrap();

      // Transform the response to match your auth slice structure
      const transformedUser = {
        id: result.data.student.id,
        email: result.data.student.email,
        name: `${result.data.student.first_name} ${result.data.student.last_name}`,
        role: "student" as const,
        firstName: result.data.student.first_name,
        lastName: result.data.student.last_name,
        avatar: result.data.student.profile_pic,
        createdAt: result.data.student.created_at,
        lastLogin: result.data.student.last_login_on,
        username: result.data.student.username,
        status: result.data.student.status,
        gender: result.data.student.gender,
        mobile_no: result.data.student.mobile_no,
        date_of_birth: result.data.student.date_of_birth,
      };

      // Use your existing loginSuccess action
      dispatch(
        loginSuccess({
          user: transformedUser,
          token: result.data.token,
          rememberMe: data.rememberMe, // Pass rememberMe for storage handling
          posters: result.data.posters || [],
          intern_type: result.data.intern_type, // THIS IS THE FIX!
        } as any)
      );


      if (onSuccess) {
        onSuccess();
      } else {
        navigate(redirectTo);
      }
    } catch (err: any) {
      console.error("Login error:", err);

      // Check if user is blocked
      if (
        err.data &&
        (err.data.status === "Blocked" || err.data.message?.toLowerCase().includes("blocked"))
      ) {
        const blockedData: BlockedUserData = {
          message: err.data.message || "Your account has been blocked. Please contact support.",
          reason: err.data.data?.reason,
          description: err.data.data?.description,
          blocked_at: err.data.data?.blocked_at,
        };
        blockUser(blockedData);
        return;
      }

      if (
        err.data &&
        (err.data.status === "Expired" || err.data.message?.toLowerCase().includes("expired"))
      ) {
        const blockedData: BlockedUserData = {
          message: err.data.message || "Your courses has been expired.",
          reason: err.data.data?.reason,
          description: err.data.data?.description,
          blocked_at: err.data.data?.blocked_at,
        };
        blockUser(blockedData);
        return;
      }

      // Handle specific cases based on your API response structure
      if (err.status === 401) {
        setError("login", { message: "Invalid email/username or password" });
        setError("password", { message: "Invalid email/username or password" });
      }

      // Additional error handling can be done here if needed
      // The main error display is handled by the useEffect above
    }
  };

  const formContent = (
    <div
      className={`space-y-6 transform transition-all duration-700 ease-out ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
    >
      {showTitle && (
        <div
          className={`text-center transform transition-all duration-500 ease-out ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <h2 className="text-2xl font-semibold text-gray-900 mb-2 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent animate-fadeIn">
            Continue Building Your Future
          </h2>
          <p className="text-gray-600 animate-slideUp stagger-1">
            Log In and Unlock Your Career Path.
          </p>
        </div>
      )}

      {serverError && (
        <div className="bg-red-50/20 border border-red-200 rounded-lg p-4 animate-slideDown">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3 animate-bounce" />
            <p className="text-sm text-red-700">{serverError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email/Username Field */}
        <Input
          label={getLabel()}
          type={getInputType(watchedFields.login || "")}
          leftIcon={<User className="h-4 w-4" />}
          placeholder={getPlaceholder()}
          error={errors.login?.message as string}
          success={
            (!errors.login &&
              watchedFields.login &&
              watchedFields.login.length > 0) as boolean
          }
          animated={true}
          animationDelay={200}
          {...register("login")}
        />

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

        <div
          className={`flex items-center justify-between transform transition-all duration-500 ease-out ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          } stagger-4`}
        >
          <div className="flex items-center group">
            <input
              type="checkbox"
              id="rememberMe"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded transition-all duration-200 hover:scale-110 enhanced-focus"
              {...register("rememberMe")}
            />
            <label
              htmlFor="rememberMe"
              className="ml-2 block text-sm text-gray-700 group-hover:text-primary-600 transition-colors duration-200 cursor-pointer"
            >
              Remember me
            </label>
          </div>
          <Link
            to="/forgot-password"
            className="text-sm text-primary-600 hover:text-primary-500 transition-all duration-200 hover:underline hover:scale-105 interactive-element"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth={true}
          disabled={!isValid || isLoading}
          loading={isLoading}
          animated={true}
          animationDelay={500}
          ripple={true}
          className="gpu-accelerated"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      {/* <div
        className={`text-center transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-6`}
      >
        <p className="text-sm text-gray-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:text-primary-500 transition-all duration-200 hover:underline hover:scale-105 interactive-element"
          >
            Create account
          </Link>
        </p>
      </div> */}
    </div>
  );

  if (variant === "modal" || variant === "embedded") {
    return <div className={className}>{formContent}</div>;
  }

  return <Card className={`max-w-md mx-auto ${className}`}>{formContent}</Card>;
};

export default LoginForm;
