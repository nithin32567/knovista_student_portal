import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Calendar,
  Clock,
  GraduationCap,
  Info,
  Sparkles,
  TrendingUp,
  Video,
} from "lucide-react";
import type { RootState } from "../../store/store";
import { clearPosters } from "../../store/slices/authSlice";
import {
  useGetChatTokenMutation,
  useGetDailyQuotesQuery,
  useGetModulePerformanceQuery,
  useGetStudentDashboardQuery,
  useGetStudentLeavesQuery,
  useGetStudentLiveClassesQuery,
  useGetStudentMentorsQuery,
  useGetStudentSectionDetailsQuery,
  useGetStudentSectionsQuery,
  useGetTicketListQuery,
} from "../../store/api/apiSlice";
import CreateLeaveRequestModal from "../../components/CreateLeaveRequestModal";
import RequestExtensionModal from "../../components/RequestExtensionModal";
import PosterModal from "@/components/PosterModal";
import StudentSidebar from "../../components/student-dashboard/StudentSidebar";
import StudentHeader, {
  type SearchableItem,
} from "../../components/student-dashboard/StudentHeader";
import ModulePerformanceCard from "../../components/student-dashboard/ModulePerformanceCard";
import InternshipContentCard from "../../components/student-dashboard/InternshipContentCard";
import StudentRightSidebar, {
  type MentorListItem,
} from "../../components/student-dashboard/StudentRightSidebar";

import studentHeroImg from "../../assets/student-dashboard/student-hero.png";
import programDigitalMarketingImg from "../../assets/student-dashboard/program-digital-marketing.png";
import programPythonImg from "../../assets/student-dashboard/program-python.png";
import programDataAnalyticsImg from "../../assets/student-dashboard/program-data-analytics.png";
import programAccountingImg from "../../assets/student-dashboard/program-accounting.png";
import "../../styles/student-dashboard.css";

const OTHER_PROGRAMS = [
  {
    title: "Digital Marketing with AI integration",
    image: programDigitalMarketingImg,
    href: "https://knovista.in",
  },
  {
    title: "Python",
    image: programPythonImg,
    href: "https://knovista.in",
  },
  {
    title: "Data Analytics and Machine Learning",
    image: programDataAnalyticsImg,
    href: "https://knovista.in",
  },
  {
    title: "Business Accounting and Power BI",
    image: programAccountingImg,
    href: "https://knovista.in",
  },
];

const getInitials = (name?: string | null) => {
  if (!name?.trim()) return "ST";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getGreetingText = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
};

const formatShortDate = (dateStr?: string | null) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const parseClassDate = (value: string) => new Date(value.replace(" ", "T"));

const formatClassTime = (value: string) => {
  const d = parseClassDate(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const formatClassWhen = (value: string) => {
  const d = parseClassDate(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const posters = useSelector((state: RootState) => state.auth.posters);
  const studentId = user?.id || 7; // Preserve existing fallback

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem("knovista-student-theme") === "dark"
        ? "dark"
        : "light";
    } catch {
      return "light";
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [showPosterModal, setShowPosterModal] = useState(posters.length > 0);
  const [isOpeningChat, setIsOpeningChat] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [internType, setInternType] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("knovista-student-theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const stored =
      localStorage.getItem("knovista-intern-type") ||
      sessionStorage.getItem("knovista-intern-type");
    setInternType(stored);
  }, []);

  const isDemoIntern = internType === "demo";

  // Existing core dashboard API calls (unchanged)
  const { data: dashboardData, isLoading: isLoadingDashboard } =
    useGetStudentDashboardQuery({ student_id: studentId });
  const { data: dailyQuotesData, isLoading: isLoadingQuotes } =
    useGetDailyQuotesQuery();
  const {
    data: modulePerformanceData,
    isLoading: isLoadingModulePerformance,
  } = useGetModulePerformanceQuery({ student_id: studentId });
  const [getChatToken] = useGetChatTokenMutation();

  // Existing read-only API calls used to populate redesigned dashboard sections with real data
  const activeSectionId =
    dashboardData?.data?.last_section_details?.section_id ?? null;

  const { data: sectionsData } = useGetStudentSectionsQuery(
    { student_id: studentId },
    { skip: !studentId }
  );
  const { data: sectionDetailsData, isLoading: isLoadingSectionDetails } =
    useGetStudentSectionDetailsQuery(
      { student_id: studentId, section_id: activeSectionId || 0 },
      { skip: !activeSectionId }
    );
  const { data: mentorsData, isLoading: isLoadingMentors } =
    useGetStudentMentorsQuery({ student_id: studentId }, { skip: !studentId });
  const { data: liveClassesData } = useGetStudentLiveClassesQuery({
    month: calendarMonth.getMonth() + 1,
    year: calendarMonth.getFullYear(),
  });
  const { data: ticketsData } = useGetTicketListQuery(
    { student_id: studentId },
    { skip: !studentId }
  );
  const { data: leavesData } = useGetStudentLeavesQuery(
    { student_id: studentId },
    { skip: !studentId }
  );

  // Preserve exact Live Chat mutation flow
  const openChats = async () => {
    if (isOpeningChat) return;
    setIsOpeningChat(true);
    try {
      const { accessToken } = await getChatToken().unwrap();
      const chatBaseUrl = import.meta.env.VITE_AI_CHAT_BASE_URL;
      if (!accessToken || !chatBaseUrl) {
        throw new Error("Chat is not configured. Please contact support.");
      }
      const chatUrl = `${chatBaseUrl.replace(/\/$/, "")}/auth/${encodeURIComponent(
        accessToken
      )}`;
      window.open(chatUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Unable to start a chat right now."
      );
    } finally {
      setIsOpeningChat(false);
    }
  };

  const handleCloseAllPosters = () => {
    setShowPosterModal(false);
    dispatch(clearPosters());
  };

  // Daily quote (preserved from original StudentDashboard.tsx)
  const todaysQuote = useMemo(() => {
    if (dailyQuotesData?.data && dailyQuotesData.data.length > 0) {
      const randomIndex = Math.floor(
        Math.random() * dailyQuotesData.data.length
      );
      return dailyQuotesData.data[randomIndex].quote;
    }
    return (
      dashboardData?.data?.todays_quote || "Stay focused and keep learning!"
    );
  }, [dailyQuotesData, dashboardData?.data?.todays_quote]);

  // Derived real course/topic progress
  const modules = useMemo(
    () => sectionDetailsData?.data?.modules ?? [],
    [sectionDetailsData?.data?.modules]
  );

  const topicStats = useMemo(() => {
    const sorted = [...modules].sort(
      (a, b) => (a.priority ?? 0) - (b.priority ?? 0)
    );
    let total = 0;
    let completed = 0;
    let nextTopic: {
      name: string;
      type: string;
      dayCount: number;
      moduleName: string;
    } | null = null;
    let currentModule: { name: string; done: number; total: number } | null =
      null;

    for (const mod of sorted) {
      const topics = [...(mod.topics ?? [])].sort(
        (a, b) => (a.priority ?? 0) - (b.priority ?? 0)
      );
      const modDone = topics.filter(
        (t) =>
          t.student_topic_status?.toLowerCase() === "completed" ||
          t.student_topic_status?.toLowerCase() === "done"
      ).length;
      total += topics.length;
      completed += modDone;

      if (!nextTopic) {
        const pending = topics.find(
          (t) =>
            t.student_topic_status?.toLowerCase() !== "completed" &&
            t.student_topic_status?.toLowerCase() !== "done"
        );
        if (pending) {
          nextTopic = {
            name: pending.name,
            type: pending.type,
            dayCount: pending.day_count,
            moduleName: mod.name,
          };
          currentModule = {
            name: mod.name,
            done: modDone,
            total: topics.length,
          };
        }
      }
    }

    return {
      total,
      completed,
      remaining: Math.max(total - completed, 0),
      nextTopic,
      currentModule,
    };
  }, [modules]);

  // Derived real batch / timeline numbers
  const lastSection = dashboardData?.data?.last_section_details ?? null;
  const activeEnrollment = useMemo(() => {
    const list = sectionsData?.data ?? [];
    if (activeSectionId) {
      return list.find((s) => s.section_id === activeSectionId) ?? list[0] ?? null;
    }
    return list[0] ?? null;
  }, [sectionsData?.data, activeSectionId]);

  const startDateRaw =
    lastSection?.actual_start_date ||
    lastSection?.expected_start_date ||
    activeEnrollment?.actual_start_date ||
    activeEnrollment?.expected_start_date ||
    null;
  const endDateRaw =
    lastSection?.expected_end_date ||
    activeEnrollment?.expected_end_date ||
    null;

  const daysMetrics = useMemo(() => {
    if (!endDateRaw) return { daysLeft: null as number | null, elapsedPct: 0 };
    const now = new Date();
    const end = new Date(endDateRaw);
    if (Number.isNaN(end.getTime())) {
      return { daysLeft: null as number | null, elapsedPct: 0 };
    }
    const msDay = 1000 * 60 * 60 * 24;
    const diff = Math.ceil((end.getTime() - now.getTime()) / msDay);
    const daysLeft = Math.max(diff, 0);

    let elapsedPct = 0;
    if (startDateRaw) {
      const start = new Date(startDateRaw);
      if (!Number.isNaN(start.getTime()) && end.getTime() > start.getTime()) {
        elapsedPct = Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((now.getTime() - start.getTime()) /
                (end.getTime() - start.getTime())) *
                100
            )
          )
        );
      }
    }
    return { daysLeft, elapsedPct };
  }, [startDateRaw, endDateRaw]);

  // Derived real mentors list
  const mentorList: MentorListItem[] = useMemo(() => {
    const sections = mentorsData?.data ?? [];
    const target =
      (activeSectionId
        ? sections.find((s) => s.section_id === activeSectionId)
        : null) ?? sections[0];
    if (!target?.mentors) return [];

    const out: MentorListItem[] = [];
    const pushRole = (
      list: typeof target.mentors.personal_mentor,
      role: string,
      avatarBg: string,
      avatarColor: string,
      prefix: string
    ) => {
      list?.forEach((m) => {
        const fullName = `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim();
        if (!fullName) return;
        out.push({
          id: `${prefix}-${m.id}`,
          name: fullName,
          role,
          mobile: m.mobile_no || "",
          initials: getInitials(fullName),
          avatarBg,
          avatarColor,
        });
      });
    };

    pushRole(
      target.mentors.personal_mentor,
      "Personal mentor",
      "var(--sd-accent-avatar)",
      "var(--sd-accent-ink)",
      "pm"
    );
    pushRole(
      target.mentors.quality_analyst,
      "Quality analyst",
      "var(--sd-blue-soft)",
      "var(--sd-blue-ink)",
      "qa"
    );
    pushRole(
      target.mentors.placement_officer,
      "Placement officer",
      "var(--sd-green-soft)",
      "var(--sd-green-ink)",
      "po"
    );

    return out;
  }, [mentorsData?.data, activeSectionId]);

  const personalMentor = useMemo(() => {
    const pm = mentorList.find((m) => m.role === "Personal mentor");
    return pm ? { name: pm.name, mobile: pm.mobile } : null;
  }, [mentorList]);

  // Derived real live classes
  const liveClasses = useMemo(
    () => liveClassesData?.data ?? [],
    [liveClassesData?.data]
  );

  const nextUpcomingClass = useMemo(() => {
    const now = new Date();
    const upcoming = liveClasses
      .filter((cls) => {
        const end = parseClassDate(cls.end_datetime);
        return !Number.isNaN(end.getTime()) && end >= now;
      })
      .sort(
        (a, b) =>
          parseClassDate(a.start_datetime).getTime() -
          parseClassDate(b.start_datetime).getTime()
      );
    return upcoming[0] ?? null;
  }, [liveClasses]);

  const nextClassSidebarTime = nextUpcomingClass
    ? formatClassTime(nextUpcomingClass.start_datetime)
    : null;

  // Derived real queries badge (tickets with mentor replies)
  const queriesBadgeCount = useMemo(() => {
    const list = ticketsData?.data ?? [];
    return list.filter(
      (t) =>
        Boolean(t.replied_comment) &&
        t.status?.toLowerCase() !== "closed" &&
        t.status?.toLowerCase() !== "resolved"
    ).length;
  }, [ticketsData?.data]);

  // Derived real pending leave request
  const pendingLeave = useMemo(() => {
    const list = leavesData?.data ?? [];
    return list.find((l) => l.status?.toLowerCase() === "pending") ?? null;
  }, [leavesData?.data]);

  // Real searchable items for Ctrl+K header search
  const searchItems: SearchableItem[] = useMemo(() => {
    const items: SearchableItem[] = [
      {
        id: "page-internship",
        label: "Internship Program",
        meta: "Your enrolled programs & add-on courses",
        to: "/internship-program",
        kind: "page",
      },
      {
        id: "page-live-classes",
        label: "Live Classes",
        meta: "View schedule & join Zoom meetings",
        to: "/live-classes",
        kind: "page",
      },
      {
        id: "page-queries",
        label: "Queries",
        meta: "Tickets, suggestions & extensions",
        to: "/queries",
        kind: "page",
      },
      {
        id: "page-leave",
        label: "Leave Requests",
        meta: "Submit & track leave requests",
        to: "/leave",
        kind: "page",
      },
      {
        id: "page-support",
        label: "Technical Assistance",
        meta: "Mentors, QA & placement officer",
        to: "/technical-assistance",
        kind: "page",
      },
      {
        id: "page-settings",
        label: "Settings",
        meta: "Manage password and account",
        to: "/settings",
        kind: "page",
      },
    ];

    modules.forEach((mod) => {
      mod.topics?.forEach((topic) => {
        items.push({
          id: `topic-${topic.student_topic_id || topic.topic_id}`,
          label: topic.name,
          meta: `${mod.name}${topic.day_count > 0 ? ` · Day ${topic.day_count}` : ""}`,
          to: activeSectionId
            ? `/internship-detail/${activeSectionId}`
            : "/internship-program",
          kind: "topic",
        });
      });
    });

    liveClasses.forEach((cls) => {
      items.push({
        id: `class-${cls.id}`,
        label: cls.topic,
        meta: `Live class · ${formatClassWhen(cls.start_datetime)} ${
          formatClassTime(cls.start_datetime) ?? ""
        }`,
        to: "/live-classes",
        kind: "class",
      });
    });

    return items;
  }, [modules, liveClasses, activeSectionId]);

  // Display values
  const overallProgress = dashboardData?.data?.overall_progress ?? 0;
  const overallProgressRounded = Math.round(overallProgress);
  const placementPct = dashboardData?.data?.placement_percentage ?? 0;
  const totalLeavesTaken = dashboardData?.data?.total_leave_taken ?? 0;
  const infoMessage = dashboardData?.data?.information_message ?? "";

  const displayName = user?.name || "Student";
  const firstName = displayName.split(/\s+/)[0] || displayName;
  const initials = getInitials(displayName);
  const todayFormatted = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const batchLine = [
    lastSection?.section_name || activeEnrollment?.section_name,
    lastSection?.batch_name || activeEnrollment?.batch?.name,
  ]
    .filter(Boolean)
    .join(", ") || lastSection?.program_name || "Internship Program";

  const formattedStart = formatShortDate(startDateRaw);
  const formattedEnd = formatShortDate(endDateRaw);
  const dateRangeLine =
    formattedStart && formattedEnd
      ? `${formattedStart} to ${formattedEnd}`
      : formattedEnd
      ? `Ends ${formattedEnd}`
      : null;

  const heroHeading =
    topicStats.total > 0
      ? topicStats.remaining === 0
        ? "All topics done"
        : topicStats.remaining === 1
        ? "One topic left"
        : `${topicStats.remaining} topics left`
      : overallProgressRounded >= 100
      ? "Program complete"
      : "Continue learning";

  const heroDescription = topicStats.nextTopic
    ? `${topicStats.nextTopic.name}. ${topicStats.nextTopic.type || "Lesson"}${
        topicStats.nextTopic.dayCount > 0
          ? `, Day ${topicStats.nextTopic.dayCount}`
          : ""
      }.`
    : todaysQuote;

  const heroProgressPct = topicStats.currentModule
    ? topicStats.currentModule.total > 0
      ? Math.round(
          (topicStats.currentModule.done / topicStats.currentModule.total) * 100
        )
      : overallProgressRounded
    : overallProgressRounded;

  const goToInternship = () => {
    if (activeSectionId) {
      navigate(`/internship-detail/${activeSectionId}`);
    } else {
      navigate("/internship-program");
    }
  };

  if (isLoadingDashboard || isLoadingQuotes) {
    return (
      <div
        className="sd-shell flex items-center justify-center"
        data-sd-theme={theme}
      >
        <div className="text-center">
          <div
            className="inline-block h-10 w-10 animate-spin rounded-full border-2 border-t-transparent"
            style={{
              borderColor: "var(--sd-border-strong)",
              borderTopColor: "var(--sd-accent-strong)",
            }}
          />
          <p
            className="mt-3 text-[13.5px]"
            style={{ color: "var(--sd-text-muted)" }}
          >
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="sd-shell flex min-h-screen" data-sd-theme={theme}>
      {/* Left Sidebar (Figma 38:4 / 49:4) */}
      <StudentSidebar
        theme={theme}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        nextClassTime={nextClassSidebarTime}
        queriesBadgeCount={queriesBadgeCount}
        personalMentor={personalMentor}
        activeTopicName={topicStats.nextTopic?.name ?? null}
        isDemoIntern={isDemoIntern}
        isOpeningChat={isOpeningChat}
        onOpenChat={openChats}
      />

      {/* Right Content Shell (Figma 38:85) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <StudentHeader
          theme={theme}
          onToggleTheme={() =>
            setTheme((prev) => (prev === "dark" ? "light" : "dark"))
          }
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          queriesBadgeCount={queriesBadgeCount}
          searchItems={searchItems}
          onOpenExtensionModal={() => setIsExtensionModalOpen(true)}
          onOpenChat={openChats}
        />

        {/* Main Workspace Section (Figma 38:113) */}
        <main className="sd-main-section">
          {/* Primary Column (Figma 38:115) */}
          <div className="sd-primary-col">
            {/* Greeting Row (Figma 38:116) */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p
                  className="text-[13.5px] leading-[20.9px]"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {todayFormatted}
                </p>
                <h1
                  className="py-1 text-[27px] leading-[32.4px] font-bold"
                  style={{ color: "var(--sd-text)" }}
                >
                  {getGreetingText()}, {firstName}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsLeaveModalOpen(true)}
                  className="sd-btn-outline"
                >
                  Request leave
                </button>
                <button
                  type="button"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="sd-btn-outline"
                  aria-pressed={!showDetails}
                >
                  {showDetails ? "Hide details" : "Show details"}
                </button>
              </div>
            </div>

            {/* Bento Grid (Figma 38:131 — 12 columns, gap 18px) */}
            <div className="sd-bento-grid">
              {/* Row 1: 4 KPI Cards (Figma 38:132) */}
              <div className="sd-span-12 sd-kpi-grid" aria-label="Your numbers">
                {/* KPI 1: Progress */}
                <div className="sd-card flex flex-col gap-3 p-[18px]">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13.5px] leading-[20.9px] font-bold"
                      style={{ color: "var(--sd-text-secondary)" }}
                    >
                      Progress
                    </span>
                    <span
                      className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[12px]"
                      style={{
                        backgroundColor: "var(--sd-rose-tint)",
                        color: "var(--sd-rose-icon)",
                      }}
                    >
                      <TrendingUp size={19} strokeWidth={1.6} />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-0.5">
                    <span
                      className="text-[32px] leading-[32px] font-bold"
                      style={{
                        color: "var(--sd-text)",
                        letterSpacing: "-0.32px",
                      }}
                    >
                      {overallProgressRounded}
                    </span>
                    <span
                      className="text-[14px] leading-[14px] font-bold"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      %
                    </span>
                  </div>
                  <div className="sd-track">
                    <div
                      className="sd-track-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, overallProgress))}%`,
                      }}
                    />
                  </div>
                  <span
                    className="text-[13px] leading-[20.15px]"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    {topicStats.total > 0
                      ? `${topicStats.completed} of ${topicStats.total} topics`
                      : "Overall completion"}
                  </span>
                </div>

                {/* KPI 2: Placement */}
                <div className="sd-card flex flex-col gap-3 p-[18px]">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13.5px] leading-[20.9px] font-bold"
                      style={{ color: "var(--sd-text-secondary)" }}
                    >
                      Placement
                    </span>
                    <span
                      className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[12px]"
                      style={{
                        backgroundColor: "var(--sd-green-tint)",
                        color: "var(--sd-green-icon)",
                      }}
                    >
                      <Briefcase size={19} strokeWidth={1.6} />
                    </span>
                  </div>
                  <div className="flex items-baseline gap-0.5">
                    <span
                      className="text-[32px] leading-[32px] font-bold"
                      style={{
                        color: "var(--sd-text)",
                        letterSpacing: "-0.32px",
                      }}
                    >
                      {placementPct}
                    </span>
                    <span
                      className="text-[14px] leading-[14px] font-bold"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      %
                    </span>
                  </div>
                  <div className="sd-track">
                    <div
                      className="sd-track-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, placementPct))}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13px] leading-[18px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      {placementPct === 0 && overallProgressRounded < 100
                        ? "After course completion"
                        : "Placement progress"}
                    </span>
                    <Link
                      to="/technical-assistance"
                      className="sd-link-accent text-[12.5px]"
                    >
                      Help
                    </Link>
                  </div>
                </div>

                {/* KPI 3: Leaves taken */}
                <div className="sd-card flex flex-col gap-3 p-[18px]">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13.5px] leading-[20.9px] font-bold"
                      style={{ color: "var(--sd-text-secondary)" }}
                    >
                      Leaves taken
                    </span>
                    <span
                      className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[12px]"
                      style={{
                        backgroundColor: "var(--sd-accent-soft)",
                        color: "var(--sd-accent-text)",
                      }}
                    >
                      <Calendar size={19} strokeWidth={1.6} />
                    </span>
                  </div>
                  <div>
                    <span
                      className="text-[32px] leading-[32px] font-bold"
                      style={{
                        color: "var(--sd-text)",
                        letterSpacing: "-0.32px",
                      }}
                    >
                      {totalLeavesTaken}
                    </span>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <Link
                      to="/leave"
                      className="text-[13px] leading-[20.15px] hover:underline"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      View all leaves
                    </Link>
                    <button
                      type="button"
                      onClick={() => setIsLeaveModalOpen(true)}
                      className="sd-link-accent text-[12.5px]"
                    >
                      Request
                    </button>
                  </div>
                </div>

                {/* KPI 4: Days left */}
                <div className="sd-card flex flex-col gap-3 p-[18px]">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13.5px] leading-[20.9px] font-bold"
                      style={{ color: "var(--sd-text-secondary)" }}
                    >
                      Days left
                    </span>
                    <span
                      className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[12px]"
                      style={{
                        backgroundColor: "var(--sd-blue-tint)",
                        color: "var(--sd-blue-icon)",
                      }}
                    >
                      <Clock size={19} strokeWidth={1.6} />
                    </span>
                  </div>
                  <div>
                    <span
                      className="text-[32px] leading-[32px] font-bold"
                      style={{
                        color: "var(--sd-text)",
                        letterSpacing: "-0.32px",
                      }}
                    >
                      {daysMetrics.daysLeft !== null
                        ? daysMetrics.daysLeft
                        : "—"}
                    </span>
                  </div>
                  <div className="sd-track">
                    <div
                      className="sd-track-fill"
                      style={{ width: `${daysMetrics.elapsedPct}%` }}
                    />
                  </div>
                  <span
                    className="text-[13px] leading-[20.15px]"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    {formattedEnd ? `Ends ${formattedEnd}` : "No end date set"}
                  </span>
                </div>
              </div>

              {/* Row 2 Left: Hero Resume Learning Card (Figma 38:201 — col-span-7) */}
              <section
                className="sd-span-7 sd-promo-card flex flex-col justify-between gap-5 px-6 pt-[22px] sm:flex-row sm:items-end"
                aria-labelledby="sd-hero-heading"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2.5 pb-[22px] sm:self-center">
                  <span
                    className="inline-flex w-fit items-center rounded-[6px] px-[9px] py-[2px] text-[12px] leading-[18.6px] font-semibold"
                    style={{
                      backgroundColor: "var(--sd-promo-pill-bg)",
                      color: "var(--sd-promo-pill-text)",
                    }}
                  >
                    {topicStats.currentModule?.name ||
                      lastSection?.section_name ||
                      "Internship Program"}
                  </span>

                  <h2
                    id="sd-hero-heading"
                    className="text-[25px] leading-[30px] font-bold"
                    style={{ color: "var(--sd-promo-title)" }}
                  >
                    {heroHeading}
                  </h2>

                  <p
                    className="text-[13.5px] leading-[20.9px]"
                    style={{ color: "var(--sd-promo-body)" }}
                  >
                    {heroDescription}
                  </p>

                  <div
                    className="h-[8px] w-full overflow-hidden rounded-[3px]"
                    style={{ backgroundColor: "var(--sd-promo-track)" }}
                  >
                    <div
                      className="h-full rounded-[3px] transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(0, heroProgressPct))}%`,
                        backgroundColor: "var(--sd-promo-fill)",
                      }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={goToInternship}
                      className="sd-promo-btn-primary"
                    >
                      Resume topic
                    </button>
                    <Link
                      to="/internship-program"
                      className="sd-promo-btn-secondary"
                    >
                      What’s next
                    </Link>
                  </div>
                </div>

                <div className="hidden flex-shrink-0 self-end sm:block sm:w-[150px]">
                  <img
                    src={studentHeroImg}
                    alt="Student smiling with notebooks"
                    className="h-[120px] w-[150px] object-contain object-bottom mix-blend-multiply"
                  />
                </div>
              </section>

              {/* Row 2 Right: Module Performance Card (Figma 38:221 — col-span-5) */}
              <div className="sd-span-5 flex flex-col [&>section]:flex-1">
                <ModulePerformanceCard
                  modules={modulePerformanceData?.data ?? []}
                  isLoading={isLoadingModulePerformance}
                />
              </div>

              {/* Row 3 Left: Internship Content Card (Figma 38:279 — col-span-7) */}
              <div className="sd-span-7 flex flex-col">
                <InternshipContentCard
                  modules={modules}
                  sectionId={activeSectionId}
                  overallProgress={overallProgress}
                  isLoading={isLoadingSectionDetails}
                />
              </div>

              {/* Row 3 Right: Due Soon & Updates Card (Figma 38:427 — col-span-5) */}
              <section
                className="sd-span-5 sd-card flex flex-col p-5"
                aria-labelledby="sd-due-soon-heading"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="sd-due-soon-heading"
                    className="text-[17px] leading-[22.1px] font-bold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Due soon
                  </h2>
                </div>

                <div className="mt-3.5 flex flex-col">
                  {/* Next incomplete topic */}
                  {topicStats.nextTopic && (
                    <div className="sd-divider-b flex items-center gap-3 pb-[13px]">
                      <span
                        className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[14px]"
                        style={{
                          backgroundColor: "var(--sd-accent-soft)",
                          color: "var(--sd-accent-text)",
                        }}
                      >
                        <GraduationCap size={19} strokeWidth={1.6} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate text-[15px] leading-[22px] font-bold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {topicStats.nextTopic.name}
                        </div>
                        <div
                          className="text-[13px] leading-[19px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {topicStats.nextTopic.moduleName}
                          {topicStats.nextTopic.dayCount > 0
                            ? ` · Day ${topicStats.nextTopic.dayCount}`
                            : ""}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={goToInternship}
                        className="sd-link-accent"
                      >
                        Open
                      </button>
                    </div>
                  )}

                  {/* Upcoming live class */}
                  {nextUpcomingClass && (
                    <div className="sd-divider-b flex items-center gap-3 py-[13px]">
                      <span
                        className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[14px]"
                        style={{
                          backgroundColor: "var(--sd-purple-soft)",
                          color: "var(--sd-purple-text)",
                        }}
                      >
                        <Video size={19} strokeWidth={1.6} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate text-[15px] leading-[22px] font-bold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {nextUpcomingClass.topic}
                        </div>
                        <div
                          className="text-[13px] leading-[19px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {formatClassWhen(nextUpcomingClass.start_datetime)},{" "}
                          {formatClassTime(nextUpcomingClass.start_datetime)}
                        </div>
                      </div>
                      <Link to="/live-classes" className="sd-link-accent">
                        Join
                      </Link>
                    </div>
                  )}

                  {/* Pending leave request */}
                  {pendingLeave && (
                    <div className="sd-divider-b flex items-center gap-3 py-[13px]">
                      <span
                        className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[14px]"
                        style={{
                          backgroundColor: "var(--sd-green-tint)",
                          color: "var(--sd-green-icon)",
                        }}
                      >
                        <Calendar size={19} strokeWidth={1.6} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate text-[15px] leading-[22px] font-bold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          Leave request
                        </div>
                        <div
                          className="text-[13px] leading-[19px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {pendingLeave.start_date} to {pendingLeave.end_date}
                        </div>
                      </div>
                      <span
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium whitespace-nowrap"
                        style={{ color: "var(--sd-text-muted)" }}
                      >
                        <span
                          className="h-[7px] w-[7px] rounded-full"
                          style={{ backgroundColor: "var(--sd-text-muted)" }}
                        />
                        Pending
                      </span>
                    </div>
                  )}

                  {/* Existing announcement / information message (preserved) */}
                  <div className="flex items-start gap-3 pt-[13px]">
                    <span
                      className="inline-flex h-[38px] w-[38px] flex-shrink-0 items-center justify-center rounded-[14px]"
                      style={{
                        backgroundColor: "var(--sd-green-tint)",
                        color: "var(--sd-green-icon)",
                      }}
                    >
                      {infoMessage ? (
                        <Info size={19} strokeWidth={1.6} />
                      ) : (
                        <Sparkles size={19} strokeWidth={1.6} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="text-[15px] leading-[22px] font-bold"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {infoMessage ? "Announcement" : "Today’s quote"}
                      </div>
                      <p
                        className="mt-0.5 text-[13px] leading-[19px]"
                        style={{ color: "var(--sd-text-muted)" }}
                      >
                        {infoMessage || todaysQuote}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Row 4: Other programs at Knovista (Figma 38:460 — col-span-12) */}
              <section
                className="sd-span-12 sd-card flex flex-col p-5"
                aria-labelledby="sd-other-programs-heading"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2
                    id="sd-other-programs-heading"
                    className="text-[17px] leading-[22.1px] font-bold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Other programs at Knovista
                  </h2>
                  <a
                    href="https://knovista.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sd-link-accent"
                  >
                    View on knovista.in
                  </a>
                </div>

                <div className="sd-programs-grid mt-3.5">
                  {OTHER_PROGRAMS.map((prog) => (
                    <a
                      key={prog.title}
                      href={prog.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col gap-2.5"
                    >
                      <div
                        className="aspect-[174/96.27] w-full overflow-hidden rounded-[14px]"
                        style={{ backgroundColor: "var(--sd-surface-subtle)" }}
                      >
                        <img
                          src={prog.image}
                          alt={prog.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <span
                        className="text-[14.5px] leading-[19.6px] font-bold transition-opacity group-hover:opacity-80"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {prog.title}
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Right Details Sidebar (Figma 38:485 — toggled by Hide/Show details) */}
          {showDetails && (
            <StudentRightSidebar
              studentName={displayName}
              initials={initials}
              batchLine={batchLine}
              dateRangeLine={dateRangeLine}
              liveClasses={liveClasses}
              calendarMonth={calendarMonth}
              onChangeCalendarMonth={setCalendarMonth}
              mentors={mentorList}
              isLoadingMentors={isLoadingMentors}
              isDemoIntern={isDemoIntern}
              onOpenExtensionModal={() => setIsExtensionModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Existing Modals (100% preserved) */}
      <CreateLeaveRequestModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        studentId={studentId}
      />
      <RequestExtensionModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        studentId={studentId}
      />
      {showPosterModal && posters.length > 0 && (
        <PosterModal posters={posters} onClose={handleCloseAllPosters} />
      )}
    </div>
  );
};

export default StudentDashboard;
