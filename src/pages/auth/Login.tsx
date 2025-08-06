import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import LoginForm from "../../components/forms/LoginForm";
import LoginImage from "../../assets/login_background.jpg";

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
            <div
              className={`
              mr-3 flex items-center justify-center
            `}
            >
              <img
                src="https://knovista.in/wp-content/uploads/2025/05/logo.svg"
                alt="Knovista"
                className="h-10 w-auto"
              />
            </div>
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

export default Login;
