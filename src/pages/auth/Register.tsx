import React from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import RegisterForm from "../../components/forms/RegisterForm";
import ThemeToggle from "../../components/ui/ThemeToggle";

const Register: React.FC = () => {
  const { isDarkMode } = useSelector((state: RootState) => state.theme);

  return (
    <div className={clsx("min-h-screen flex", isDarkMode && "dark")}>
      {/* Left Side - Register Form */}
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
            Start your learning journey today
          </p>
        </div>

        {/* Register Form */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <RegisterForm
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
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary-500 via-secondary-600 to-primary-600 items-center justify-center p-8 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-16 left-16 w-24 h-24 bg-white rounded-full"></div>
          <div className="absolute top-1/4 right-12 w-16 h-16 bg-white rounded-full"></div>
          <div className="absolute bottom-1/4 left-8 w-20 h-20 bg-white rounded-full"></div>
          <div className="absolute bottom-16 right-16 w-28 h-28 bg-white rounded-full"></div>
          <div className="absolute top-1/2 left-1/3 w-12 h-12 bg-white rounded-full"></div>
          <div className="absolute bottom-1/3 right-1/3 w-14 h-14 bg-white rounded-full"></div>
        </div>

        {/* Content */}
        <div className="relative text-center text-white max-w-lg z-10">
          {/* Illustration */}
          <div className="mb-8">
            <div className="w-48 h-48 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
              <div className="w-32 h-32 bg-primary-600 rounded-full flex items-center justify-center shadow-2xl">
                <div className="text-6xl">🚀</div>
              </div>
            </div>
          </div>

          {/* Heading */}
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Join thousands of learners worldwide
          </h2>

          {/* Description */}
          <p className="text-xl text-white/90 mb-8 leading-relaxed">
            Create your account and unlock access to premium courses, expert
            instructors, and a vibrant learning community.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 text-center mb-8">
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold">10K+</div>
              <p className="text-sm text-white/80">Students</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold">500+</div>
              <p className="text-sm text-white/80">Courses</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
              <div className="text-2xl font-bold">50+</div>
              <p className="text-sm text-white/80">Instructors</p>
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-3 text-left">
            <div className="flex items-center space-x-3 bg-white/10 rounded-lg p-3 backdrop-blur-sm">
              <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✓</span>
              </div>
              <span className="text-sm">Access to all premium content</span>
            </div>
            <div className="flex items-center space-x-3 bg-white/10 rounded-lg p-3 backdrop-blur-sm">
              <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✓</span>
              </div>
              <span className="text-sm">Lifetime access to courses</span>
            </div>
            <div className="flex items-center space-x-3 bg-white/10 rounded-lg p-3 backdrop-blur-sm">
              <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✓</span>
              </div>
              <span className="text-sm">Certificate of completion</span>
            </div>
            <div className="flex items-center space-x-3 bg-white/10 rounded-lg p-3 backdrop-blur-sm">
              <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✓</span>
              </div>
              <span className="text-sm">24/7 community support</span>
            </div>
          </div>

          {/* Testimonial */}
          <div className="mt-8 bg-white/10 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center justify-center mb-2">
              <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-yellow-400 text-sm">
                    ⭐
                  </span>
                ))}
              </div>
            </div>
            <p className="text-sm italic text-white/90 mb-2">
              "Knovista transformed my career. The courses are top-notch and the
              community is amazing!"
            </p>
            <p className="text-xs text-white/70">
              - Sarah Johnson, Frontend Developer
            </p>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-24 right-16 w-6 h-6 bg-yellow-400 rounded-full animate-bounce"></div>
        <div className="absolute bottom-24 left-12 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 left-12 w-3 h-3 bg-white rounded-full animate-ping"></div>
        <div className="absolute bottom-1/3 right-8 w-5 h-5 bg-blue-400 rounded-full animate-bounce delay-200"></div>
      </div>
    </div>
  );
};

export default Register;
