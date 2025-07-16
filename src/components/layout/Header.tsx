import React, { useState } from "react";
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
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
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

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo and Mobile Menu */}
          <div className="flex items-center">
            {/* Mobile Menu Button */}
            <button
              onClick={onMenuToggle}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors mr-2"
              aria-label="Toggle mobile menu"
            >
              {showMobileMenu ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>

            {/* Logo */}
            <Link to="/dashboard" className="flex items-center">
              <div className="w-8 h-8 bg-indigo-700 rounded-xl flex items-center justify-center mr-3">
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
              <span className="text-xl font-semibold text-gray-900 dark:text-white">
                Knovista
              </span>
            </Link>
          </div>

          {/* Center - Navigation (Desktop only) */}
          <nav className="hidden lg:flex space-x-8">
            {navItems.map((item) => (
              <button
                key={item}
                onClick={() => handleNavItemClick(item)}
                className={clsx(
                  "px-3 py-2 text-sm font-medium transition-colors border-b-2",
                  activeTab === item
                    ? "text-indigo-700 dark:text-indigo-400 border-indigo-700 dark:border-indigo-400"
                    : "text-gray-700 dark:text-gray-300 hover:text-indigo-700 dark:hover:text-indigo-400 border-transparent"
                )}
              >
                {item}
              </button>
            ))}
          </nav>

          {/* Right Section - Notifications and User */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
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
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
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
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={clsx(
                            "p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer",
                            notification.unread &&
                              "bg-indigo-50 dark:bg-indigo-900/20"
                          )}
                        >
                          <div className="flex items-start space-x-3">
                            <div
                              className={clsx(
                                "w-2 h-2 rounded-full mt-2",
                                notification.unread
                                  ? "bg-indigo-600"
                                  : "bg-gray-300"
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
                      <Button variant="ghost" size="sm" fullWidth>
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
                className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center hover:bg-orange-500 transition-colors"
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
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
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
                          className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <item.icon className="h-4 w-4 mr-3" />
                          {item.label}
                        </Link>
                      ))}

                      <hr className="my-2 border-gray-200 dark:border-gray-600" />

                      <Link
                        to="/help"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <HelpCircle className="h-4 w-4 mr-3" />
                        Help & Support
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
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
          <div className="lg:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="px-4 py-2 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item}
                  onClick={() => handleNavItemClick(item)}
                  className={clsx(
                    "block w-full text-left px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    activeTab === item
                      ? "text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20"
                      : "text-gray-700 dark:text-gray-300 hover:text-indigo-700 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                  )}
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
