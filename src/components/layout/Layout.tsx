import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import type { RootState } from "../../store/store";
import Header from "./Header";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  sidebarCollapsed?: boolean;
  showBreadcrumbs?: boolean;
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  className,
  sidebarCollapsed = false,
  showBreadcrumbs = false,
}) => {
  const { isDarkMode } = useSelector((state: RootState) => state.theme);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Handle responsive behavior
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Close sidebar when screen size changes to desktop
  useEffect(() => {
    if (!isMobile) {
      setSidebarOpen(false);
    }
  }, [isMobile]);

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [children]); // This will trigger when the route changes

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (isMobile && sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobile, sidebarOpen]);

  return (
    <div
      className={clsx(
        "min-h-screen bg-gray-50 dark:bg-gray-900",
        isDarkMode && "dark"
      )}
    >
      {/* Header */}
      <Header onMenuToggle={handleSidebarToggle} showMobileMenu={sidebarOpen} />

      <div className="flex h-[calc(100vh-4rem)]">
        {" "}
        {/* Subtract header height */}
        {/* Sidebar */}
        <Sidebar
          isOpen={isMobile ? sidebarOpen : !sidebarCollapsed}
          onClose={handleSidebarClose}
        />
        {/* Main Content Area */}
        <main
          className={clsx(
            "flex-1 flex flex-col overflow-hidden transition-all duration-300",
            !isMobile && !sidebarCollapsed && "lg:ml-0", // Sidebar is static on desktop
            className
          )}
        >
          {/* Breadcrumbs (optional) */}
          {showBreadcrumbs && (
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-3">
              <nav className="flex" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2">
                  <li>
                    <div className="flex items-center">
                      <a
                        href="/dashboard"
                        className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                      >
                        Dashboard
                      </a>
                    </div>
                  </li>
                  <li>
                    <div className="flex items-center">
                      <svg
                        className="flex-shrink-0 h-4 w-4 text-gray-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                        Current Page
                      </span>
                    </div>
                  </li>
                </ol>
              </nav>
            </div>
          )}

          {/* Page Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="h-full">{children}</div>
          </div>

          {/* Footer (optional) */}
          <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row justify-between items-center">
              <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                <span>© 2025 Knovista. All rights reserved.</span>
              </div>
              <div className="flex items-center space-x-4 mt-2 sm:mt-0">
                <a
                  href="/privacy"
                  className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  Privacy Policy
                </a>
                <a
                  href="/terms"
                  className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  Terms of Service
                </a>
                <a
                  href="/support"
                  className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  Support
                </a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Loading Overlay (optional) */}
      {/* You can add this for page transitions */}
      {/* 
      {isLoading && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
            <span className="text-gray-900 dark:text-white">Loading...</span>
          </div>
        </div>
      )}
      */}

      {/* Toast Notifications Container */}
      <div
        id="toast-container"
        className="fixed top-20 right-4 z-50 space-y-2"
        aria-live="polite"
      >
        {/* Toast notifications will be rendered here */}
      </div>

      {/* Scroll to Top Button */}
      <ScrollToTopButton />
    </div>
  );
};

// Scroll to Top Button Component
const ScrollToTopButton: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button when page is scrolled down 300px
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-8 right-8 bg-primary-600 hover:bg-primary-700 text-white rounded-full p-3 shadow-lg transition-all duration-200 z-40 hover:scale-110"
      aria-label="Scroll to top"
    >
      <svg
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M5 10l7-7m0 0l7 7m-7-7v18"
        />
      </svg>
    </button>
  );
};

export default Layout;

// Export individual components for flexibility
export { Header, Sidebar };
