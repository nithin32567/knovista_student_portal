import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Bell,
  BookOpen,
  CalendarClock,
  HelpCircle,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sun,
  Video,
  MessagesSquare,
} from "lucide-react";
import type { AppDispatch, RootState } from "../../store/store";
import { logout } from "../../store/slices/authSlice";
import {
  useGetStudentNotificationsQuery,
  useLoginStatusMutation,
  useMarkNotificationsViewedMutation,
} from "../../store/api/apiSlice";

export interface SearchableItem {
  id: string;
  label: string;
  meta: string;
  to: string;
  kind: "topic" | "class" | "page";
}

interface StudentHeaderProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  queriesBadgeCount: number;
  searchItems: SearchableItem[];
  onOpenExtensionModal: () => void;
  onOpenChat: () => void;
}

const getInitials = (name?: string | null) => {
  if (!name?.trim()) return "ST";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getRelativeTime = (timestamp: string) => {
  const now = new Date();
  const t = new Date(timestamp);
  const diffMs = now.getTime() - t.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
};

const StudentHeader: React.FC<StudentHeaderProps> = ({
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  queriesBadgeCount,
  searchItems,
  onOpenExtensionModal,
  onOpenChat,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const [updateLoginStatus] = useLoginStatusMutation();

  // Preserve exact polling and refetch behavior from Header.tsx
  const { data: notificationsData } = useGetStudentNotificationsQuery(
    { student_id: user?.id || 0 },
    {
      skip: !user?.id,
      pollingInterval: 30000,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }
  );
  const [markNotificationsViewed] = useMarkNotificationsViewedMutation();

  const notifications = notificationsData?.data?.notifications || [];
  const unreadCount = notificationsData?.data?.new_count || 0;

  // Preserve exact 5-minute login heartbeat from Header.tsx
  useEffect(() => {
    if (!user?.id) return;
    const student_id = String(user.id);
    const callLoginStatus = () => {
      updateLoginStatus({ student_id, login_type: "login" }).catch(console.error);
    };
    callLoginStatus();
    const intervalId = setInterval(callLoginStatus, 5 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, [user?.id, updateLoginStatus]);

  // Ctrl+K / Cmd+K focuses search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === "Escape") {
        setSearchFocused(false);
        setShowNotifications(false);
        setShowUserMenu(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close search popover when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return searchItems.slice(0, 6);
    return searchItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(trimmed) ||
          item.meta.toLowerCase().includes(trimmed)
      )
      .slice(0, 8);
  }, [query, searchItems]);

  const handleMarkAllAsViewed = async () => {
    if (!user?.id) return;
    try {
      await markNotificationsViewed({ student_id: user.id }).unwrap();
    } catch (error) {
      console.error("Failed to mark notifications as viewed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      const student_id = String(user?.id);
      if (student_id && user?.id) {
        await updateLoginStatus({ student_id, login_type: "logout" }).unwrap();
      }
    } catch (err) {
      console.error("Failed to update logout status", err);
    }
    dispatch(logout());
    navigate("/login");
  };

  const initials = getInitials(user?.name);

  return (
    <header className="sd-header">
      {/* Mobile menu trigger (Figma 60:6) */}
      <button
        type="button"
        onClick={onOpenMobileMenu}
        className="sd-icon-btn lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} strokeWidth={1.7} />
      </button>

      {/* Search bar (Figma 38:87) */}
      <div ref={searchBoxRef} className="relative hidden flex-1 sm:block sm:max-w-[380px]">
        <label className="sd-search-pill cursor-text">
          <Search
            size={16}
            strokeWidth={1.7}
            className="flex-shrink-0"
            style={{ color: "var(--sd-text-muted)" }}
          />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            placeholder="Search lessons and recordings"
            aria-label="Search lessons and recordings"
            className="min-w-0 flex-1 border-0 bg-transparent text-[14px] leading-none outline-none placeholder:opacity-100"
            style={{
              color: "var(--sd-text)",
              backgroundColor: "transparent",
            }}
          />
          <span className="sd-kbd">Ctrl K</span>
        </label>

        {searchFocused && (
          <div
            className="sd-popover absolute left-0 right-0 top-[calc(100%+8px)] z-40 max-h-[340px] overflow-y-auto p-2"
            role="listbox"
            aria-label="Search results"
          >
            {filteredResults.length === 0 ? (
              <p
                className="px-3 py-6 text-center text-[13px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                No matches for "{query}".
              </p>
            ) : (
              filteredResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSearchFocused(false);
                    setQuery("");
                    navigate(item.to);
                  }}
                  className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:opacity-90"
                  style={{ color: "var(--sd-text)" }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      "var(--sd-surface-subtle)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  <span
                    className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor:
                        item.kind === "class"
                          ? "var(--sd-purple-soft)"
                          : item.kind === "topic"
                          ? "var(--sd-accent-soft)"
                          : "var(--sd-surface-subtle)",
                      color:
                        item.kind === "class"
                          ? "var(--sd-purple-text)"
                          : item.kind === "topic"
                          ? "var(--sd-accent-text)"
                          : "var(--sd-text-muted)",
                    }}
                  >
                    {item.kind === "class" ? (
                      <Video size={14} />
                    ) : (
                      <BookOpen size={14} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold">
                      {item.label}
                    </span>
                    <span
                      className="block truncate text-[12px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      {item.meta}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right actions cluster (Figma 38:96) */}
      <div className="ml-auto flex items-center gap-2">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="sd-icon-btn"
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
        >
          {theme === "dark" ? (
            <Sun size={18} strokeWidth={1.6} />
          ) : (
            <Moon size={18} strokeWidth={1.6} />
          )}
        </button>

        {/* Queries quick link (hidden on narrow mobile to match Figma 60:9) */}
        <Link
          to="/queries"
          className="sd-icon-btn hidden sm:inline-flex"
          aria-label={
            queriesBadgeCount > 0
              ? `Queries, ${queriesBadgeCount} updates`
              : "Queries"
          }
          title="Queries"
        >
          <MessageSquare size={18} strokeWidth={1.6} />
          {queriesBadgeCount > 0 && <span className="sd-unread-dot" />}
        </Link>

        {/* Notifications bell dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowUserMenu(false);
            }}
            className="sd-icon-btn"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            aria-expanded={showNotifications}
          >
            <Bell size={18} strokeWidth={1.6} />
            {unreadCount > 0 && <span className="sd-unread-dot" />}
          </button>

          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setShowNotifications(false)}
                aria-hidden="true"
              />
              <div className="sd-popover absolute right-0 top-[calc(100%+8px)] z-30 w-[320px] max-w-[90vw] overflow-hidden">
                <div className="sd-divider-b flex items-center justify-between px-4 py-3">
                  <div>
                    <h3
                      className="text-[15px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span
                        className="text-[12px] font-medium"
                        style={{ color: "var(--sd-accent-text)" }}
                      >
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsViewed}
                      className="sd-link-accent text-[12px]"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-[340px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div
                      className="px-4 py-8 text-center"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      <Bell className="mx-auto mb-2 opacity-40" size={28} />
                      <p className="text-[13px]">No notifications</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className="sd-divider-b px-4 py-3 last:border-b-0"
                        style={{
                          backgroundColor:
                            n.status === "new"
                              ? "var(--sd-accent-soft)"
                              : "transparent",
                        }}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                n.status === "new"
                                  ? "var(--sd-accent)"
                                  : "var(--sd-border-strong)",
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className="text-[13px] leading-[19px]"
                              style={{ color: "var(--sd-text)" }}
                            >
                              {n.message}
                            </p>
                            <p
                              className="mt-1 text-[11.5px]"
                              style={{ color: "var(--sd-text-muted)" }}
                            >
                              {getRelativeTime(n.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User initials avatar & menu (Figma 38:109) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowUserMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label={`Account menu for ${user?.name || "Student"}`}
            aria-expanded={showUserMenu}
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full text-[12px] leading-[18.6px] font-semibold text-white transition hover:brightness-110"
            style={{ backgroundColor: "var(--sd-purple)" }}
          >
            {initials}
          </button>

          {showUserMenu && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setShowUserMenu(false)}
                aria-hidden="true"
              />
              <div className="sd-popover absolute right-0 top-[calc(100%+8px)] z-30 w-[216px] overflow-hidden py-1.5">
                <div className="sd-divider-b px-4 py-2.5">
                  <p
                    className="truncate text-[13.5px] font-bold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    {user?.name || "Student"}
                  </p>
                  <p
                    className="text-[12px]"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    Intern
                  </p>
                </div>

                <div className="py-1">
                  <Link
                    to="/internship-program"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] transition-opacity hover:opacity-80"
                    style={{ color: "var(--sd-text)" }}
                  >
                    <BookOpen size={15} />
                    <span>Internship Program</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenExtensionModal();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] transition-opacity hover:opacity-80"
                    style={{ color: "var(--sd-text)" }}
                  >
                    <CalendarClock size={15} />
                    <span>Request extension</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onOpenChat();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] transition-opacity hover:opacity-80"
                    style={{ color: "var(--sd-text)" }}
                  >
                    <MessagesSquare size={15} />
                    <span>Live chat</span>
                  </button>
                  <Link
                    to="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] transition-opacity hover:opacity-80"
                    style={{ color: "var(--sd-text)" }}
                  >
                    <Settings size={15} />
                    <span>Settings</span>
                  </Link>
                  <Link
                    to="/technical-assistance"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-[13px] transition-opacity hover:opacity-80"
                    style={{ color: "var(--sd-text)" }}
                  >
                    <HelpCircle size={15} />
                    <span>Help & Support</span>
                  </Link>
                </div>

                <div className="sd-divider-t pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] font-medium transition-opacity hover:opacity-80"
                    style={{ color: "var(--sd-danger)" }}
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default StudentHeader;

