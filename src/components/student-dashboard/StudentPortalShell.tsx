import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import {
  useGetChatTokenMutation,
  useGetStudentLiveClassesQuery,
  useGetStudentMentorsQuery,
  useGetTicketListQuery,
} from "../../store/api/apiSlice";
import RequestExtensionModal from "../RequestExtensionModal";
import StudentSidebar, { type StudentNavKey } from "./StudentSidebar";
import StudentHeader, { type SearchableItem } from "./StudentHeader";
import "../../styles/student-dashboard.css";

export type StudentThemePreference = "light" | "dark" | "system";

interface StudentPortalShellProps {
  activeNav: StudentNavKey;
  children: React.ReactNode;
  extraSearchItems?: SearchableItem[];
  themePreference?: StudentThemePreference;
  onThemePreferenceChange?: (next: StudentThemePreference) => void;
}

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

const BASE_SEARCH_ITEMS: SearchableItem[] = [
  {
    id: "page-dashboard",
    label: "Dashboard",
    meta: "Overview, progress & schedule",
    to: "/dashboard",
    kind: "page",
  },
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

const readSystemTheme = (): "light" | "dark" => {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const readStoredThemePref = (): StudentThemePreference => {
  try {
    const val = localStorage.getItem("knovista-student-theme");
    if (val === "dark" || val === "light" || val === "system") return val;
  } catch {
    // Ignore storage errors
  }
  return "light";
};

const StudentPortalShell: React.FC<StudentPortalShellProps> = ({
  activeNav,
  children,
  extraSearchItems = [],
  themePreference: controlledPref,
  onThemePreferenceChange,
}) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 0;

  const [internalPref, setInternalPref] = useState<StudentThemePreference>(
    readStoredThemePref
  );
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(
    readSystemTheme
  );
  const themePref = controlledPref ?? internalPref;
  const setThemePref = (next: StudentThemePreference) => {
    setInternalPref(next);
    onThemePreferenceChange?.(next);
  };
  const theme: "light" | "dark" =
    themePref === "system" ? systemTheme : themePref;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [isOpeningChat, setIsOpeningChat] = useState(false);
  const [internType, setInternType] = useState<string | null>(null);

  const now = useMemo(() => new Date(), []);
  const { data: liveClassesData } = useGetStudentLiveClassesQuery({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });
  const { data: ticketsData } = useGetTicketListQuery(
    { student_id: studentId },
    { skip: !studentId }
  );
  const { data: mentorsData } = useGetStudentMentorsQuery(
    { student_id: studentId },
    { skip: !studentId }
  );
  const [getChatToken] = useGetChatTokenMutation();

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) =>
      setSystemTheme(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("knovista-student-theme", themePref);
    } catch {
      // Ignore storage errors
    }
  }, [themePref]);

  useEffect(() => {
    const stored =
      localStorage.getItem("knovista-intern-type") ||
      sessionStorage.getItem("knovista-intern-type");
    setInternType(stored);
  }, []);

  const isDemoIntern = internType === "demo";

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

  const liveClasses = useMemo(
    () => liveClassesData?.data ?? [],
    [liveClassesData?.data]
  );

  const nextClassTime = useMemo(() => {
    const current = new Date();
    const upcoming = liveClasses
      .filter((cls) => {
        const end = parseClassDate(cls.end_datetime);
        return !Number.isNaN(end.getTime()) && end >= current;
      })
      .sort(
        (a, b) =>
          parseClassDate(a.start_datetime).getTime() -
          parseClassDate(b.start_datetime).getTime()
      );
    return upcoming[0] ? formatClassTime(upcoming[0].start_datetime) : null;
  }, [liveClasses]);

  const queriesBadgeCount = useMemo(() => {
    const list = ticketsData?.data ?? [];
    return list.filter(
      (t) =>
        Boolean(t.replied_comment) &&
        t.status?.toLowerCase() !== "closed" &&
        t.status?.toLowerCase() !== "resolved"
    ).length;
  }, [ticketsData?.data]);

  const personalMentor = useMemo(() => {
    const firstSection = mentorsData?.data?.[0];
    const pm = firstSection?.mentors?.personal_mentor?.[0];
    if (!pm) return null;
    const fullName = `${pm.first_name ?? ""} ${pm.last_name ?? ""}`.trim();
    if (!fullName) return null;
    return { name: fullName, mobile: pm.mobile_no || "" };
  }, [mentorsData?.data]);

  const searchItems = useMemo(() => {
    const classItems: SearchableItem[] = liveClasses.map((cls) => ({
      id: `class-${cls.id}`,
      label: cls.topic,
      meta: `Live class · ${formatClassWhen(cls.start_datetime)} ${
        formatClassTime(cls.start_datetime) ?? ""
      }`,
      to: "/live-classes",
      kind: "class",
    }));
    return [...extraSearchItems, ...classItems, ...BASE_SEARCH_ITEMS];
  }, [extraSearchItems, liveClasses]);

  return (
    <div className="sd-shell flex min-h-screen" data-sd-theme={theme}>
      <StudentSidebar
        theme={theme}
        activeNav={activeNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        nextClassTime={nextClassTime}
        queriesBadgeCount={queriesBadgeCount}
        personalMentor={personalMentor}
        isDemoIntern={isDemoIntern}
        isOpeningChat={isOpeningChat}
        onOpenChat={openChats}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <StudentHeader
          theme={theme}
          onToggleTheme={() =>
            setThemePref(theme === "dark" ? "light" : "dark")
          }
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          queriesBadgeCount={queriesBadgeCount}
          searchItems={searchItems}
          onOpenExtensionModal={() => setIsExtensionModalOpen(true)}
          onOpenChat={openChats}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-16 pt-6 sm:px-6">
          {children}
        </main>
      </div>

      <RequestExtensionModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        studentId={studentId || 7}
      />
    </div>
  );
};

export default StudentPortalShell;

