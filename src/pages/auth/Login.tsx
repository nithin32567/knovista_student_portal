import React from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import LoginForm from "../../components/forms/LoginForm";
import ThemeToggle from "../../components/ui/ThemeToggle";

const Login: React.FC = () => {
  const { isDarkMode } = useSelector((state: RootState) => state.theme);

  return (
    <div className={clsx("min-h-screen flex", isDarkMode && "dark")}>
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 transition-colors duration-300">
        {/* Theme Toggle */}
        <div className="absolute top-4 right-4 lg:top-8 lg:right-8">
          <ThemeToggle variant="button" />
        </div>

        {/* Logo */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
          <div className="flex items-center justify-center">
            <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center mr-3">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              Knovista
            </span>
          </div>
          <p className="mt-4 text-center text-gray-600 dark:text-gray-400">
            Your gateway to unlimited learning
          </p>
        </div>

        {/* Login Form */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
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
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 items-center justify-center p-8 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full"></div>
          <div className="absolute top-32 right-20 w-16 h-16 bg-white rounded-full"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-white rounded-full"></div>
          <div className="absolute bottom-40 right-10 w-24 h-24 bg-white rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-white rounded-full"></div>
        </div>

        {/* Content */}
        <div className="relative text-center text-white max-w-lg z-10">
          {/* Illustration */}
          <div className="mb-8">
            <div className="w-48 h-48 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
              <div className="w-32 h-32 bg-secondary-500 rounded-full flex items-center justify-center shadow-2xl">
                <div className="text-6xl">📚</div>
              </div>
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Easily access and learn your courses
          </h2>

          {/* Description */}
          <p className="text-xl text-primary-100 mb-8 leading-relaxed">
            Log in to access your Knovista dashboard and continue your learning
            journey with thousands of courses.
          </p>

          {/* Features */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🎯</div>
              <p className="font-medium">Personalized Learning</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">📊</div>
              <p className="font-medium">Track Progress</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🏆</div>
              <p className="font-medium">Earn Certificates</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">👥</div>
              <p className="font-medium">Join Community</p>
            </div>
          </div>

          {/* Pagination Dots */}
          <div className="flex justify-center space-x-2 mt-8">
            <div className="w-3 h-3 bg-white rounded-full"></div>
            <div className="w-3 h-3 bg-white/50 rounded-full"></div>
            <div className="w-3 h-3 bg-white/50 rounded-full"></div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 right-20 w-4 h-4 bg-secondary-400 rounded-full animate-bounce"></div>
        <div className="absolute bottom-32 left-16 w-3 h-3 bg-secondary-300 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 left-8 w-2 h-2 bg-white rounded-full animate-ping"></div>
      </div>
    </div>
  );
};

export default Login;
