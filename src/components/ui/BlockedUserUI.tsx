import React from "react";
import { ShieldOff, Mail, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBlockedUser } from "../../contexts/BlockedUserContext";

interface BlockedUserUIProps {
  message?: string;
}

const BlockedUserUI: React.FC<BlockedUserUIProps> = ({ message }) => {
  const navigate = useNavigate();
  const { unblockUser } = useBlockedUser();

  const handleGoToLogin = () => {
    unblockUser();
    navigate("/login");
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-gradient-to-br from-red-50 via-white to-red-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.5))] -z-10" />

      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl border border-red-100 p-8 transform transition-all duration-500 animate-fadeIn">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
              <div className="relative bg-red-100 rounded-full p-6">
                <ShieldOff className="h-16 w-16 text-red-600 animate-bounce" />
              </div>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-center text-gray-900 mb-3">
            Account Blocked
          </h1>

          {/* Message */}
          <p className="text-center text-gray-600 mb-6 leading-relaxed">
            {message ||
              "Your account has been blocked. Please contact support for assistance."}
          </p>

          {/* Divider */}
          <div className="border-t border-gray-200 my-6"></div>

          {/* Contact Information */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
              <Mail className="h-4 w-4 mr-2 text-primary-600" />
              Contact Support
            </h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <span className="font-medium text-gray-900">Email:</span>{" "}
                <a
                  href="mailto:support@knovista.com"
                  className="text-primary-600 hover:text-primary-700 transition-colors underline"
                >
                  support@knovista.com
                </a>
              </p>
              <p className="text-xs text-gray-500 mt-3">
                Please include your account details when contacting support for faster assistance.
              </p>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <p className="text-xs text-amber-800 leading-relaxed">
              <span className="font-semibold">Important:</span> This restriction
              has been applied to your account. You will not be able to access
              the platform until this issue is resolved.
            </p>
          </div>

          {/* Go Back to Login Button */}
          <button
            onClick={handleGoToLogin}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-medium shadow-lg hover:shadow-xl hover:from-primary-700 hover:to-primary-800 transition-all duration-200 transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" />
            Go Back to Login
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-6">
          Knovista Learning Platform &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
};

export default BlockedUserUI;
