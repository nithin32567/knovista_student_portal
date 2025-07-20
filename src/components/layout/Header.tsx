import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clsx } from "clsx";
import {
  Bell,
  Menu,
  X,
  User,
  Settings,
  LogOut,
  BookOpen,
  BarChart3,
  Users,
  MessageSquare,
  HelpCircle,
} from "lucide-react";
import type { RootState, AppDispatch } from "../../store/store";
import { logout } from "../../store/slices/authSlice";
import Button from "../ui/Button";

interface HeaderProps {
  onMenuToggle?: () => void;
  showMobileMenu?: boolean;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  navItems?: string[];
  isLoaded?: boolean;
  prefersReducedMotion?: boolean;
}

const Header: React.FC<HeaderProps> = ({
  onMenuToggle,
  showMobileMenu = false,
  activeTab = "Dashboard",
  setActiveTab,
  navItems = [
    "Dashboard",
    "Internship Progress",
    "Coursers",
    "Support",
    "Queries",
    "Leave",
  ],
  isLoaded = true,
  prefersReducedMotion = false,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [notifications] = useState([
    {
      id: 1,
      title: "New course available",
      message: "React Advanced Patterns is now live",
      time: "5 min ago",
      unread: true,
    },
    {
      id: 2,
      title: "Assignment due",
      message: "JavaScript Fundamentals assignment due tomorrow",
      time: "1 hour ago",
      unread: true,
    },
    {
      id: 3,
      title: "Course completed",
      message: "Congratulations! You completed Database Design",
      time: "2 hours ago",
      unread: false,
    },
  ]);

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const handleNavItemClick = (item: string) => {
    if (setActiveTab) {
      setActiveTab(item);
    }
    // Handle routing here if needed
    switch (item) {
      case "Dashboard":
        navigate("/dashboard");
        break;
      case "Internship Progress":
        navigate("/internship-progress");
        break;
      case "Coursers":
        navigate("/courses");
        break;
      case "Support":
        navigate("/support");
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

  const unreadCount = notifications.filter((n) => n.unread).length;

  const userMenuItems = [
    { icon: User, label: "Profile", href: "/profile" },
    { icon: BookOpen, label: "My Courses", href: "/courses" },
    { icon: BarChart3, label: "Progress", href: "/progress" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  if (user?.role === "admin") {
    userMenuItems.splice(
      2,
      0,
      { icon: Users, label: "Manage Users", href: "/admin/users" },
      { icon: MessageSquare, label: "Reports", href: "/admin/reports" }
    );
  }

  // Animation helper
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  return (
    <header
      className={clsx(
        "bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40",
        getAnimationClasses(
          "transition-all duration-300",
          `transform ${
            isLoaded
              ? "translate-y-0 opacity-100"
              : "-translate-y-full opacity-0"
          }`
        ),
        isScrolled && !prefersReducedMotion && "shadow-lg",
        isScrolled ? "shadow-sm" : ""
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo and Mobile Menu */}
          <div
            className={clsx(
              "flex items-center",
              getAnimationClasses(
                "",
                `transform transition-all duration-400 ease-out ${
                  isLoaded
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                }`
              )
            )}
            style={{ transitionDelay: prefersReducedMotion ? "0ms" : "100ms" }}
          >
            {/* Mobile Menu Button */}
            <button
              onClick={onMenuToggle}
              className={clsx(
                "lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 mr-2",
                getAnimationClasses(
                  "transition-colors duration-200",
                  "transform hover:scale-110 active:scale-95"
                )
              )}
              aria-label="Toggle mobile menu"
            >
              <div
                className={clsx(
                  !prefersReducedMotion && "transition-transform duration-200"
                )}
              >
                {showMobileMenu ? (
                  <X
                    className={clsx(
                      "h-6 w-6",
                      !prefersReducedMotion && "animate-spin-in"
                    )}
                  />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </div>
            </button>

            {/* Logo */}
            <Link
              to="/dashboard"
              className={clsx(
                "flex items-center group",
                getAnimationClasses(
                  "transition-colors duration-200",
                  "hover:scale-105"
                )
              )}
            >
              <div
                className={clsx(
                  "w-8 h-8 bg-gradient-to-br from-indigo-700 to-indigo-800 rounded-xl flex items-center justify-center mr-3 shadow-sm",
                  getAnimationClasses(
                    "transition-all duration-200",
                    "group-hover:shadow-md group-hover:scale-110 group-hover:rotate-3"
                  )
                )}
              >
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 4v16m0 0l-6-6m6 6l6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors duration-200">
                Knovista
              </span>
            </Link>
          </div>

          {/* Center - Navigation (Desktop only) */}
          <nav
            className={clsx(
              "hidden lg:flex space-x-8",
              getAnimationClasses(
                "",
                `transform transition-all duration-500 ease-out ${
                  isLoaded
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-2 opacity-0"
                }`
              )
            )}
            style={{ transitionDelay: prefersReducedMotion ? "0ms" : "200ms" }}
          >
            {navItems.map((item, index) => (
              <button
                key={item}
                onClick={() => handleNavItemClick(item)}
                className={clsx(
                  "px-3 py-2 text-sm font-medium border-b-2 relative",
                  getAnimationClasses(
                    "transition-all duration-200",
                    "hover:scale-105"
                  ),
                  activeTab === item
                    ? "text-indigo-700 dark:text-indigo-400 border-indigo-700 dark:border-indigo-400"
                    : "text-gray-700 dark:text-gray-300 hover:text-indigo-700 dark:hover:text-indigo-400 border-transparent hover:border-indigo-300"
                )}
                style={{
                  transitionDelay: prefersReducedMotion
                    ? "0ms"
                    : `${300 + index * 50}ms`,
                }}
              >
                {item}
                {/* Active indicator */}
                {activeTab === item && !prefersReducedMotion && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-700 dark:bg-indigo-400 animate-slideIn" />
                )}
              </button>
            ))}
          </nav>

          {/* Right Section - Notifications and User */}
          <div
            className={clsx(
              "flex items-center space-x-4",
              getAnimationClasses(
                "",
                `transform transition-all duration-400 ease-out ${
                  isLoaded
                    ? "translate-x-0 opacity-100"
                    : "translate-x-4 opacity-0"
                }`
              )
            )}
            style={{ transitionDelay: prefersReducedMotion ? "0ms" : "600ms" }}
          >
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={clsx(
                  "p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative",
                  getAnimationClasses(
                    "transition-colors duration-200",
                    "hover:scale-110 active:scale-95"
                  )
                )}
              >
                <Bell
                  className={clsx(
                    "h-5 w-5",
                    unreadCount > 0 && !prefersReducedMotion && "animate-pulse"
                  )}
                />
                {unreadCount > 0 && (
                  <span
                    className={clsx(
                      "absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center",
                      !prefersReducedMotion && "animate-bounce"
                    )}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowNotifications(false)}
                  />
                  <div
                    className={clsx(
                      "absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20",
                      getAnimationClasses("", "animate-slideDown")
                    )}
                  >
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Notifications
                        </h3>
                        {unreadCount > 0 && (
                          <span className="text-sm text-indigo-600 dark:text-indigo-400">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notification, index) => (
                        <div
                          key={notification.id}
                          className={clsx(
                            "p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer",
                            getAnimationClasses(
                              "transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-700",
                              "hover:scale-[1.02]"
                            ),
                            notification.unread &&
                              "bg-indigo-50 dark:bg-indigo-900/20"
                          )}
                          style={{
                            transitionDelay: prefersReducedMotion
                              ? "0ms"
                              : `${index * 50}ms`,
                          }}
                        >
                          <div className="flex items-start space-x-3">
                            <div
                              className={clsx(
                                "w-2 h-2 rounded-full mt-2",
                                notification.unread
                                  ? "bg-indigo-600"
                                  : "bg-gray-300",
                                notification.unread &&
                                  !prefersReducedMotion &&
                                  "animate-pulse"
                              )}
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {notification.title}
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                                {notification.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                      <Button
                        variant="ghost"
                        size="sm"
                        fullWidth
                        animated={!prefersReducedMotion}
                      >
                        View All Notifications
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={clsx(
                  "w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center shadow-sm",
                  getAnimationClasses(
                    "transition-all duration-200 hover:bg-orange-500",
                    "hover:scale-110 hover:shadow-md active:scale-95"
                  )
                )}
              >
                <User size={16} className="text-white" />
              </button>

              {/* User Dropdown */}
              {showUserMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <div
                    className={clsx(
                      "absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20",
                      getAnimationClasses("", "animate-slideDown")
                    )}
                  >
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {user?.name || "Midhun"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {user?.role || "Student"}
                      </p>
                    </div>
                    <div className="py-2">
                      {userMenuItems.map((item, index) => (
                        <Link
                          key={index}
                          to={item.href}
                          onClick={() => setShowUserMenu(false)}
                          className={clsx(
                            "flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300",
                            getAnimationClasses(
                              "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-700",
                              "hover:scale-105 hover:translate-x-1"
                            )
                          )}
                          style={{
                            transitionDelay: prefersReducedMotion
                              ? "0ms"
                              : `${index * 30}ms`,
                          }}
                        >
                          <item.icon
                            className={clsx(
                              "h-4 w-4 mr-3",
                              getAnimationClasses(
                                "transition-colors duration-200",
                                "group-hover:scale-110"
                              )
                            )}
                          />
                          {item.label}
                        </Link>
                      ))}

                      <hr className="my-2 border-gray-200 dark:border-gray-600" />

                      <Link
                        to="/help"
                        onClick={() => setShowUserMenu(false)}
                        className={clsx(
                          "flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300",
                          getAnimationClasses(
                            "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-700",
                            "hover:scale-105 hover:translate-x-1"
                          )
                        )}
                      >
                        <HelpCircle className="h-4 w-4 mr-3" />
                        Help & Support
                      </Link>

                      <button
                        onClick={handleLogout}
                        className={clsx(
                          "w-full flex items-center px-4 py-2 text-sm text-red-600",
                          getAnimationClasses(
                            "transition-colors duration-200 hover:bg-red-50 dark:hover:bg-red-900/20",
                            "hover:scale-105 hover:translate-x-1"
                          )
                        )}
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {showMobileMenu && (
          <div
            className={clsx(
              "lg:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800",
              getAnimationClasses("", "animate-slideDown")
            )}
          >
            <div className="px-4 py-2 space-y-1">
              {navItems.map((item, index) => (
                <button
                  key={item}
                  onClick={() => handleNavItemClick(item)}
                  className={clsx(
                    "block w-full text-left px-3 py-2 text-sm font-medium rounded-md",
                    getAnimationClasses(
                      "transition-colors duration-200",
                      "hover:scale-105 hover:translate-x-1"
                    ),
                    activeTab === item
                      ? "text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
                      : "text-gray-700 dark:text-gray-300 hover:text-indigo-700 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                  )}
                  style={{
                    transitionDelay: prefersReducedMotion
                      ? "0ms"
                      : `${index * 50}ms`,
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
