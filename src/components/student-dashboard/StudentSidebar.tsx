import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  LayoutGrid,
  BookOpen,
  Video,
  MessageSquare,
  CalendarClock,
  Headphones,
  MessagesSquare,
  Settings,
  X,
} from "lucide-react";
import logoLight from "../../assets/student-dashboard/knovista-logo-light.png";
import logoDark from "../../assets/student-dashboard/knovista-logo-dark.png";
import mentorHelpImg from "../../assets/student-dashboard/mentor-help.png";

export interface MentorContactSummary {
  name: string;
  mobile: string;
}

export type StudentNavKey =
  | "dashboard"
  | "internship-program"
  | "live-classes"
  | "queries"
  | "leave"
  | "technical-assistance"
  | "settings";

interface StudentSidebarProps {
  theme: "light" | "dark";
  activeNav?: StudentNavKey;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  nextClassTime?: string | null;
  queriesBadgeCount: number;
  personalMentor: MentorContactSummary | null;
  activeTopicName?: string | null;
  isDemoIntern: boolean;
  isOpeningChat: boolean;
  onOpenChat: () => void;
}

const StudentSidebar: React.FC<StudentSidebarProps> = ({
  theme,
  activeNav = "dashboard",
  mobileOpen,
  onCloseMobile,
  nextClassTime,
  queriesBadgeCount,
  personalMentor,
  activeTopicName,
  isDemoIntern,
  isOpeningChat,
  onOpenChat,
}) => {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen, onCloseMobile]);

  const logoSrc = theme === "dark" ? logoDark : logoLight;
  const mentorPhoneDigits = personalMentor?.mobile?.replace(/\D/g, "") ?? "";
  const mentorFirstName = personalMentor?.name?.split(" ")[0] || "Your mentor";
  const whatsappText = activeTopicName
    ? `Hi ${mentorFirstName}, I need help with the topic "${activeTopicName}".`
    : `Hi ${mentorFirstName}, I have a question about my internship topic.`;
  const whatsappUrl =
    mentorPhoneDigits && !isDemoIntern
      ? `https://wa.me/${mentorPhoneDigits}?text=${encodeURIComponent(whatsappText)}`
      : null;

  const renderContent = (isDrawer: boolean) => (
    <aside
      className={`sd-sidebar ${isDrawer ? "h-full w-[264px] max-w-[85vw] overflow-y-auto" : "sd-sidebar-desktop sticky top-0 h-screen overflow-y-auto"}`}
      aria-label="Main menu"
    >
      {/* Brand header */}
      <div className="flex items-center justify-between px-[10px] py-[4px]">
        <Link
          to="/dashboard"
          onClick={onCloseMobile}
          aria-label="Knovista home"
          className="inline-flex items-center"
        >
          <img
            src={logoSrc}
            alt="Knovista"
            className="h-[34px] w-[110px] object-contain object-left"
          />
        </Link>
        {isDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="sd-icon-btn-sm"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Primary navigation */}
      <div className="flex flex-col">
        <p
          className="px-3 py-[6px] text-[11.5px] leading-[17.8px] font-semibold uppercase"
          style={{
            color: "var(--sd-text-muted)",
            letterSpacing: "0.92px",
          }}
        >
          Menu
        </p>

        <nav className="mt-[2px] flex flex-col gap-[3px]" aria-label="Main">
          <Link
            to="/dashboard"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "dashboard" ? "true" : "false"}
            aria-current={activeNav === "dashboard" ? "page" : undefined}
          >
            <LayoutGrid className="sd-nav-icon" strokeWidth={1.6} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/internship-program"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "internship-program" ? "true" : "false"}
            aria-current={activeNav === "internship-program" ? "page" : undefined}
          >
            <BookOpen className="sd-nav-icon" strokeWidth={1.6} />
            <span>Internship Program</span>
          </Link>

          <Link
            to="/live-classes"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "live-classes" ? "true" : "false"}
            aria-current={activeNav === "live-classes" ? "page" : undefined}
          >
            <Video className="sd-nav-icon" strokeWidth={1.6} />
            <span>Live Classes</span>
            {nextClassTime && (
              <span
                className="ml-auto text-[12px] leading-[18.6px] font-semibold whitespace-nowrap"
                style={{ color: "var(--sd-purple-text)" }}
              >
                {nextClassTime}
              </span>
            )}
          </Link>

          <Link
            to="/queries"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "queries" ? "true" : "false"}
            aria-current={activeNav === "queries" ? "page" : undefined}
          >
            <MessageSquare className="sd-nav-icon" strokeWidth={1.6} />
            <span>Queries</span>
            {queriesBadgeCount > 0 && (
              <span
                className="ml-auto inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[10px] px-[6px] text-[11.5px] leading-[17.8px] font-semibold text-white"
                style={{ backgroundColor: "var(--sd-danger)" }}
                aria-label={`${queriesBadgeCount} updates`}
              >
                {queriesBadgeCount > 99 ? "99+" : queriesBadgeCount}
              </span>
            )}
          </Link>

          <Link
            to="/leave"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "leave" ? "true" : "false"}
            aria-current={activeNav === "leave" ? "page" : undefined}
          >
            <CalendarClock className="sd-nav-icon" strokeWidth={1.6} />
            <span>Leave and support</span>
          </Link>

          <Link
            to="/technical-assistance"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "technical-assistance" ? "true" : "false"}
            aria-current={activeNav === "technical-assistance" ? "page" : undefined}
          >
            <Headphones className="sd-nav-icon" strokeWidth={1.6} />
            <span>Technical assistance</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenChat();
            }}
            disabled={isOpeningChat}
            className="sd-nav-item disabled:opacity-60"
            aria-busy={isOpeningChat}
          >
            <MessagesSquare className="sd-nav-icon" strokeWidth={1.6} />
            <span>{isOpeningChat ? "Opening chat..." : "Live chat"}</span>
          </button>

          <Link
            to="/settings"
            onClick={onCloseMobile}
            className="sd-nav-item"
            data-active={activeNav === "settings" ? "true" : "false"}
            aria-current={activeNav === "settings" ? "page" : undefined}
          >
            <Settings className="sd-nav-icon" strokeWidth={1.6} />
            <span>Settings</span>
          </Link>
        </nav>
      </div>

      {/* Bottom Mentor Help Promo Card (Figma 38:71 / 49:71) */}
      <div className="mt-auto pt-4">
        <div className="sd-promo-card flex flex-col">
          <div className="h-[151px] w-full overflow-hidden">
            <img
              src={mentorHelpImg}
              alt="Personal mentor helping a student"
              className="h-full w-full object-cover object-top mix-blend-multiply"
            />
          </div>
          <div className="flex flex-col gap-[6px] px-4 pb-4 pt-1">
            <h3
              className="text-[15px] leading-[23.25px] font-bold"
              style={{ color: "var(--sd-promo-title)" }}
            >
              Stuck on a topic?
            </h3>
            <p
              className="text-[13px] leading-[18.85px]"
              style={{ color: "var(--sd-promo-body)" }}
            >
              {personalMentor
                ? `${mentorFirstName}, your personal mentor, answers on WhatsApp. Mention the topic name so they can pull up your work.`
                : "Reach out to your mentor team from Technical assistance whenever you need help with a topic."}
            </p>
            <div className="pt-[6px]">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[32px] w-full items-center justify-center rounded-full px-3 text-[13px] leading-none font-semibold transition hover:brightness-95"
                  style={{
                    backgroundColor: "var(--sd-promo-btn)",
                    color: "var(--sd-promo-btn-text)",
                  }}
                >
                  Message on WhatsApp
                </a>
              ) : (
                <Link
                  to="/technical-assistance"
                  onClick={onCloseMobile}
                  className="inline-flex h-[32px] w-full items-center justify-center rounded-full px-3 text-[13px] leading-none font-semibold transition hover:brightness-95"
                  style={{
                    backgroundColor: "var(--sd-promo-btn)",
                    color: "var(--sd-promo-btn-text)",
                  }}
                >
                  {isDemoIntern ? "View support options" : "Contact mentor"}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      {renderContent(false)}

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{renderContent(true)}</div>
        </div>
      )}
    </>
  );
};

export default StudentSidebar;

