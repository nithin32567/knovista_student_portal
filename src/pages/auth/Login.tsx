import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import LoginForm from "../../components/forms/LoginForm";

const Login: React.FC = () => {
  const { isDarkMode } = useSelector((state: RootState) => state.theme);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={clsx("flex h-screen overflow-hidden", isDarkMode && "dark")}
    >
      {/* Left Side - Login Form */}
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
          ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
        `}
          style={{ transitionDelay: "200ms" }}
        >
          <div className="flex items-center group">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center mr-3 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:rotate-3">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <span className="text-3xl font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300">
              Knovista
            </span>
          </div>
        </div>

        {/* Login Form */}
        <div
          className={`
          flex-1 flex flex-col justify-center sm:mx-auto sm:w-full sm:max-w-md
          transform transition-all duration-600 ease-out
          ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
        `}
          style={{ transitionDelay: "400ms" }}
        >
          <LoginForm
            variant="embedded"
            redirectTo="/dashboard"
            className="space-y-6"
          />
        </div>

        {/* Footer Links */}
        <div
          className={`
          mt-8 sm:mx-auto sm:w-full sm:max-w-md
          transform transition-all duration-500 ease-out
          ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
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
                href="/support"
                className="hover:text-gray-700 dark:hover:text-gray-300 transition-all duration-200 hover:scale-105"
              >
                Support
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div
        className={`
        hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 
        items-center justify-center p-8 m-4 rounded-2xl relative overflow-hidden
        transition-all duration-700 ease-out transform
        ${
          isLoaded
            ? "translate-x-0 opacity-100 scale-100"
            : "translate-x-8 opacity-0 scale-95"
        }
      `}
        style={{ transitionDelay: "300ms" }}
      ></div>
    </div>
  );
};

export default Login;
