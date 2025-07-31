import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Lock,
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useResetPasswordMutation } from "../../store/api/apiSlice";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Card from "../ui/Card";

// Validation schema for password reset
const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    )
    .required("Password is required"),
  password_confirmation: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

type ResetPasswordFormData = yup.InferType<typeof resetPasswordSchema>;

interface ResetPasswordFormProps {
  email: string;
  otp: string;
  onSuccess?: () => void;
  onBack?: () => void;
  showTitle?: boolean;
  variant?: "default" | "modal" | "embedded";
  className?: string;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  email,
  otp,
  onSuccess,
  onBack,
  showTitle = true,
  variant = "default",
  className,
}) => {
  const [resetPassword, { isLoading, error, isError }] =
    useResetPasswordMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
          // Fallback for different status codes
          switch (error.status) {
            case 400:
              errorMessage =
                "Invalid or expired OTP. Please request a new one.";
              break;
            case 422:
              errorMessage = "Password does not meet security requirements.";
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
    watch,
  } = useForm<ResetPasswordFormData>({
    resolver: yupResolver(resetPasswordSchema) as any,
    mode: "onChange",
  });

  const watchedFields = watch();

  // Password strength indicator
  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: "", color: "" };

    let strength = 0;
    const checks = [
      password.length >= 8,
      /[a-z]/.test(password),
      /[A-Z]/.test(password),
      /\d/.test(password),
      /[!@#$%^&*(),.?":{}|<>]/.test(password),
    ];

    strength = checks.filter(Boolean).length;

    if (strength <= 2)
      return { strength, label: "Weak", color: "text-red-600" };
    if (strength <= 3)
      return { strength, label: "Fair", color: "text-yellow-600" };
    if (strength <= 4)
      return { strength, label: "Good", color: "text-blue-600" };
    return { strength, label: "Strong", color: "text-green-600" };
  };

  const passwordStrength = getPasswordStrength(watchedFields.password || "");

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      setServerError(null);

      await resetPassword({
        otp: otp,
        email: email,
        password: data.password,
        password_confirmation: data.password_confirmation,
      } as any).unwrap();

      // If successful, call onSuccess
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error("Reset password error:", err);
      // Error handling is done in the useEffect above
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
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
            <Lock className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-4xl font-semibold text-gray-900 dark:text-white mb-2 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent animate-fadeIn">
            Create New Password
          </h2>
          <p className="text-gray-600 dark:text-gray-400 animate-slideUp stagger-1">
            Choose a strong password to secure your account
          </p>
        </div>
      )}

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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* New Password Field */}
        <div className="space-y-2">
          <Input
            label="New Password"
            type={showPassword ? "text" : "password"}
            leftIcon={<Lock className="h-4 w-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            placeholder="Enter your new password"
            error={errors.password?.message as string}
            success={
              (!errors.password &&
                watchedFields.password &&
                passwordStrength.strength >= 4) as boolean
            }
            animated={true}
            animationDelay={200}
            {...register("password")}
          />

          {/* Password Strength Indicator */}
          {watchedFields.password && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Password Strength:
                </span>
                <span
                  className={`text-xs font-medium ${passwordStrength.color}`}
                >
                  {passwordStrength.label}
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    passwordStrength.strength <= 2
                      ? "bg-red-500"
                      : passwordStrength.strength <= 3
                      ? "bg-yellow-500"
                      : passwordStrength.strength <= 4
                      ? "bg-blue-500"
                      : "bg-green-500"
                  }`}
                  style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Confirm Password Field */}
        <Input
          label="Confirm New Password"
          type={showConfirmPassword ? "text" : "password"}
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          }
          placeholder="Confirm your new password"
          error={errors.password_confirmation?.message as string}
          success={
            (!errors.password_confirmation &&
              watchedFields.password_confirmation &&
              watchedFields.password_confirmation ===
                watchedFields.password) as boolean
          }
          animated={true}
          animationDelay={300}
          {...register("password_confirmation")}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth={true}
          disabled={!isValid || isLoading}
          loading={isLoading}
          animated={true}
          animationDelay={400}
          ripple={true}
          className="gpu-accelerated"
        >
          {isLoading ? "Updating Password..." : "Update Password"}
        </Button>
      </form>

      {/* Back Button */}
      <div
        className={`text-center transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-5`}
      >
        <button
          onClick={onBack}
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-500 dark:text-gray-400 transition-all duration-200 hover:underline hover:scale-105 interactive-element"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to OTP Verification
        </button>
      </div>

      {/* Password Requirements */}
      <div
        className={`bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-6`}
      >
        <div className="flex items-start">
          <svg
            className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3 mt-0.5 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <div className="text-sm">
            <p className="text-blue-700 dark:text-blue-400 font-medium mb-2">
              Password Requirements:
            </p>
            <div className="space-y-1">
              {[
                {
                  check: (watchedFields.password?.length || 0) >= 8,
                  text: "At least 8 characters",
                },
                {
                  check: /[a-z]/.test(watchedFields.password || ""),
                  text: "One lowercase letter",
                },
                {
                  check: /[A-Z]/.test(watchedFields.password || ""),
                  text: "One uppercase letter",
                },
                {
                  check: /\d/.test(watchedFields.password || ""),
                  text: "One number",
                },
                {
                  check: /[!@#$%^&*(),.?":{}|<>]/.test(
                    watchedFields.password || ""
                  ),
                  text: "One special character (recommended)",
                },
              ].map((req, index) => (
                <div key={index} className="flex items-center">
                  {req.check ? (
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mr-2" />
                  ) : (
                    <div className="h-4 w-4 border border-gray-300 dark:border-gray-600 rounded-full mr-2" />
                  )}
                  <span
                    className={`${
                      req.check
                        ? "text-green-700 dark:text-green-400"
                        : "text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {req.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (variant === "modal" || variant === "embedded") {
    return <div className={className}>{formContent}</div>;
  }

  return <Card className={`max-w-md mx-auto ${className}`}>{formContent}</Card>;
};

export default ResetPasswordForm;
