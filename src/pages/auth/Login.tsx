import React, { useState, useEffect } from "react";
import LoginForm from "../../components/forms/LoginForm";
import LoginImage from "../../assets/login_background.png";
import logo from "../../assets/knovista.png";

const Login: React.FC = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={"flex flex-col lg:flex-row h-screen overflow-hidden"}>
      {/* Background Image - Top on mobile (larger and centered), Right on desktop */}
      <div
        className={`
        w-full h-64 sm:h-80 lg:hidden relative overflow-hidden
        transition-all duration-700 ease-out transform
        ${
          isLoaded
            ? "translate-y-0 opacity-100 scale-100"
            : "-translate-y-8 opacity-0 scale-95"
        }
      `}
        style={{
          transitionDelay: "100ms",
          backgroundImage: `url(${LoginImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      ></div>

      {/* Login Form Container - Bottom on mobile, Left on desktop */}
      <div
        className={`
        w-full flex-1 py-6 lg:w-1/2 flex flex-col px-4 sm:px-6 lg:px-8
        bg-white transition-all duration-700 ease-out overflow-y-auto
        transform ${
          isLoaded ? "translate-x-0 opacity-100" : "-translate-x-8 opacity-0"
        }
      `}
      >
        {/* Logo - Desktop only */}
        <div
          className={`
          hidden lg:block sm:w-full sm:max-w-md mb-8 transform transition-all duration-500 ease-out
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
              <img src={logo} alt="Knovista" className="h-10 w-auto" />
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
          mt-4 lg:mt-8 sm:mx-auto sm:w-full sm:max-w-md
          transform transition-all duration-500 ease-out
          ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
        `}
          style={{ transitionDelay: "800ms" }}
        >
          <div className="text-center text-sm text-gray-500">
            <div className="flex justify-center space-x-4">
              <a
                href="/privacy"
                className="hover:text-gray-700 transition-all duration-200 hover:scale-105"
              >
                Privacy Policy
              </a>
              <span className="animate-pulse">•</span>
              <a
                href="/terms"
                className="hover:text-gray-700 transition-all duration-200 hover:scale-105"
              >
                Terms of Service
              </a>
              <span className="animate-pulse">•</span>
              <a
                href="/technical-assistance"
                className="hover:text-gray-700 transition-all duration-200 hover:scale-105"
              >
                Technical Assistance
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Background Image - Right side on desktop only */}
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
