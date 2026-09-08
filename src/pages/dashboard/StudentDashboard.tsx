import React, { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { RootState } from "../../store/store";
import {
  useGetStudentDashboardQuery,
  useGetDailyQuotesQuery,
  useGetModulePerformanceQuery,
  useGetChatTokenMutation,
} from "../../store/api/apiSlice";
import CreateLeaveRequestModal from "../../components/CreateLeaveRequestModal";
import RequestExtensionModal from "../../components/RequestExtensionModal";
import ReactECharts from "echarts-for-react";
import PosterModal from "@/components/PosterModal";
import { clearPosters } from "../../store/slices/authSlice";
import { MessagesSquare, Video } from "lucide-react";

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Fallback to 7 for testing

  const { data: dashboardData, isLoading: isLoadingDashboard } =
    useGetStudentDashboardQuery({ student_id: studentId });

  const { data: dailyQuotesData, isLoading: isLoadingQuotes } =
    useGetDailyQuotesQuery();
  const [getChatToken] = useGetChatTokenMutation();

  const dispatch = useDispatch();
  const posters = useSelector((state: RootState) => state.auth.posters);

  const [showPosterModal, setShowPosterModal] = useState(posters.length > 0);

  const handleCloseAllPosters = () => {
    setShowPosterModal(false);
    dispatch(clearPosters()); // clear posters from global state after closing modal
  };

// Hook to fetch performance data for a student
const { data: modulePerformanceData, isLoading: _isLoadingModulePerformance } = useGetModulePerformanceQuery({ student_id: studentId });

// Performance categories from lowest to highest
const performanceCategories = ["needs_improvement", "average", "good", "excellent"];


type PerformanceCount = Record<string, number>;

// Holds count of each performance category per module
const modulePerformanceCounts: Record<string, PerformanceCount> = {};

// Holds module status per module for label display
const moduleStatuses: Record<string, "completed" | "active" | "new"> = {};

// Populate counts and statuses
if (modulePerformanceData?.data) {
  modulePerformanceData.data.forEach((item) => {
    const moduleName = item.module_name;
    const performance = item.performance?.performance?.toLowerCase() || "no_data";

    // Capture status from performance or fallback
    const status = item.performance?.status as "completed" | "active" | "new" || "new";
    moduleStatuses[moduleName] = status;

    if (!modulePerformanceCounts[moduleName]) {
      modulePerformanceCounts[moduleName] = {
        excellent: 0,
        good: 0,
        average: 0,
        needs_improvement: 0,
        no_data: 0,
      };
    }

    if (performanceCategories.includes(performance)) {
      modulePerformanceCounts[moduleName][performance]++;
    } else {
      modulePerformanceCounts[moduleName].no_data++;
    }
  });
}

// Chart option generator for vertical stacked bar chart
const getModulePerformanceHorizontalBarChartOptions = () => {
  // Return empty options if data is loading or not available
  if (!modulePerformanceData || !modulePerformanceData.data) {
    return {
      xAxis: { type: 'category', data: [] },
      yAxis: { type: 'category', data: [] },
      series: []
    };
  }

  const modulesData = modulePerformanceData.data;
  const modules = modulesData.map(item => item.module_name);
  
  // Define performance levels in order (from lowest to highest) for y-axis
  const performanceLevels = ['needs_improvement', 'average', 'good', 'excellent'];
  const performanceLabels = {
    'needs_improvement': 'Needs Improvement',
    'average': 'Average',
    'good': 'Good',
    'excellent': 'Excellent'
  };

  // Prepare data: each bar should start from 0 and reach its performance level
  const seriesData = modulesData.map(item => {
    const performance = item.performance?.performance || null; // Don't default to 'needs_improvement'
    
    // Explicitly check if performance is valid and in our categories
    if (performance && performanceLevels.includes(performance.toLowerCase())) {
      const performanceIndex = performanceLevels.indexOf(performance.toLowerCase());
      return performanceIndex + 1; // Valid performance levels (1-4)
    }
    
    // Null, undefined, or invalid performance = no bar (height 0)
    return 0;
  });

  return {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        const perfStr = modulesData[params.dataIndex]?.performance?.performance || 'needs_improvement';
        const performance = perfStr as keyof typeof performanceLabels;
        return `${params.name}: ${performanceLabels[performance]}`;
      }
    },
    grid: { 
      left: '15%', 
      right: '4%', 
      bottom: '14%', 
      top: '10%',
      containLabel: true 
    },
    xAxis: {
      type: 'category',
      data: modules,
      axisLabel: {
        fontSize: 10,
        interval: 0,
        rotate: 30,
        formatter: (value: string) => {
          return value.length > 15 ? value.substring(0, 15) + '...' : value;
        }
      }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 4, // Increased max to accommodate the +1 offset
      interval: 1,
      axisLabel: {
        formatter: function (value: string | number) {
          const labels = ['', 'Needs Improvement', 'Average', 'Good', 'Excellent'];
          return labels[Number(value)] || '';
        }
      }
    },
    series: [{
      type: 'bar',
      data: seriesData,
      itemStyle: {
        color: (params: any) => {
          const performance = modulesData[params.dataIndex]?.performance?.performance;
          
          // If no performance data or invalid, use gray/no-data color
          if (!performance || !performanceLevels.includes(performance.toLowerCase())) {
            return '#9ca3af'; // Gray color for no data
          }
          
          const colors = {
            'needs_improvement': '#f87171',
            'average': '#fdba74',
            'good': '#6366f1',
            'excellent': '#22c55e'
          };
          return colors[performance.toLowerCase() as keyof typeof colors];
        }
      }
    }]
  };
};
  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [isOpeningChat, setIsOpeningChat] = useState(false);

  const openChats = async () => {
    if (isOpeningChat) return;

    setIsOpeningChat(true);

    try {
      const { accessToken } = await getChatToken().unwrap();
      const chatBaseUrl = import.meta.env.VITE_AI_CHAT_BASE_URL;

      if (!accessToken || !chatBaseUrl) {
        throw new Error("Chat is not configured. Please contact support.");
      }

      const chatUrl = `${chatBaseUrl.replace(/\/$/, "")}/auth/${encodeURIComponent(accessToken)}`;
      window.open(chatUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to start a chat right now.");
    } finally {
      setIsOpeningChat(false);
    }
  };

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
    <div className="bg-gray-50 h-screen overflow-hidden flex flex-col">
      {/* Header Section */}
      <div
        className={`
        bg-gradient-to-r from-primary-700 to-primary-800 py-2 md:py-3 px-3 md:px-4 lg:px-8
        transform transition-all duration-700 ease-out flex-shrink-0
        ${isVisible ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="w-full mx-auto">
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
              className={`text-xl md:text-2xl ${
                !prefersReducedMotion ? "animate-bounce-soft" : ""
              }`}
            >
              {greeting.icon}
            </span>
            <span className="text-sm md:text-lg text-white font-medium">
              {greeting.text},{" "}
              <span className="text-yellow-300 font-semibold hover:text-yellow-200 transition-colors duration-200">
                {user?.name || "Midhun"}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="w-full mx-auto px-2 md:px-4 lg:px-8 py-2 md:py-4 flex-1 overflow-auto">
        <div className="flex flex-col lg:flex-row gap-2 md:gap-4 h-full">
          {/* Left Sidebar - Quick Actions */}
          <div className="w-full lg:w-72 flex-shrink-0 order-1">
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 md:gap-3 lg:sticky lg:top-4">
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
                  icon: <MessagesSquare />,
                  title: "Live Chat",
                  action: isOpeningChat ? "Opening..." : "Start Chat",
                  hasValue: false,
                  onClick: openChats,
                },
                {
                  icon: <Video />,
                  title: "Live Classes",
                  action: "View Classes",
                  hasValue: false,
                  onClick: () => navigate("/live-classes"),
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
                  aria-busy={item.title === "Live Chat" ? isOpeningChat : undefined}
                  className={`
                    bg-white rounded-lg md:rounded-xl shadow-sm hover:shadow-lg p-2.5 md:p-4
                    flex flex-col items-center justify-between group cursor-pointer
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
                  <div className="flex-shrink-0 mb-1.5 md:mb-2">
                    <svg
                      className={`w-5 h-5 md:w-7 md:h-7 text-primary-700 ${getAnimationClasses(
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
                    <span className="text-gray-700 text-[10px] md:text-xs font-medium mb-1.5 md:mb-2 leading-tight transition-colors duration-200 group-hover:text-primary-700">
                      {item.title}
                    </span>

                    {/* Value (only for items that have values) */}
                    {item.hasValue && item.value && (
                      <span
                        className={`text-primary-700 text-xl md:text-2xl font-bold mb-1.5 md:mb-2 ${getAnimationClasses(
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
                    <button className="text-primary-700 text-[10px] md:text-xs font-medium hover:underline transition-all duration-200 hover:text-primary-800 px-1.5 md:px-2 py-0.5 rounded-full hover:bg-primary-50">
                      {item.action}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right/Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 order-2">
            {/* Streak & Progress Bar */}
            <div
              className={`
              bg-white rounded-lg md:rounded-xl shadow-sm hover:shadow-md p-2 md:p-3 
              flex flex-col md:flex-row md:items-center md:justify-between mb-2 md:mb-4 flex-shrink-0
              ${getAnimationClasses(
                "transition-all duration-500 ease-out",
                "hover:scale-[1.01]"
              )}
              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}
            `}
              style={{ transitionDelay: "300ms" }}
            >
              <div className="flex items-center space-x-2 md:space-x-3 mb-2 md:mb-3 lg:mb-0">
                <svg
                  className={`w-5 h-5 md:w-6 md:h-6 text-primary-700 ${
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
                  <div className="text-gray-700 font-semibold text-xs md:text-sm">Current streak</div>
                  <div className="text-gray-500 text-[10px] md:text-xs">
                    Current internship status
                  </div>
                </div>
              </div>
              <div className="flex-1 mx-0 lg:mx-6 mb-2 md:mb-3 lg:mb-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-gray-700 font-medium text-xs md:text-sm truncate mr-2">
                    {dashboardData?.data?.last_section_details?.section_name ||
                      "No active section"}
                  </span>
                  <span className="text-gray-500 text-[10px] md:text-xs whitespace-nowrap">
                    {dashboardData?.data?.overall_progress?.toFixed(2) || 0}%
                    completed
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 md:h-2 overflow-hidden">
                  <div
                    className={`bg-gradient-to-r from-primary-600 to-primary-700 h-1.5 md:h-2 rounded-full transition-all duration-1000 ease-out ${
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
                bg-gradient-to-r from-primary-700 to-primary-800 text-white px-2 md:px-3 py-1 md:py-1.5 rounded-lg font-semibold text-xs md:text-sm
                hover:from-primary-800 hover:to-primary-900 shadow-sm hover:shadow-md w-full lg:w-auto
                ${getAnimationClasses(
                  "transition-all duration-200",
                  "hover:scale-105 active:scale-95"
                )}
              `}
              >
                Go to Internship
              </button>
            </div>

            {/* Progress & Quote Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 mb-2 md:mb-4 flex-shrink-0">
              {/* Program Progress */}
              <div
                className={`
                bg-white rounded-lg md:rounded-xl shadow-sm hover:shadow-md p-3 md:p-4 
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
                <span className="text-gray-700 font-semibold text-xs md:text-sm mb-1 md:mb-2 group-hover:text-primary-700 transition-colors duration-200">
                  Program Progress
                </span>
                <div className="relative w-20 h-20 md:w-24 md:h-24 flex items-center justify-center">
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
                    className={`text-xl md:text-2xl font-bold text-primary-700 ${getAnimationClasses(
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
                bg-white rounded-lg md:rounded-xl shadow-sm hover:shadow-md p-3 md:p-4 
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
                <span className="text-gray-700 font-semibold text-xs md:text-sm mb-1 md:mb-2 group-hover:text-primary-700 transition-colors duration-200">
                  Placements
                </span>
                <div className="relative w-20 h-20 md:w-24 md:h-24 flex items-center justify-center">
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
                    className={`text-xl md:text-2xl font-bold text-primary-700 ${getAnimationClasses(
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
                bg-white rounded-lg md:rounded-xl shadow-sm hover:shadow-md p-3 md:p-4 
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
                <div className="mb-2 md:mb-3">
                  <span className="text-gray-700 font-semibold text-xs md:text-sm mb-1 md:mb-2 block group-hover:text-primary-700 transition-colors duration-200">
                    Today's Quote
                  </span>
                  <div className="flex items-start space-x-2">
                    <div>
                      <p className="text-primary-700 font-medium text-[10px] md:text-xs leading-relaxed">
                        {todaysQuote}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-start space-x-1.5 md:space-x-2 p-1.5 md:p-2 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors duration-200">
                  <svg
                    className={`w-3.5 h-3.5 md:w-4 md:h-4 text-yellow-600 mt-0.5 flex-shrink-0 ${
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
                  <span className="text-yellow-800 text-[10px] md:text-xs leading-relaxed">
                    {dashboardData?.data?.information_message ||
                      "No new information"}
                  </span>
                </div>
              </div>
            </div>

            {/* Module Performance Chart */}
            <div className="bg-white rounded-lg h-[200px] overflow-hidden lg:flex-1 md:rounded-xl shadow-sm hover:shadow-md p-3 md:p-4">
              <div className="flex items-center justify-between mb-2 md:mb-3">
                <span className="text-gray-700 font-semibold text-xs md:text-sm group-hover:text-primary-700 transition-colors duration-200">
                  Module Performance
                </span>
              </div>
              <div className="w-full h-full">
              <div className="min-w-[300px] md:min-w-[500px] h-full">
                <ReactECharts
                  option={getModulePerformanceHorizontalBarChartOptions()}
                  style={{ height: "100%", width: "100%" }}
                  opts={{ renderer: "canvas" }}
                />
              </div>
            </div>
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
      {showPosterModal && posters.length > 0 && (
        <PosterModal posters={posters} onClose={handleCloseAllPosters} />
      )}
    </div>
  );
};

export default StudentDashboard;
