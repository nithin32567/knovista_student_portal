import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { clsx } from "clsx";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  BarChart3,
  Calendar,
  MessageSquare,
  Settings,
  Users,
  FileText,
  TrendingUp,
  Award,
  Clock,
  Bell,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  Plus,
} from "lucide-react";
import type { RootState } from "../../store/store";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  children?: NavItem[];
  roles?: ("student" | "admin")[];
}

interface NavSectionProps {
  title: string;
  items: NavItem[];
  userRole: "student" | "admin";
}

interface NavItemProps {
  item: NavItem;
  isActive: boolean;
  depth?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [expandedItems, setExpandedItems] = React.useState<string[]>([
    "courses",
  ]);

  const toggleExpanded = (label: string) => {
    setExpandedItems((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label]
    );
  };

  // Navigation items configuration
  const navigationSections: { title: string; items: NavItem[] }[] = [
    {
      title: "Main",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          label: "My Courses",
          href: "/courses",
          icon: BookOpen,
          badge: "3",
          children: [
            { label: "All Courses", href: "/courses", icon: BookOpen },
            {
              label: "In Progress",
              href: "/courses/progress",
              icon: Clock,
              badge: "2",
            },
            { label: "Completed", href: "/courses/completed", icon: Award },
            {
              label: "Favorites",
              href: "/courses/favorites",
              icon: GraduationCap,
            },
          ],
        },
        {
          label: "Learning Path",
          href: "/learning-path",
          icon: TrendingUp,
          roles: ["student"],
        },
        {
          label: "Assignments",
          href: "/assignments",
          icon: FileText,
          badge: "2",
          roles: ["student"],
        },
      ],
    },
    {
      title: "Analytics",
      items: [
        {
          label: "Progress",
          href: "/progress",
          icon: BarChart3,
          roles: ["student"],
        },
        {
          label: "Certificates",
          href: "/certificates",
          icon: Award,
          roles: ["student"],
        },
        {
          label: "Reports",
          href: "/admin/reports",
          icon: FileText,
          roles: ["admin"],
        },
        {
          label: "Analytics",
          href: "/admin/analytics",
          icon: TrendingUp,
          roles: ["admin"],
        },
      ],
    },
    {
      title: "Communication",
      items: [
        {
          label: "Messages",
          href: "/messages",
          icon: MessageSquare,
          badge: "5",
        },
        {
          label: "Notifications",
          href: "/notifications",
          icon: Bell,
          badge: "12",
        },
        {
          label: "Calendar",
          href: "/calendar",
          icon: Calendar,
        },
      ],
    },
    {
      title: "Management",
      items: [
        {
          label: "Users",
          href: "/admin/users",
          icon: Users,
          roles: ["admin"],
          children: [
            { label: "All Users", href: "/admin/users", icon: Users },
            {
              label: "Students",
              href: "/admin/users/students",
              icon: GraduationCap,
            },
            {
              label: "Instructors",
              href: "/admin/users/instructors",
              icon: Users,
            },
            { label: "Add User", href: "/admin/users/add", icon: Plus },
          ],
        },
        {
          label: "Course Management",
          href: "/admin/courses",
          icon: BookOpen,
          roles: ["admin"],
        },
      ],
    },
    {
      title: "Settings",
      items: [
        {
          label: "Settings",
          href: "/settings",
          icon: Settings,
        },
        {
          label: "Help & Support",
          href: "/help",
          icon: HelpCircle,
        },
      ],
    },
  ];

  const NavItemComponent: React.FC<NavItemProps> = ({
    item,
    isActive,
    depth = 0,
  }) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.label);
    const paddingLeft = depth === 0 ? "pl-3" : depth === 1 ? "pl-8" : "pl-12";

    if (hasChildren) {
      return (
        <div>
          <button
            onClick={() => toggleExpanded(item.label)}
            className={clsx(
              "w-full flex items-center justify-between py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200",
              paddingLeft,
              isActive || isExpanded
                ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            )}
          >
            <div className="flex items-center">
              <item.icon className="h-5 w-5 mr-3 flex-shrink-0" />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-2 px-2 py-0.5 bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-300 text-xs rounded-full">
                  {item.badge}
                </span>
              )}
            </div>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>

          {isExpanded && (
            <div className="mt-1 space-y-1">
              {item.children.map((child, index) => {
                const childIsActive = location.pathname === child.href;
                return (
                  <NavItemComponent
                    key={index}
                    item={child}
                    isActive={childIsActive}
                    depth={depth + 1}
                  />
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        to={item.href}
        onClick={onClose}
        className={clsx(
          "flex items-center py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200",
          paddingLeft,
          isActive
            ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-r-2 border-primary-600"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
        )}
      >
        <item.icon className="h-5 w-5 mr-3 flex-shrink-0" />
        <span className="flex-1">{item.label}</span>
        {item.badge && (
          <span
            className={clsx(
              "px-2 py-0.5 text-xs rounded-full",
              isActive
                ? "bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-300"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
            )}
          >
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  const NavSection: React.FC<NavSectionProps> = ({
    title,
    items,
    userRole,
  }) => {
    const filteredItems = items.filter(
      (item) => !item.roles || item.roles.includes(userRole)
    );

    if (filteredItems.length === 0) return null;

    return (
      <div className="mb-6">
        <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {title}
        </h3>
        <div className="space-y-1">
          {filteredItems.map((item, index) => {
            const isActive =
              location.pathname === item.href ||
              (item.children &&
                item.children.some(
                  (child) => location.pathname === child.href
                ));

            return (
              <NavItemComponent key={index} item={item} isActive={isActive} />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity lg:hidden z-20"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={clsx(
          "fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 dark:border-gray-700 lg:hidden">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mr-3">
              <span className="text-white font-bold text-sm">K</span>
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Knovista
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            ×
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                {user?.role || "Student"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4 overflow-y-auto">
          {navigationSections.map((section, index) => (
            <NavSection
              key={index}
              title={section.title}
              items={section.items}
              userRole={user?.role || "student"}
            />
          ))}
        </nav>

        {/* Bottom Action */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <Link
            to="/courses/browse"
            className="flex items-center justify-center w-full py-2 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
          >
            <Plus className="h-4 w-4 mr-2" />
            Browse Courses
          </Link>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
