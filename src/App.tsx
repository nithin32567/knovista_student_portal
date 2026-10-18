import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "./store/store";
import { Toaster } from "react-hot-toast";
import {
  HelpCircle,
  Users,
  FileText,
  // CheckCircle,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { useBlockedUser } from "./contexts/BlockedUserContext";
import BlockedUserUI from "./components/ui/BlockedUserUI";

// Pages
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword"; // New import
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import InternshipProgram from "./pages/internship/InternshipProgram";
import InternshipDetailsPage from "./pages/internship/InternshipDetailsPage";
import AddonCourseDetailsPage from "./pages/internship/AddonCourseDetailsPage";
import TechnicalAssistancePage from "./pages/technical_assistance/TechnicalAssistancePage";
import QueriesPage from "./pages/queries/QueriesPage";
import SettingsPage from "./pages/settings/SettingsPage";
import LeaveRequestsPage from "./pages/leaves/LeaveRequestsPage";
import StudentLiveClassesPage from "./pages/live-classes/StudentLiveClassesPage";
import StudentZoomMeetingPage from "./pages/live-classes/StudentZoomMeetingPage";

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
  // comingSoonFeatures = [],
  gradientFrom = "from-primary-600",
  gradientTo = "to-secondary-600",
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
    <div className="min-h-screen bg-gray-50 p-6">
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
            text-4xl font-bold text-gray-900 mb-4
            ${getAnimationClasses("", "animate-fadeIn")}
          `}
            style={{ animationDelay: "400ms" }}
          >
            {title}
          </h1>

          {/* Description */}
          <p
            className={`
            text-xl text-gray-600 max-w-2xl mx-auto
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
          bg-white rounded-2xl shadow-xl p-8 mb-8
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

            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              We're Building Something Amazing
            </h2>

            <p className="text-gray-600 mb-8">
              This feature is currently under development. We're working hard to
              bring you the best experience possible.
            </p>
            {/* 
            {comingSoonFeatures.length > 0 && (
              <div className="space-y-3 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  What's Coming:
                </h3>
                {comingSoonFeatures.map((feature, index) => (
                  <div
                    key={index}
                    className={`
                      flex items-center text-left p-3 rounded-lg bg-gray-50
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
                    <span className="text-gray-700">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            )}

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
                px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium
                ${getAnimationClasses(
                  "transition-all duration-200 hover:border-gray-400",
                  "hover:scale-105 hover:bg-gray-50"
                )}
              `}
              >
                🏠 Back to Dashboard
              </button>
            </div> */}
          </div>
        </div>

        {/* Progress Indicator */}
        {/* <div
          className={`
          bg-white rounded-xl p-6 text-center
          ${getAnimationClasses(
            "transition-all duration-500",
            `transform ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`
          )}
        `}
          style={{ transitionDelay: "500ms" }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Development Progress
          </h3>

          <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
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

          <p className="text-sm text-gray-600">
            75% Complete • Expected Launch: Coming Soon
          </p>
        </div> */}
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
  const { isAuthenticated, user } = useSelector(
    (state: RootState) => state.auth
  );
  const { isBlocked, blockedMessage } = useBlockedUser();

  // Auto-redirect based on user role
  const getDashboardRoute = () => {
    if (!isAuthenticated || !user) return "/login";
    return user.role === "admin" ? "/admin/dashboard" : "/dashboard";
  };

  // Show blocked UI if user is blocked
  if (isBlocked) {
    return <BlockedUserUI message={blockedMessage || ""} />;
  }

  return (
    <div className="h-full">
      <Toaster
        position="top-right"
        containerClassName="!z-[99999]"
        reverseOrder={false}
        toastOptions={{
          duration: 4000,
          style: {
            background: "#fff",
            color: "#363636",
            borderRadius: "12px",
            padding: "16px",
            boxShadow:
              "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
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

        <Route
          path="/addon-course/:courseId"
          element={
            <ProtectedRoute>
              <Layout>
                <AddonCourseDetailsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/live-classes" element={<ProtectedRoute><Layout><StudentLiveClassesPage /></Layout></ProtectedRoute>} />
        <Route path="/live-classes/:id/join" element={<ProtectedRoute><StudentZoomMeetingPage /></ProtectedRoute>} />

        {/* Support Route */}
        <Route
          path="/technical-assistance"
          element={
            <ProtectedRoute>
              <Layout>
                <TechnicalAssistancePage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/queries"
          element={
            <ProtectedRoute>
              <Layout>
                <QueriesPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/leave"
          element={
            <ProtectedRoute>
              <Layout>
                <LeaveRequestsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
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
                  gradientFrom="from-primary-600"
                  gradientTo="to-secondary-600"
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
