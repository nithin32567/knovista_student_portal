import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../store/store";
import {
  useGetStudentDashboardQuery,
  useGetDailyQuotesQuery,
} from "../../store/api/apiSlice";
import CreateLeaveRequestModal from "../../components/CreateLeaveRequestModal";
import RequestExtensionModal from "../../components/RequestExtensionModal";

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Fallback to 7 for testing

  const { data: dashboardData, isLoading: isLoadingDashboard } =
    useGetStudentDashboardQuery({ student_id: studentId });

  const { data: dailyQuotesData, isLoading: isLoadingQuotes } =
    useGetDailyQuotesQuery();

  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);

  // Select a random quote from the daily quotes
  const todaysQuote = useMemo(() => {
    if (dailyQuotesData?.data && dailyQuotesData.data.length > 0) {
      const randomIndex = Math.floor(
        Math.random() * dailyQuotesData.data.length
      );
      return dailyQuotesData.data[randomIndex].quote;
    }
    return "Stay focused and keep learning!";
  }, [dailyQuotesData]);

  // Get time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good Morning", icon: "🌞" };
    if (hour < 17) return { text: "Good Afternoon", icon: "☀️" };
    if (hour < 21) return { text: "Good Evening", icon: "🌆" };
    return { text: "Good Night", icon: "🌙" };
  };

  const greeting = getGreeting();

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Animation helper
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  if (isLoadingDashboard || isLoadingQuotes) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div
        className={`
        bg-gradient-to-r from-primary-700 to-primary-800 py-4 px-4 md:px-8
        transform transition-all duration-700 ease-out
        ${isVisible ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="max-w-7xl mx-auto">
          <div
            className={`
            flex items-center space-x-3
            transform transition-all duration-500 ease-out
            ${
              isVisible
                ? "translate-x-0 opacity-100"
                : "-translate-x-4 opacity-0"
            }
          `}
            style={{ transitionDelay: "200ms" }}
          >
            <span
              className={`text-2xl ${
                !prefersReducedMotion ? "animate-bounce-soft" : ""
              }`}
            >
              {greeting.icon}
            </span>
            <span className="text-lg text-white font-medium">
              {greeting.text},{" "}
              <span className="text-yellow-300 font-semibold hover:text-yellow-200 transition-colors duration-200">
                {user?.name || "Midhun"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Streak & Progress Bar */}
        <div
          className={`
          bg-white rounded-xl shadow-sm hover:shadow-md p-4 
          flex flex-col md:flex-row md:items-center md:justify-between mb-6
          ${getAnimationClasses(
            "transition-all duration-500 ease-out",
            "hover:scale-[1.01]"
          )}
          ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
        `}
          style={{ transitionDelay: "300ms" }}
        >
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <svg
              className={`w-8 h-8 text-primary-700 ${
                !prefersReducedMotion ? "animate-pulse-slow" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 2v2m0 16v2m8-10h2M2 12H4m15.364-7.364l1.414 1.414M4.222 19.778l1.414-1.414M19.778 19.778l-1.414-1.414M4.222 4.222l1.414 1.414"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <div className="text-gray-700 font-semibold">Current streak</div>
              <div className="text-gray-500 text-sm">
                Current internship status
              </div>
            </div>
          </div>
          <div className="flex-1 mx-0 md:mx-8">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-700 font-medium">
                {dashboardData?.data?.last_section_details?.section_name ||
                  "No active section"}
              </span>
              <span className="text-gray-500 text-xs">
                {dashboardData?.data?.overall_progress?.toFixed(2) || 0}%
                completed
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`bg-gradient-to-r from-primary-600 to-primary-700 h-3 rounded-full transition-all duration-1000 ease-out ${
                  !prefersReducedMotion ? "animate-gradient" : ""
                }`}
                style={{
                  width: isVisible
                    ? `${dashboardData?.data?.overall_progress || 0}%`
                    : "0%",
                  transitionDelay: "800ms",
                }}
              ></div>
            </div>
          </div>
          <button
            onClick={() => {
              const sectionId =
                dashboardData?.data?.last_section_details?.section_id;
              if (sectionId) {
                navigate(`/internship-detail/${sectionId}`);
              } else {
                navigate("/internship");
              }
            }}
            className={`
            mt-4 md:mt-0 bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 py-2 rounded-lg font-semibold
            hover:from-primary-800 hover:to-primary-900 shadow-sm hover:shadow-md
            ${getAnimationClasses(
              "transition-all duration-200",
              "hover:scale-105 active:scale-95"
            )}
          `}
          >
            Go to Internship
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            {
              icon: (
                <path
                  d="M8 17l4 4 4-4m-4-5v9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ),
              title: "Total Leaves Taken",
              value: dashboardData?.data?.total_leave_taken?.toString() || "0",
              action: "View All",
              hasValue: true,
              onClick: () => navigate("/leave"),
            },
            {
              icon: (
                <path
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ),
              title: "Request for a Leave",
              action: "Request",
              hasValue: false,
              onClick: () => setIsLeaveModalOpen(true),
            },
            {
              icon: (
                <path
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ),
              title: "Internship Extension",
              action: "Create Request",
              hasValue: false,
              onClick: () => setIsExtensionModalOpen(true),
            },
            {
              icon: (
                <>
                  <path
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1-1 1.5-1 2.5V15h-7v-2.5c0-1-1-1.5-1-2.5 0-1.657 1.79-3 4-3 1.742 0 3.223.835 3.772 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10.29 21.359a1 1 0 001.42 0l4.95-4.95a1 1 0 000-1.42L12 10.34l-4.66 4.65a1 1 0 000 1.42l4.95 4.95z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              ),
              title: "Support Center",
              action: "Click Here",
              hasValue: false,
              onClick: () => navigate("/technical-assistance"),
            },
          ].map((item, index) => (
            <div
              key={index}
              onClick={item.onClick}
              className={`
                bg-white rounded-xl shadow-sm hover:shadow-lg p-6
                flex flex-col items-center justify-between group cursor-pointer min-h-[160px]
                ${getAnimationClasses(
                  "transition-all duration-300 ease-out",
                  "hover:scale-105 hover:-translate-y-1"
                )}
                ${
                  isVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                }
              `}
              style={{ transitionDelay: `${400 + index * 100}ms` }}
            >
              {/* Icon */}
              <div className="flex-shrink-0 mb-3">
                <svg
                  className={`w-8 h-8 text-primary-700 ${getAnimationClasses(
                    "transition-transform duration-200",
                    "group-hover:scale-110"
                  )}`}
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  {item.icon}
                </svg>
              </div>

              {/* Content */}
              <div className="flex-grow flex flex-col items-center justify-center text-center">
                <span className="text-gray-700 text-sm font-medium mb-3 leading-tight transition-colors duration-200 group-hover:text-primary-700">
                  {item.title}
                </span>

                {/* Value (only for items that have values) */}
                {item.hasValue && item.value && (
                  <span
                    className={`text-primary-700 text-3xl font-bold mb-3 ${getAnimationClasses(
                      "transition-transform duration-200",
                      "group-hover:scale-110"
                    )}`}
                  >
                    {item.value}
                  </span>
                )}
              </div>

              {/* Action Button */}
              <div className="flex-shrink-0">
                <button className="text-primary-700 text-xs font-medium hover:underline transition-all duration-200 hover:text-primary-800 px-3 py-1 rounded-full hover:bg-primary-50">
                  {item.action}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Progress & Quote Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Program Progress */}
          <div
            className={`
            bg-white rounded-xl shadow-sm hover:shadow-md p-6 
            flex flex-col items-center group
            ${getAnimationClasses(
              "transition-all duration-500 ease-out",
              "hover:scale-105"
            )}
            ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }
          `}
            style={{ transitionDelay: "600ms" }}
          >
            <span className="text-gray-700 font-semibold mb-2 group-hover:text-primary-700 transition-colors duration-200">
              Program Progress
            </span>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg
                className="absolute top-0 left-0 w-full h-full transform -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#e5e7eb"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#4f46e5"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray="282.74"
                  strokeDashoffset={
                    isVisible
                      ? `${
                          282.74 -
                          (282.74 *
                            (dashboardData?.data?.overall_progress || 0)) /
                            100
                        }`
                      : "282.74"
                  }
                  strokeLinecap="round"
                  className="transition-all duration-2000 ease-out"
                  style={{ transitionDelay: "1000ms" }}
                />
              </svg>
              <span
                className={`text-3xl font-bold text-primary-700 ${getAnimationClasses(
                  "transition-transform duration-200",
                  "group-hover:scale-110"
                )}`}
              >
                {dashboardData?.data?.overall_progress?.toFixed(0) || 0}%
              </span>
            </div>
          </div>

          {/* Placements */}
          <div
            className={`
            bg-white rounded-xl shadow-sm hover:shadow-md p-6 
            flex flex-col items-center group
            ${getAnimationClasses(
              "transition-all duration-500 ease-out",
              "hover:scale-105"
            )}
            ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }
          `}
            style={{ transitionDelay: "700ms" }}
          >
            <span className="text-gray-700 font-semibold mb-2 group-hover:text-primary-700 transition-colors duration-200">
              Placements
            </span>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg
                className="absolute top-0 left-0 w-full h-full transform -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#e5e7eb"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#4f46e5"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray="282.74"
                  strokeDashoffset={
                    isVisible
                      ? `${
                          282.74 -
                          (282.74 *
                            (dashboardData?.data?.placement_percentage || 0)) /
                            100
                        }`
                      : "282.74"
                  }
                  strokeLinecap="round"
                  className="transition-all duration-2000 ease-out"
                  style={{ transitionDelay: "1200ms" }}
                />
              </svg>
              <span
                className={`text-3xl font-bold text-primary-700 ${getAnimationClasses(
                  "transition-transform duration-200",
                  "group-hover:scale-110"
                )}`}
              >
                {dashboardData?.data?.placement_percentage || 0}%
              </span>
            </div>
          </div>

          {/* Today's Quote */}
          <div
            className={`
            bg-white rounded-xl shadow-sm hover:shadow-md p-6 
            flex flex-col justify-between h-full group
            ${getAnimationClasses(
              "transition-all duration-500 ease-out",
              "hover:scale-105"
            )}
            ${
              isVisible
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }
          `}
            style={{ transitionDelay: "800ms" }}
          >
            <div className="mb-4">
              <span className="text-gray-700 font-semibold mb-2 block group-hover:text-primary-700 transition-colors duration-200">
                Today's Quote
              </span>
              <div className="flex items-start space-x-2">
                <div>
                  <p className="text-primary-700 font-medium text-sm leading-relaxed">
                    {todaysQuote}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-start space-x-2 mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors duration-200">
              <svg
                className={`w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0 ${
                  !prefersReducedMotion ? "animate-pulse" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-yellow-800 text-xs leading-relaxed">
                {dashboardData?.data?.information_message ||
                  "No new information"}
              </span>
            </div>
          </div>
        </div>
      </main>
      {/* Create Leave Request Modal */}
      <CreateLeaveRequestModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        studentId={studentId}
      />
      <RequestExtensionModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        studentId={studentId}
      />
    </div>
  );
};

export default StudentDashboard;
