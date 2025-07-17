import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "./store/store";
import { setTheme } from "./store/slices/themeSlice";

// Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import CoursePage from "./pages/courses/CoursePage";
import SupportPage from "./pages/support/SupportPage";

// Layout
import Layout from "./components/layout/Layout";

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
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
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
          path="/courses"
          element={
            <ProtectedRoute>
              <Layout>
                <CoursePage />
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

        {/* Additional Routes for Navigation Items */}
        <Route
          path="/internship-progress"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Internship Progress
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Track your internship progress and milestones here.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/queries"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Queries
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    View and manage your queries here.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/leave"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Leave Management
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Request and manage your leave applications here.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Settings and Profile Routes */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Settings
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Manage your account settings and preferences.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Profile
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    View and edit your profile information.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Learning Progress
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Track your learning progress and achievements.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/help"
          element={
            <ProtectedRoute>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Help & Support
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Find answers to frequently asked questions and get help.
                  </p>
                </div>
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
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    User Management
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Manage users, students, and instructors.
                  </p>
                </div>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute adminOnly>
              <Layout>
                <div className="p-6">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Reports
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">
                    View detailed reports and analytics.
                  </p>
                </div>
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
