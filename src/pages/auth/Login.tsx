import React from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import LoginForm from "../../components/forms/LoginForm";

const Login: React.FC = () => {
  const { isDarkMode } = useSelector((state: RootState) => state.theme);

  return (
    <div className={clsx("flex h-screen", isDarkMode && "dark")}>
      {/* Left Side - Login Form */}
      <div className="w-full py-6 lg:w-1/2 flex flex-col px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 transition-colors duration-300">
        {/* Logo */}
        <div className="sm:w-full sm:max-w-md mb-8">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center mr-3">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              Knovista
            </span>
          </div>
        </div>

        {/* Login Form */}
        <div className="flex-1 flex flex-col justify-center sm:mx-auto sm:w-full sm:max-w-md">
          <LoginForm
            variant="embedded"
            redirectTo="/dashboard"
            className="space-y-6"
          />
        </div>

        {/* Footer Links */}
        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <div className="flex justify-center space-x-4">
              <a
                href="/privacy"
                className="hover:text-gray-700 dark:hover:text-gray-300"
              >
                Privacy Policy
              </a>
              <span>•</span>
              <a
                href="/terms"
                className="hover:text-gray-700 dark:hover:text-gray-300"
              >
                Terms of Service
              </a>
              <span>•</span>
              <a
                href="/support"
                className="hover:text-gray-700 dark:hover:text-gray-300"
              >
                Support
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 items-center justify-center p-8 m-4 rounded-2xl relative overflow-hidden">
        {/* Background Pattern */}
      </div>
    </div>
  );
};

export default Login;
