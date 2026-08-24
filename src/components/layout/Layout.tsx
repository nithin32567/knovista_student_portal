import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { clsx } from "clsx";
import Header from "./Header";

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  showBreadcrumbs?: boolean;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  className,
  showBreadcrumbs = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const navItems = [
    "Dashboard",
    "Live Classes",
    "Internship Program",
    "Technical Assistance",
    "Queries",
    "Leave",
  ];

  // Update active tab based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/dashboard")) {
      setActiveTab("Dashboard");
    } else if (path.includes("/internship")) {
      setActiveTab("Internship Program");
    } else if (path.includes("/live-classes")) {
      setActiveTab("Live Classes");
    } else if (path.includes("/technical-assistance")) {
      setActiveTab("Technical Assistance");
    } else if (path.includes("/queries")) {
      setActiveTab("Queries");
    } else if (path.includes("/leave")) {
      setActiveTab("Leave");
    }
  }, [location.pathname]);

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
    const timer = setTimeout(() => setIsLoaded(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Handle responsive behavior
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Close mobile menu when screen size changes to desktop
  useEffect(() => {
    if (!isMobile) {
      setMobileMenuOpen(false);
    }
  }, [isMobile]);

  // Close mobile menu when route changes
  useEffect(() => {
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  }, [children]);

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleNavItemClick = (item: string) => {
    setActiveTab(item);
    // Handle routing
    switch (item) {
      case "Dashboard":
        navigate("/dashboard");
        break;
      case "Internship Program":
        navigate("/internship-program");
        break;
      case "Live Classes":
        navigate("/live-classes");
        break;
      case "Technical Assistance":
        navigate("/technical-assistance");
        break;
      case "Queries":
        navigate("/queries");
        break;
      case "Leave":
        navigate("/leave");
        break;
      default:
        break;
    }
  };

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobile && mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobile, mobileMenuOpen]);

  // Animation classes - respect reduced motion
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  return (
    <div
      className={clsx("min-h-screen bg-gray-50 transition-colors duration-300")}
    >
      {/* Header */}
      <Header
        onMenuToggle={handleMobileMenuToggle}
        showMobileMenu={mobileMenuOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        navItems={navItems}
        isLoaded={isLoaded}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className={clsx(
            "fixed inset-0 bg-black z-20 lg:hidden",
            prefersReducedMotion
              ? "bg-opacity-50"
              : "bg-opacity-0 animate-fadeIn"
          )}
          style={{
            backgroundColor: prefersReducedMotion
              ? "rgba(0,0,0,0.5)"
              : undefined,
            animation: prefersReducedMotion
              ? "none"
              : "fadeToBlack 200ms ease-out forwards",
          }}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content Area */}
      <main
        className={clsx(
          "flex-1 flex flex-col min-h-screen",
          getAnimationClasses(
            "",
            `transform transition-all duration-500 ease-out ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            }`
          ),
          className
        )}
      >
        {/* Breadcrumbs (optional) */}
        {showBreadcrumbs && (
          <div
            className={clsx(
              "bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-3",
              getAnimationClasses(
                "transition-colors duration-300",
                `transform transition-all duration-400 ease-out ${
                  isLoaded
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-2 opacity-0"
                }`
              )
            )}
            style={{ transitionDelay: prefersReducedMotion ? "0ms" : "100ms" }}
          >
            <nav className="flex max-w-7xl mx-auto" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2">
                <li>
                  <div className="flex items-center">
                    <a
                      href="/dashboard"
                      className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors duration-200 hover:underline"
                    >
                      Dashboard
                    </a>
                  </div>
                </li>
                <li>
                  <div className="flex items-center">
                    <svg
                      className={clsx(
                        "flex-shrink-0 h-4 w-4 text-gray-400",
                        !prefersReducedMotion &&
                          "transition-transform duration-200 hover:scale-110"
                      )}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="ml-2 text-sm font-medium text-gray-900">
                      {activeTab}
                    </span>
                  </div>
                </li>
              </ol>
            </nav>
          </div>
        )}

        {/* Page Content */}
        <div
          className={clsx(
            "flex-1",
            getAnimationClasses(
              "",
              `transform transition-all duration-600 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`
            )
          )}
          style={{ transitionDelay: prefersReducedMotion ? "0ms" : "200ms" }}
        >
          {children}
        </div>

        {/* Footer */}
        <footer
          className={clsx(
            "bg-white border-t border-gray-200 px-4 sm:px-6 lg:px-8 py-6 mt-auto",
            getAnimationClasses(
              "transition-colors duration-300",
              `transform transition-all duration-500 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`
            )
          )}
          style={{ transitionDelay: prefersReducedMotion ? "0ms" : "400ms" }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex flex-wrap justify-center md:justify-start space-x-6 mb-4 md:mb-0">
                {navItems.map((item, index) => (
                  <button
                    key={item}
                    onClick={() => handleNavItemClick(item)}
                    className={clsx(
                      "text-sm text-gray-500 hover:text-gray-700 transition-all duration-200",
                      !prefersReducedMotion && "hover:scale-105 hover:underline"
                    )}
                    style={{
                      transitionDelay: prefersReducedMotion
                        ? "0ms"
                        : `${600 + index * 50}ms`,
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div
                className={clsx(
                  "flex items-center space-x-4 mt-2 md:mt-0",
                  getAnimationClasses(
                    "",
                    `transform transition-all duration-400 ease-out ${
                      isLoaded
                        ? "translate-x-0 opacity-100"
                        : "translate-x-4 opacity-0"
                    }`
                  )
                )}
                style={{
                  transitionDelay: prefersReducedMotion ? "0ms" : "800ms",
                }}
              >
                <span className="text-sm text-gray-500">
                  © 2025 Knovista. All rights reserved.
                </span>
                <div className="flex items-center space-x-4">
                  <a
                    href="/privacy"
                    className="text-sm text-gray-500 hover:text-gray-700 transition-all duration-200 hover:underline"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/terms"
                    className="text-sm text-gray-500 hover:text-gray-700 transition-all duration-200 hover:underline"
                  >
                    Terms of Service
                  </a>
                  <a
                    href="/technical-assistance"
                    className="text-sm text-gray-500 hover:text-gray-700 transition-all duration-200 hover:underline"
                  >
                    Technical Assistance
                  </a>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Toast Notifications Container */}
      <div
        id="toast-container"
        className="fixed top-20 right-4 z-50 space-y-2"
        aria-live="polite"
      >
        {/* Toast notifications will be rendered here */}
      </div>

      {/* Scroll to Top Button */}
      <ScrollToTopButton prefersReducedMotion={prefersReducedMotion} />
    </div>
  );
};

// Enhanced Scroll to Top Button Component
const ScrollToTopButton: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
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
      className={clsx(
        "fixed bottom-8 right-8 bg-gradient-to-r from-primary-700 to-primary-800 hover:from-primary-800 hover:to-primary-900 text-white rounded-full p-3 shadow-lg z-40",
        prefersReducedMotion
          ? "transition-colors duration-200"
          : "transition-all duration-200 hover:scale-110 hover:shadow-xl animate-bounce-in"
      )}
      aria-label="Scroll to top"
    >
      <svg
        className={clsx(
          "h-5 w-5",
          !prefersReducedMotion &&
            "transition-transform duration-200 group-hover:scale-110"
        )}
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
