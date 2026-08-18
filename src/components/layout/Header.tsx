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
  Users,
  MessageSquare,
  HelpCircle,
} from "lucide-react";
import type { RootState, AppDispatch } from "../../store/store";
import { logout } from "../../store/slices/authSlice";
import {
  useGetStudentNotificationsQuery,
  useMarkNotificationsViewedMutation,
  useLoginStatusMutation,
} from "../../store/api/apiSlice";
import Button from "../ui/Button";
import logo from "../../assets/knovista.png";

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
  navItems = ["Dashboard", "Internship Program", "Support", "Queries", "Leave"],
  isLoaded = true,
  prefersReducedMotion = false,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [updateLoginStatus] = useLoginStatusMutation();

  // Fetch notifications from API with automatic polling
  const { data: notificationsData } = useGetStudentNotificationsQuery(
    { student_id: user?.id || 0 },
    {
      skip: !user?.id,
      pollingInterval: 30000, // Poll every 30 seconds
      refetchOnMountOrArgChange: true, // Refetch when component mounts
      refetchOnFocus: true, // Refetch when window regains focus
    }
  );

  const [markNotificationsViewed] = useMarkNotificationsViewedMutation();

  const notifications = notificationsData?.data?.notifications || [];
  const unreadCount = notificationsData?.data?.new_count || 0;

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Call loginStatus every 5 minutes after login
  useEffect(() => {
  if (!user?.id) return;

  const student_id = String(user.id);

  // Single immediate call on mount/user change
  const callLoginStatus = () => {
    updateLoginStatus({ student_id, login_type: "login" }).catch(console.error);
  };

  callLoginStatus(); // Call once immediately

  // Set up interval for every 5 minutes
  const intervalId = setInterval(callLoginStatus, 5 * 60 * 1000);

  return () => clearInterval(intervalId);
}, [user?.id, updateLoginStatus]); // Only depend on user.id and mutation

  const handleLogout = async () => {
    try {
      // Assuming you have current user ID stored in state or context
      const student_id = String(user?.id);
      if (student_id) {
        await updateLoginStatus({ student_id, login_type: "logout" }).unwrap();
      }
    } catch (err) {
      console.error("Failed to update logout status", err);
    }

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

  // Helper function to format notification time
  const getRelativeTime = (timestamp: string) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffMs = now.getTime() - notificationTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  // Handle marking all notifications as viewed
  const handleMarkAllAsViewed = async () => {
    if (user?.id) {
      try {
        await markNotificationsViewed({ student_id: user.id }).unwrap();
      } catch (error) {
        console.error("Failed to mark notifications as viewed:", error);
      }
    }
  };

  const userMenuItems = [
    { icon: User, label: "Profile", href: "/dashboard" },
    { icon: BookOpen, label: "Internships", href: "/internship-program" },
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
        "bg-white border-b border-gray-200 sticky top-0 z-40",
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
                "lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 mr-2",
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
                  "mr-3 flex items-center justify-center",
                  getAnimationClasses(
                    "transition-all duration-200",
                    "group-hover:scale-110"
                  )
                )}
              >
                <img src={logo} alt="Knovista" className="h-8 w-auto" />
              </div>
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
                    ? "text-primary-700 border-primary-700"
                    : "text-gray-700 hover:text-primary-700 border-transparent hover:border-primary-300"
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
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-700 animate-slideIn" />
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
                  "p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg relative",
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
                      "absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-20",
                      getAnimationClasses("", "animate-slideDown")
                    )}
                  >
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Notifications
                          </h3>
                          {unreadCount > 0 && (
                            <span className="text-xs text-primary-600">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllAsViewed}
                            className="text-xs text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No notifications</p>
                        </div>
                      ) : (
                        notifications.map((notification, index) => (
                          <div
                            key={notification.id}
                            className={clsx(
                              "p-4 border-b border-gray-100 cursor-pointer",
                              getAnimationClasses(
                                "transition-colors duration-200 hover:bg-gray-50",
                                ""
                              ),
                              notification.status === "new" &&
                                "bg-primary-50/20"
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
                                  notification.status === "new"
                                    ? "bg-primary-600"
                                    : "bg-gray-300",
                                  notification.status === "new" &&
                                    !prefersReducedMotion &&
                                    "animate-pulse"
                                )}
                              />
                              <div className="flex-1">
                                <p className="text-sm text-gray-900">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                  {getRelativeTime(notification.created_at)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="p-4 border-t border-gray-200">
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
                      "absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20",
                      getAnimationClasses("", "animate-slideDown")
                    )}
                  >
                    <div className="p-4 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">
                        {user?.name || "Midhun"}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {"Intern"}
                      </p>
                    </div>
                    <div className="py-2">
                      {userMenuItems.map((item, index) => (
                        <Link
                          key={index}
                          to={item.href}
                          onClick={() => setShowUserMenu(false)}
                          className={clsx(
                            "flex items-center px-4 py-2 text-sm text-gray-700",
                            getAnimationClasses(
                              "transition-colors duration-200 hover:bg-gray-100",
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

                      <hr className="my-2 border-gray-200" />

                      <Link
                        to="/technical-assistance"
                        onClick={() => setShowUserMenu(false)}
                        className={clsx(
                          "flex items-center px-4 py-2 text-sm text-gray-700",
                          getAnimationClasses(
                            "transition-colors duration-200 hover:bg-gray-100",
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
                            "transition-colors duration-200 hover:bg-red-50/20",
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
              "lg:hidden border-t border-gray-200 bg-white",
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
                      ? "text-primary-700 bg-primary-50/20"
                      : "text-gray-700 hover:text-primary-700 hover:bg-gray-50"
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
