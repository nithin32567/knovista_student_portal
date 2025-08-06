import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import ForgotPasswordForm from "../../components/forms/ForgotPasswordForm";
import OTPVerificationForm from "../../components/forms/OTPVerificationForm";
import ResetPasswordForm from "../../components/forms/ResetPasswordForm";
import LoginImage from "../../assets/login_background.jpg";

export type ForgotPasswordStep = "email" | "otp" | "reset" | "success";

const ForgotPassword: React.FC = () => {
  const { isDarkMode } = useSelector((state: RootState) => state.theme);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentStep, setCurrentStep] = useState<ForgotPasswordStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleEmailSubmit = (submittedEmail: string) => {
    setEmail(submittedEmail);
    setCurrentStep("otp");
  };

  const handleOTPSubmit = (submittedOtp: string) => {
    setOtp(submittedOtp);
    setCurrentStep("reset");
  };

  const handlePasswordReset = () => {
    setCurrentStep("success");
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case "email":
        return (
          <ForgotPasswordForm
            onSuccess={handleEmailSubmit}
            variant="embedded"
            className="space-y-6"
          />
        );
      case "otp":
        return (
          <OTPVerificationForm
            email={email}
            onSuccess={handleOTPSubmit}
            onBack={() => setCurrentStep("email")}
            variant="embedded"
            className="space-y-6"
          />
        );
      case "reset":
        return (
          <ResetPasswordForm
            email={email}
            otp={otp}
            onSuccess={handlePasswordReset}
            onBack={() => setCurrentStep("otp")}
            variant="embedded"
            className="space-y-6"
          />
        );
      case "success":
        return (
          <div
            className={`
              text-center space-y-6 transform transition-all duration-700 ease-out
              ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-8 opacity-0"
              }
            `}
          >
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/20">
              <svg
                className="h-8 w-8 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Password Reset Successful
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your password has been successfully reset. You can now sign in
                with your new password.
              </p>
              <button
                onClick={() => (window.location.href = "/login")}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={clsx("flex h-screen overflow-hidden", isDarkMode && "dark")}
    >
      {/* Left Side - Form */}
      <div
        className={`
          w-full py-6 lg:w-1/2 flex flex-col px-4 sm:px-6 lg:px-8 
          bg-white dark:bg-gray-900 transition-all duration-700 ease-out
          transform ${
            isLoaded ? "translate-x-0 opacity-100" : "-translate-x-8 opacity-0"
          }
        `}
      >
        {/* Logo */}
        <div
          className={`
            sm:w-full sm:max-w-md mb-8 transform transition-all duration-500 ease-out
            ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }
          `}
          style={{ transitionDelay: "200ms" }}
        >
          <div className="flex items-center group">
            <div className="mr-3 flex items-center justify-center">
              <img
                src="https://knovista.in/wp-content/uploads/2025/05/logo.svg"
                alt="Knovista"
                className="h-10 w-auto"
              />
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div
          className={`
            flex-1 flex flex-col justify-center sm:mx-auto sm:w-full sm:max-w-md
            transform transition-all duration-600 ease-out
            ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }
          `}
          style={{ transitionDelay: "400ms" }}
        >
          {renderCurrentStep()}
        </div>

        {/* Footer Links */}
        <div
          className={`
            mt-8 sm:mx-auto sm:w-full sm:max-w-md
            transform transition-all duration-500 ease-out
            ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }
          `}
          style={{ transitionDelay: "800ms" }}
        >
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <div className="flex justify-center space-x-4">
              <a
                href="/privacy"
                className="hover:text-gray-700 dark:hover:text-gray-300 transition-all duration-200 hover:scale-105"
              >
                Privacy Policy
              </a>
              <span className="animate-pulse">•</span>
              <a
                href="/terms"
                className="hover:text-gray-700 dark:hover:text-gray-300 transition-all duration-200 hover:scale-105"
              >
                Terms of Service
              </a>
              <span className="animate-pulse">•</span>
              <a
                href="/technical-assistance"
                className="hover:text-gray-700 dark:hover:text-gray-300 transition-all duration-200 hover:scale-105"
              >
                Technical Assistance
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Background Image */}
      <div
        className={`
          hidden lg:flex lg:w-1/2 m-4 rounded-2xl relative overflow-hidden
          transition-all duration-700 ease-out transform
          ${
            isLoaded
              ? "translate-x-0 opacity-100 scale-100"
              : "translate-x-8 opacity-0 scale-95"
          }
        `}
        style={{
          transitionDelay: "300ms",
          backgroundImage: `url(${LoginImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      ></div>
    </div>
  );
};

export default ForgotPassword;
