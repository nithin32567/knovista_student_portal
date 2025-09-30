import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../store/store";
import { useGetStudentDashboardQuery } from "../../store/api/apiSlice";

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Fallback to 7 for testing

  const { data: dashboardData, isLoading: isLoadingDashboard } = useGetStudentDashboardQuery(
    { student_id: studentId }
  );

  const [isVisible, setIsVisible] = useState(false);
  const [hoveredCourse, setHoveredCourse] = useState<number | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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

  const courses = [
    {
      id: 1,
      title: "Introduction to NodeJS Programming Tutorial in Malayalam",
      lessons: 12,
      level: "Beginner",
      bgColor: "from-green-100 to-green-200",
      iconColor: "text-green-600",
    },
    {
      id: 2,
      title: "Advanced internship in Python Programming Tutorial in Malayalam",
      lessons: 18,
      level: "Advanced",
      bgColor: "from-blue-100 to-blue-200",
      iconColor: "text-blue-600",
    },
    {
      id: 3,
      title: "Advanced internship in Angular Programming Tutorial in Malayalam",
      lessons: 15,
      level: "Advanced",
      bgColor: "from-red-100 to-red-200",
      iconColor: "text-red-600",
    },
  ];

  // Animation helper
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  if (isLoadingDashboard) {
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
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between">
          <div
            className={`
            flex items-center space-x-3 mb-2 md:mb-0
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
              🌞
            </span>
            <span className="text-lg text-white font-medium">
              Good Morning,{" "}
              <span className="text-yellow-300 font-semibold hover:text-yellow-200 transition-colors duration-200">
                {user?.name || "Midhun"}
              </span>
            </span>
          </div>
          <div
            className={`
            flex items-center space-x-6 text-white text-sm
            transform transition-all duration-500 ease-out
            ${
              isVisible
                ? "translate-x-0 opacity-100"
                : "translate-x-4 opacity-0"
            }
          `}
            style={{ transitionDelay: "400ms" }}
          >
            <span className="hover:text-yellow-300 transition-colors duration-200">
              Sessions:{" "}
              <span className="font-semibold text-yellow-300">20/45</span>
            </span>
            <span className="hover:text-yellow-300 transition-colors duration-200">
              Expires on:{" "}
              <span className="font-semibold text-yellow-300">28-06-2026</span>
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
                {dashboardData?.data?.last_section_details?.section_name || "No active section"}
              </span>
              <span className="text-gray-500 text-xs">
                {dashboardData?.data?.overall_progress?.toFixed(2) || 0}% completed
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`bg-gradient-to-r from-primary-600 to-primary-700 h-3 rounded-full transition-all duration-1000 ease-out ${
                  !prefersReducedMotion ? "animate-gradient" : ""
                }`}
                style={{
                  width: isVisible ? `${dashboardData?.data?.overall_progress || 0}%` : "0%",
                  transitionDelay: "800ms",
                }}
              ></div>
            </div>
          </div>
          <button
            onClick={() => {
              const sectionId = dashboardData?.data?.last_section_details?.section_id;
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
            },
          ].map((item, index) => (
            <div
              key={index}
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
                  strokeDashoffset={isVisible ? `${282.74 - (282.74 * (dashboardData?.data?.overall_progress || 0) / 100)}` : "282.74"}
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
                  strokeDashoffset={isVisible ? `${282.74 - (282.74 * (dashboardData?.data?.placement_percentage || 0) / 100)}` : "282.74"}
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
                <svg
                  className={`w-6 h-6 text-primary-700 mt-1 flex-shrink-0 ${getAnimationClasses(
                    "transition-transform duration-200",
                    "group-hover:scale-110"
                  )}`}
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M9 17a4 4 0 01-4-4V7a4 4 0 014-4h6a4 4 0 014 4v6a4 4 0 01-4 4H9z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div>
                  <p className="text-primary-700 font-medium text-sm leading-relaxed">
                    {dashboardData?.data?.todays_quote || "Stay focused and keep learning!"}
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
                {dashboardData?.data?.information_message || "No new information"}
              </span>
            </div>
          </div>
        </div>

        {/* Internships to get you started */}
        <div
          className={`
          mb-4 transform transition-all duration-500 ease-out
          ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
        `}
          style={{ transitionDelay: "900ms" }}
        >
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            Internships to get you started
          </h2>
          <p className="text-gray-500 text-sm mb-4">
            Explore internships from experienced, real-world experts.
          </p>

          {/* Enhanced internship Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.map((internship, index) => (
              <div
                key={internship.id}
                className={`
                  bg-white rounded-xl shadow-sm overflow-hidden 
                  hover:shadow-lg cursor-pointer group
                  ${getAnimationClasses(
                    "transition-all duration-300",
                    "hover:scale-105 hover:-translate-y-2"
                  )}
                  ${
                    isVisible
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }
                `}
                style={{ transitionDelay: `${1000 + index * 100}ms` }}
                onMouseEnter={() => setHoveredCourse(internship.id)}
                onMouseLeave={() => setHoveredCourse(null)}
              >
                <div className="relative overflow-hidden">
                  {/* Enhanced internship Placeholder */}
                  <div
                    className={`
                    w-full h-40 bg-gradient-to-br ${
                      internship.bgColor
                    } flex items-center justify-center relative
                    transition-transform duration-300
                    ${
                      hoveredCourse === internship.id
                        ? "scale-110"
                        : "scale-100"
                    }
                  `}
                  >
                    {/* internship Icon Based on Index */}
                    <div className="text-center">
                      {index === 0 && (
                        <>
                          <div
                            className={`text-4xl font-bold ${internship.iconColor} mb-2`}
                          >
                            node
                          </div>
                          <div
                            className={`absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded ${
                              !prefersReducedMotion ? "animate-pulse" : ""
                            }`}
                          >
                            JS
                          </div>
                          <div
                            className={`absolute bottom-3 left-3 bg-green-600 text-white text-xs px-2 py-1 rounded ${
                              !prefersReducedMotion ? "animate-bounce" : ""
                            }`}
                          >
                            20
                          </div>
                        </>
                      )}
                      {index === 1 && (
                        <div className="relative">
                          <div
                            className={`w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto ${getAnimationClasses(
                              "transition-transform duration-300",
                              "hover:rotate-12"
                            )}`}
                          >
                            <div className="text-yellow-400 text-4xl">🐍</div>
                          </div>
                          <div
                            className={`absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded ${
                              !prefersReducedMotion ? "animate-pulse" : ""
                            }`}
                          >
                            Advanced
                          </div>
                        </div>
                      )}
                      {index === 2 && (
                        <>
                          <div
                            className={`text-6xl font-bold ${
                              internship.iconColor
                            } ${getAnimationClasses(
                              "transition-transform duration-300",
                              "hover:rotate-6"
                            )}`}
                          >
                            A
                          </div>
                          <div className="text-sm text-red-600 font-semibold mt-2">
                            Angular
                          </div>
                          <div
                            className={`absolute top-3 right-3 bg-red-500 text-white text-xs px-2 py-1 rounded ${
                              !prefersReducedMotion ? "animate-pulse" : ""
                            }`}
                          >
                            Framework
                          </div>
                        </>
                      )}
                    </div>

                    {/* Decorative Elements */}
                    <div
                      className={`absolute top-2 left-2 w-3 h-3 bg-white bg-opacity-40 rounded-full ${
                        !prefersReducedMotion ? "animate-ping" : ""
                      }`}
                    ></div>
                    <div
                      className={`absolute bottom-2 right-2 w-2 h-2 bg-white bg-opacity-60 rounded-full ${
                        !prefersReducedMotion ? "animate-pulse" : ""
                      }`}
                    ></div>
                  </div>

                  <div
                    className={`
                    absolute inset-0 bg-gradient-to-t from-black/20 to-transparent
                    opacity-0 transition-opacity duration-300
                    ${
                      hoveredCourse === internship.id
                        ? "opacity-100"
                        : "opacity-0"
                    }
                  `}
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-gray-800 font-semibold text-base mb-2 leading-tight hover:text-primary-700 transition-colors duration-200">
                    {internship.title}
                  </h3>
                  {/* Added internship metadata */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>• {internship.lessons} Lessons</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        internship.level === "Beginner"
                          ? "bg-green-100 text-green-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {internship.level}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end mt-4">
            <a
              href="#"
              className={`text-primary-700 font-semibold hover:underline ${getAnimationClasses(
                "transition-all duration-200 hover:text-primary-800",
                "hover:scale-105"
              )} inline-block`}
            >
              View All
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
