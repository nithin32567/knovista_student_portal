import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { AlertCircle, ArrowLeft, RefreshCw, Mail } from "lucide-react";
import { useForgotPasswordMutation } from "../../store/api/apiSlice";
import Button from "../ui/Button";
import Card from "../ui/Card";

// Validation schema for OTP
const otpSchema = yup.object({
  otp: yup
    .string()
    .matches(/^\d{6}$/, "OTP must be exactly 6 digits")
    .required("OTP is required"),
});

type OTPFormData = yup.InferType<typeof otpSchema>;

interface OTPVerificationFormProps {
  email: string;
  onSuccess?: (otp: string) => void;
  onBack?: () => void;
  showTitle?: boolean;
  variant?: "default" | "modal" | "embedded";
  className?: string;
}

const OTPVerificationForm: React.FC<OTPVerificationFormProps> = ({
  email,
  onSuccess,
  onBack,
  showTitle = true,
  variant = "default",
  className,
}) => {
  const [forgotPassword, { isLoading: isResending }] =
    useForgotPasswordMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer); // cleanup
    } else {
      setCanResend(true);
      return; // explicitly return undefined for consistency
    }
  }, [countdown]);

  // Focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const {
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<OTPFormData>({
    resolver: yupResolver(otpSchema) as any,
    mode: "onChange",
  });

  // Handle OTP input change
  const handleOtpChange = (index: number, value: string) => {
    // Only allow digits
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Update form value
    setValue("otp", newOtp.join(""));

    // Auto-focus next input
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are entered
    if (newOtp.every((digit) => digit !== "") && newOtp.join("").length === 6) {
      handleSubmit(onSubmit)();
    }
  };

  // Handle backspace
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (pastedData.length === 6) {
      const newOtp = pastedData.split("");
      setOtp(newOtp);
      setValue("otp", pastedData);

      // Focus last input
      inputRefs.current[5]?.focus();
    }
  };

  const onSubmit = async (data: OTPFormData) => {
    try {
      setServerError(null);
      setIsVerifying(true);

      // Here you would typically verify the OTP with your API
      // For now, we'll simulate verification and move to next step
      // You might need to add an OTP verification endpoint to your API

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // For demo purposes, accept any 6-digit OTP
      // In real implementation, verify with your backend
      if (data.otp.length === 6) {
        if (onSuccess) {
          onSuccess(data.otp);
        }
      } else {
        setServerError("Invalid OTP. Please try again.");
      }
    } catch (err: any) {
      console.error("OTP verification error:", err);
      setServerError("Failed to verify OTP. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setServerError(null);

      await forgotPassword({ email }).unwrap();

      // Reset countdown
      setCountdown(60);
      setCanResend(false);

      // Clear current OTP
      setOtp(["", "", "", "", "", ""]);
      setValue("otp", "");

      // Focus first input
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      console.error("Resend OTP error:", err);
      setServerError("Failed to resend OTP. Please try again.");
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
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 dark:bg-primary-900/20 mb-4">
            <Mail className="h-8 w-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-4xl font-semibold text-gray-900 dark:text-white mb-2 bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent animate-fadeIn">
            Check Your Email
          </h2>
          <p className="text-gray-600 dark:text-gray-400 animate-slideUp stagger-1">
            We've sent a 6-digit verification code to
          </p>
          <p className="font-semibold text-gray-900 dark:text-white">{email}</p>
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

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* OTP Input Fields */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Enter Verification Code
          </label>

          <div className="flex justify-center space-x-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el) as any}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`
                  w-12 h-12 text-center text-lg font-semibold border rounded-lg
                  bg-white dark:bg-gray-800 
                  border-gray-300 dark:border-gray-600
                  text-gray-900 dark:text-white
                  focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                  transition-all duration-200
                  ${
                    digit
                      ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                      : ""
                  }
                  ${errors.otp ? "border-red-500" : ""}
                `}
                disabled={isVerifying}
              />
            ))}
          </div>

          {errors.otp && (
            <p className="text-sm text-red-600 dark:text-red-400 text-center">
              {errors.otp.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth={true}
          disabled={otp.join("").length !== 6 || isVerifying}
          loading={isVerifying}
          animated={true}
          animationDelay={300}
          ripple={true}
          className="gpu-accelerated"
        >
          {isVerifying ? "Verifying..." : "Verify OTP"}
        </Button>
      </form>

      {/* Resend OTP Section */}
      <div
        className={`text-center transform transition-all duration-500 ease-out ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        } stagger-4`}
      >
        {canResend ? (
          <button
            onClick={handleResendOtp}
            disabled={isResending}
            className="inline-flex items-center text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 transition-all duration-200 hover:underline hover:scale-105 interactive-element disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isResending ? "animate-spin" : ""}`}
            />
            {isResending ? "Resending..." : "Resend OTP"}
          </button>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Resend OTP in {countdown}s
          </p>
        )}
      </div>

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
          Change Email Address
        </button>
      </div>

      {/* Help Text */}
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
            <p className="text-blue-700 dark:text-blue-400 font-medium mb-1">
              Didn't receive the code?
            </p>
            <ul className="text-blue-600 dark:text-blue-400 space-y-1">
              <li>• Check your spam/junk folder</li>
              <li>• Make sure you entered the correct email address</li>
              <li>• Wait a few minutes for the email to arrive</li>
              <li>• Click "Resend OTP" if needed</li>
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

export default OTPVerificationForm;
