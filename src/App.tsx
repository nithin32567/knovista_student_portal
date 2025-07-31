import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "./store/store";
import { setTheme } from "./store/slices/themeSlice";
import {
  HelpCircle,
  Users,
  FileText,
  Briefcase,
  CheckCircle,
  TrendingUp,
  UserCheck,
  FileQuestion,
  CalendarDays,
  Cog,
} from "lucide-react";

// Pages
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword"; // New import
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import InternshipProgram from "./pages/internship/InternshipProgram";
import InternshipDetailsPage from "./pages/internship/InternshipDetailsPage";
import SupportPage from "./pages/support/SupportPage";

// Layout
import Layout from "./components/layout/Layout";

// Modern Placeholder Component
const ModernPlaceholder: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  comingSoonFeatures?: string[];
  primaryColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
}> = ({
  title,
  description,
  icon,
  comingSoonFeatures = [],
  gradientFrom = "from-indigo-600",
  gradientTo = "to-purple-600",
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div
          className={`
          text-center mb-12
          ${getAnimationClasses(
            "transition-all duration-700",
            `transform ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`
          )}
        `}
        >
          {/* Icon */}
          <div
            className={`
            inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br ${gradientFrom} ${gradientTo} text-white mb-6 shadow-lg
            ${getAnimationClasses(
              "transition-all duration-500",
              "hover:scale-110 animate-bounce-in"
            )}
          `}
            style={{ animationDelay: "200ms" }}
          >
            <div className="text-3xl">{icon}</div>
          </div>

          {/* Title */}
          <h1
            className={`
            text-4xl font-bold text-gray-900 dark:text-white mb-4
            ${getAnimationClasses("", "animate-fadeIn")}
          `}
            style={{ animationDelay: "400ms" }}
          >
            {title}
          </h1>

          {/* Description */}
          <p
            className={`
            text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto
            ${getAnimationClasses("", "animate-slideUp")}
          `}
            style={{ animationDelay: "600ms" }}
          >
            {description}
          </p>
        </div>

        {/* Coming Soon Card */}
        <div
          className={`
          bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8
          ${getAnimationClasses(
            "transition-all duration-500",
            `transform hover:scale-105 hover:shadow-2xl ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`
          )}
        `}
          style={{ transitionDelay: "300ms" }}
        >
          <div className="text-center">
            <div
              className={`
              inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r ${gradientFrom} ${gradientTo} text-white text-sm font-medium mb-6
              ${getAnimationClasses("", "animate-pulse")}
            `}
            >
              🚀 Coming Soon
            </div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              We're Building Something Amazing
            </h2>

            <p className="text-gray-600 dark:text-gray-400 mb-8">
              This feature is currently under development. We're working hard to
              bring you the best experience possible.
            </p>

            {/* Features List */}
            {comingSoonFeatures.length > 0 && (
              <div className="space-y-3 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  What's Coming:
                </h3>
                {comingSoonFeatures.map((feature, index) => (
                  <div
                    key={index}
                    className={`
                      flex items-center text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-700
                      ${getAnimationClasses(
                        "transition-all duration-300",
                        `transform hover:scale-105 ${
                          isLoaded
                            ? "translate-x-0 opacity-100"
                            : "translate-x-4 opacity-0"
                        }`
                      )}
                    `}
                    style={{ transitionDelay: `${800 + index * 100}ms` }}
                  >
                    <CheckCircle
                      className={`w-5 h-5 text-green-500 mr-3 flex-shrink-0 ${
                        !prefersReducedMotion ? "animate-pulse" : ""
                      }`}
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                className={`
                px-6 py-3 bg-gradient-to-r ${gradientFrom} ${gradientTo} text-white rounded-lg font-medium shadow-lg
                ${getAnimationClasses(
                  "transition-all duration-200",
                  "hover:scale-105 hover:shadow-xl active:scale-95"
                )}
              `}
              >
                📧 Get Notified When Ready
              </button>

              <button
                className={`
                px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium
                ${getAnimationClasses(
                  "transition-all duration-200 hover:border-gray-400 dark:hover:border-gray-500",
                  "hover:scale-105 hover:bg-gray-50 dark:hover:bg-gray-700"
                )}
              `}
              >
                🏠 Back to Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div
          className={`
          bg-white dark:bg-gray-800 rounded-xl p-6 text-center
          ${getAnimationClasses(
            "transition-all duration-500",
            `transform ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`
          )}
        `}
          style={{ transitionDelay: "500ms" }}
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Development Progress
          </h3>

          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4">
            <div
              className={`
                bg-gradient-to-r ${gradientFrom} ${gradientTo} h-3 rounded-full
                ${getAnimationClasses(
                  "transition-all duration-2000 ease-out",
                  "animate-gradient"
                )}
              `}
              style={{
                width: isLoaded ? "75%" : "0%",
                transitionDelay: "1000ms",
              }}
            ></div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400">
            75% Complete • Expected Launch: Coming Soon
          </p>
        </div>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  adminOnly?: boolean;
}> = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirect if already authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isDarkMode } = useSelector((state: RootState) => state.theme);
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );

  // Initialize theme from localStorage on app start
  useEffect(() => {
    const savedTheme = localStorage.getItem("knovista-theme");
    if (savedTheme) {
      dispatch(setTheme(savedTheme === "dark"));
    } else {
      // Check system preference
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      dispatch(setTheme(prefersDark));
    }
  }, [dispatch]);

  // Save theme to localStorage when it changes
  useEffect(() => {
    localStorage.setItem("knovista-theme", isDarkMode ? "dark" : "light");
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Auto-redirect based on user role
  const getDashboardRoute = () => {
    if (!isAuthenticated || !user) return "/login";
    return user.role === "admin" ? "/admin/dashboard" : "/dashboard";
  };

  return (
    <div className={`h-full ${isDarkMode ? "dark" : ""}`}>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* New Forgot Password Route */}
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />

        {/* Protected Routes with Layout */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <StudentDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute adminOnly>
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Course Routes */}
        <Route
          path="/internship-program"
          element={
            <ProtectedRoute>
              <Layout>
                <InternshipProgram />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/internship-detail/:sectionId"
          element={
            <ProtectedRoute>
              <Layout>
                <InternshipDetailsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Support Route */}
        <Route
          path="/support"
          element={
            <ProtectedRoute>
              <Layout>
                <SupportPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Enhanced Placeholder Routes */}
        <Route
          path="/internship-progress"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Internship Progress"
                  description="Track your internship journey, milestones, and achievements in real-time"
                  icon={<Briefcase />}
                  comingSoonFeatures={[
                    "Real-time progress tracking",
                    "Milestone achievements and badges",
                    "Performance analytics dashboard",
                    "Mentor feedback integration",
                    "Certificate generation",
                  ]}
                  gradientFrom="from-blue-600"
                  gradientTo="to-cyan-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/queries"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Queries & Support"
                  description="Get instant answers to your questions and connect with our support team"
                  icon={<FileQuestion />}
                  comingSoonFeatures={[
                    "AI-powered instant answers",
                    "Smart ticket management system",
                    "Real-time chat support",
                    "Knowledge base integration",
                    "Priority support queues",
                  ]}
                  gradientFrom="from-green-600"
                  gradientTo="to-emerald-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/leave"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Leave Management"
                  description="Easily request, track, and manage your leave applications with our smart system"
                  icon={<CalendarDays />}
                  comingSoonFeatures={[
                    "One-click leave requests",
                    "Automatic approval workflows",
                    "Calendar integration",
                    "Leave balance tracking",
                    "Team availability dashboard",
                  ]}
                  gradientFrom="from-purple-600"
                  gradientTo="to-pink-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Account Settings"
                  description="Customize your learning experience and manage your account preferences"
                  icon={<Cog />}
                  comingSoonFeatures={[
                    "Advanced notification controls",
                    "Privacy and security settings",
                    "Learning preferences customization",
                    "Theme and appearance options",
                    "Data export and backup",
                  ]}
                  gradientFrom="from-gray-600"
                  gradientTo="to-slate-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Student Profile"
                  description="Showcase your achievements, skills, and learning journey"
                  icon={<UserCheck />}
                  comingSoonFeatures={[
                    "Dynamic skill portfolio",
                    "Achievement showcase",
                    "Learning pathway visualization",
                    "Professional networking tools",
                    "Certification management",
                  ]}
                  gradientFrom="from-orange-600"
                  gradientTo="to-red-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Learning Analytics"
                  description="Deep insights into your learning patterns, progress, and performance metrics"
                  icon={<TrendingUp />}
                  comingSoonFeatures={[
                    "Detailed progress analytics",
                    "Learning pattern insights",
                    "Performance benchmarking",
                    "Goal setting and tracking",
                    "Personalized recommendations",
                  ]}
                  gradientFrom="from-indigo-600"
                  gradientTo="to-blue-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/help"
          element={
            <ProtectedRoute>
              <Layout>
                <ModernPlaceholder
                  title="Help Center"
                  description="Comprehensive guides, tutorials, and resources to maximize your learning experience"
                  icon={<HelpCircle />}
                  comingSoonFeatures={[
                    "Interactive tutorial system",
                    "Video help guides",
                    "FAQ with smart search",
                    "Community forums",
                    "Live chat assistance",
                  ]}
                  gradientFrom="from-teal-600"
                  gradientTo="to-green-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute adminOnly>
              <Layout>
                <ModernPlaceholder
                  title="User Management"
                  description="Advanced tools for managing students, instructors, and administrative users"
                  icon={<Users />}
                  comingSoonFeatures={[
                    "Bulk user operations",
                    "Advanced user analytics",
                    "Role-based access control",
                    "User engagement tracking",
                    "Automated user onboarding",
                  ]}
                  gradientFrom="from-violet-600"
                  gradientTo="to-purple-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute adminOnly>
              <Layout>
                <ModernPlaceholder
                  title="Analytics & Reports"
                  description="Comprehensive reporting dashboard with advanced analytics and insights"
                  icon={<FileText />}
                  comingSoonFeatures={[
                    "Real-time analytics dashboard",
                    "Custom report builder",
                    "Data visualization tools",
                    "Automated report scheduling",
                    "Performance insights engine",
                  ]}
                  gradientFrom="from-rose-600"
                  gradientTo="to-pink-600"
                />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Redirect root to appropriate dashboard */}
        <Route
          path="/"
          element={<Navigate to={getDashboardRoute()} replace />}
        />

        {/* Catch all route - redirect to login if not authenticated, dashboard if authenticated */}
        <Route
          path="*"
          element={
            <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
          }
        />
      </Routes>
    </div>
  );
}

export default App;
