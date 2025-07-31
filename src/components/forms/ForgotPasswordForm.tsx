import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Link } from "react-router-dom";
import { Mail, AlertCircle, ArrowLeft } from "lucide-react";
import { useForgotPasswordMutation } from "../../store/api/apiSlice";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Card from "../ui/Card";

// Validation schema for email
const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .email("Please enter a valid email address")
    .required("Email is required"),
});

type ForgotPasswordFormData = yup.InferType<typeof forgotPasswordSchema>;

interface ForgotPasswordFormProps {
  onSuccess?: (email: string) => void;
  showTitle?: boolean;
  variant?: "default" | "modal" | "embedded";
  className?: string;
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onSuccess,
  showTitle = true,
  variant = "default",
  className,
}) => {
  const [forgotPassword, { isLoading, error, isError }] =
    useForgotPasswordMutation();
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
          // Fallback for different status codes
          switch (error.status) {
            case 404:
              errorMessage = "Email address not found in our records";
              break;
            case 429:
              errorMessage = "Too many requests. Please try again later.";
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
  } = useForm<ForgotPasswordFormData>({
    resolver: yupResolver(forgotPasswordSchema) as any,
    mode: "onChange",
  });

  const watchedFields = watch();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      setServerError(null);

      await forgotPassword({
        email: data.email,
      }).unwrap();

      // If successful, call onSuccess with the email
      if (onSuccess) {
        onSuccess(data.email);
      }
    } catch (err: any) {
      console.error("Forgot password error:", err);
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
          <h2 className="text-4xl font-semibold text-gray-900 dark:text-white mb-2 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent animate-fadeIn">
            Forgot Password?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 animate-slideUp stagger-1">
            Enter your email address and we'll send you an OTP to reset your
            password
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
        {/* Email Field */}
        <Input
          label="Email Address"
          type="email"
          leftIcon={<Mail className="h-4 w-4" />}
          placeholder="Enter your registered email address"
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

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth={true}
          disabled={!isValid || isLoading}
          loading={isLoading}
          animated={true}
          animationDelay={300}
          ripple={true}
          className="gpu-accelerated"
        >
          {isLoading ? "Sending OTP..." : "Send OTP"}
        </Button>
      </form>

      {/* Back to Login Link */}
      <div
        className={`text-center transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-4`}
      >
        <Link
          to="/login"
          className="inline-flex items-center text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 transition-all duration-200 hover:underline hover:scale-105 interactive-element"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Sign In
        </Link>
      </div>

      {/* Help Text */}
      <div
        className={`bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-5`}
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
            <p className="text-blue-700 dark:text-blue-400 font-medium mb-1">
              What happens next?
            </p>
            <ul className="text-blue-600 dark:text-blue-400 space-y-1">
              <li>• We'll send a 6-digit OTP to your email address</li>
              <li>• Enter the OTP on the next screen</li>
              <li>• Create your new password</li>
              <li>• Sign in with your new credentials</li>
            </ul>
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

export default ForgotPasswordForm;
