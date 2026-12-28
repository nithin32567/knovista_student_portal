import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  List,
  Video,
  X,
} from "lucide-react";
import {
  useGetStudentLiveClassesQuery,
  type StudentLiveClass,
} from "../../store/api/apiSlice";
import StudentPortalShell from "../../components/student-dashboard/StudentPortalShell";

const dateOf = (value: string) => new Date(value.replace(" ", "T"));

const timeOf = (value: string) =>
  dateOf(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

const stateOf = (item: StudentLiveClass) =>
  dateOf(item.end_datetime) < new Date()
    ? "completed"
    : dateOf(item.start_datetime) <= new Date()
    ? "live"
    : "upcoming";

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const formatDayHeading = (value: string) => {
  const d = dateOf(value);
  if (Number.isNaN(d.getTime())) return "";
  if (isSameDay(d, new Date())) return "Today";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" });
};

const formatShortDate = (value: string) => {
  const d = dateOf(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export default function StudentLiveClassesPage() {
  const [month, setMonth] = useState(() => new Date());
  const [view, setView] = useState<"list" | "calendar">("list");
  const [selectedClass, setSelectedClass] = useState<StudentLiveClass | null>(
    null
  );

  const { data, isLoading, isError, refetch } = useGetStudentLiveClassesQuery({
    month: month.getMonth() + 1,
    year: month.getFullYear(),
  });

  const classes = useMemo(() => data?.data ?? [], [data?.data]);

  useEffect(() => {
    if (!selectedClass) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedClass(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [selectedClass]);

  const calendar = useMemo(() => {
    const offset = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return Array.from({ length: offset + days }, (_, i) =>
      i < offset ? null : i - offset + 1
    );
  }, [month]);

  const upcomingClasses = useMemo(
    () =>
      classes
        .filter((item) => stateOf(item) !== "completed")
        .sort(
          (a, b) =>
            dateOf(a.start_datetime).getTime() -
            dateOf(b.start_datetime).getTime()
        ),
    [classes]
  );

  const pastClasses = useMemo(
    () =>
      classes
        .filter((item) => stateOf(item) === "completed")
        .sort(
          (a, b) =>
            dateOf(b.start_datetime).getTime() -
            dateOf(a.start_datetime).getTime()
        ),
    [classes]
  );

  const liveNowCount = upcomingClasses.filter(
    (item) => stateOf(item) === "live"
  ).length;

  const isJoinable = (item: StudentLiveClass) =>
    stateOf(item) !== "completed" && Boolean(item.zoom_meeting?.meeting_number);

  const startClass = () => {
    if (!selectedClass?.zoom_meeting?.meeting_number) return;
    const key = `zoom-meeting-${crypto.randomUUID()}`;
    window.sessionStorage.setItem(
      key,
      JSON.stringify({
        title: selectedClass.topic,
        meetingNumber: selectedClass.zoom_meeting.meeting_number,
        password: selectedClass.zoom_meeting.password,
      })
    );
    const zoomTab = window.open(
      `/live-classes/${selectedClass.id}/join?session=${encodeURIComponent(
        key
      )}&autojoin=true`,
      "_blank"
    );
    if (zoomTab) zoomTab.opener = null;
    setSelectedClass(null);
  };

  const monthLabel = month.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  const today = useMemo(() => new Date(), []);

  return (
    <StudentPortalShell activeNav="live-classes">
      <div className="flex flex-col gap-5">
        {/* Heading Row (Figma 40:114) */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1
              className="text-[27px] leading-[32.4px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              Live Classes
            </h1>
            <p
              className="mt-1 text-[15px] leading-[23.25px]"
              style={{ color: "var(--sd-text-secondary)" }}
            >
              Your scheduled live sessions on Zoom, all in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-[6px] px-[10px] py-[4px] text-[12px] leading-[18.6px] font-semibold"
              style={{
                backgroundColor:
                  liveNowCount > 0
                    ? "var(--sd-accent-soft)"
                    : "var(--sd-green-badge-bg)",
                color:
                  liveNowCount > 0
                    ? "var(--sd-accent-text)"
                    : "var(--sd-green)",
              }}
            >
              {liveNowCount > 0 && (
                <span
                  className="h-[6px] w-[6px] rounded-full animate-pulse"
                  style={{ backgroundColor: "var(--sd-accent-strong)" }}
                />
              )}
              {liveNowCount > 0
                ? `${liveNowCount} live now`
                : `${upcomingClasses.length} upcoming in ${month.toLocaleString(
                    "default",
                    { month: "short" }
                  )}`}
            </span>

            {/* Month switcher pill */}
            <div
              className="inline-flex h-[40px] items-center gap-1 rounded-full px-1.5"
              style={{
                backgroundColor: "var(--sd-surface)",
                border: "1px solid var(--sd-border)",
              }}
            >
              <button
                type="button"
                onClick={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() - 1, 1)
                  )
                }
                aria-label="Previous month"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:opacity-75"
                style={{ color: "var(--sd-text-secondary)" }}
              >
                <ChevronLeft size={16} />
              </button>
              <span
                className="min-w-[116px] text-center text-[13px] font-semibold"
                style={{ color: "var(--sd-text)" }}
              >
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() =>
                  setMonth(
                    new Date(month.getFullYear(), month.getMonth() + 1, 1)
                  )
                }
                aria-label="Next month"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition hover:opacity-75"
                style={{ color: "var(--sd-text-secondary)" }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Two-column layout matching Figma 40:129 (main schedule + past classes rail) */}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left card: Upcoming schedule (List / Calendar toggle) */}
          <section className="sd-card p-5" aria-labelledby="sd-schedule-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5">
              <div className="flex flex-wrap items-baseline gap-3">
                <h2
                  id="sd-schedule-heading"
                  className="text-[17px] leading-[22.1px] font-bold"
                  style={{ color: "var(--sd-text)" }}
                >
                  Upcoming classes
                </h2>
                <span
                  className="text-[13.5px] leading-[20.9px]"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {monthLabel}
                </span>
              </div>

              {/* Segmented toggle matching Figma 39:222 */}
              <div
                className="inline-flex h-[38px] items-center rounded-full p-[3px]"
                style={{ backgroundColor: "var(--sd-track)" }}
                role="tablist"
                aria-label="Schedule view"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "list"}
                  onClick={() => setView("list")}
                  className="inline-flex h-[32px] items-center gap-1.5 rounded-full px-3 text-[13px] leading-none transition"
                  style={{
                    backgroundColor:
                      view === "list" ? "var(--sd-surface)" : "transparent",
                    color:
                      view === "list"
                        ? "var(--sd-text)"
                        : "var(--sd-text-secondary)",
                    fontWeight: view === "list" ? 600 : 500,
                  }}
                >
                  <List size={14} strokeWidth={1.8} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === "calendar"}
                  onClick={() => setView("calendar")}
                  className="inline-flex h-[32px] items-center gap-1.5 rounded-full px-3 text-[13px] leading-none transition"
                  style={{
                    backgroundColor:
                      view === "calendar" ? "var(--sd-surface)" : "transparent",
                    color:
                      view === "calendar"
                        ? "var(--sd-text)"
                        : "var(--sd-text-secondary)",
                    fontWeight: view === "calendar" ? 600 : 500,
                  }}
                >
                  <CalendarDays size={14} strokeWidth={1.8} />
                  <span>Calendar</span>
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-4" aria-label="Loading live classes">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-xl"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                ))}
              </div>
            ) : isError ? (
              <div
                className="flex flex-col items-center gap-3 rounded-[14px] px-5 py-10 text-center"
                style={{ backgroundColor: "var(--sd-surface-subtle)" }}
                role="alert"
              >
                <AlertCircle
                  size={22}
                  style={{ color: "var(--sd-danger)" }}
                />
                <p
                  className="text-[13.5px]"
                  style={{ color: "var(--sd-text-secondary)" }}
                >
                  We couldn&apos;t load your live classes. Please try again.
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="sd-btn-outline"
                >
                  Retry
                </button>
              </div>
            ) : view === "list" ? (
              upcomingClasses.length === 0 ? (
                <div
                  className="rounded-[14px] px-5 py-10 text-center text-[13.5px]"
                  style={{
                    backgroundColor: "var(--sd-surface-subtle)",
                    color: "var(--sd-text-muted)",
                  }}
                >
                  No upcoming classes scheduled for {monthLabel}.
                </div>
              ) : (
                <div className="flex flex-col">
                  {upcomingClasses.map((item, idx) => {
                    const status = stateOf(item);
                    const isLast = idx === upcomingClasses.length - 1;
                    const joinable = isJoinable(item);
                    return (
                      <div
                        key={item.id}
                        className={`grid grid-cols-1 items-center gap-2 py-3 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:gap-3.5 ${
                          !isLast ? "sd-divider-b" : ""
                        }`}
                      >
                        {/* Date & time column (Figma 40:142) */}
                        <div className="flex items-baseline gap-2 sm:flex-col sm:gap-0">
                          <span
                            className="text-[14px] leading-[19px] font-bold"
                            style={{ color: "var(--sd-text)" }}
                          >
                            {formatDayHeading(item.start_datetime)}
                          </span>
                          <span
                            className="text-[13.5px] leading-[19px]"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            {timeOf(item.start_datetime)}
                          </span>
                        </div>

                        {/* Topic & details column (Figma 40:145) */}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="text-[14.5px] leading-[20px] font-bold"
                              style={{ color: "var(--sd-text)" }}
                            >
                              {item.topic}
                            </span>
                            {status === "live" && (
                              <span
                                className="inline-flex items-center gap-1 rounded-[6px] px-2 py-[1px] text-[11.5px] font-semibold"
                                style={{
                                  backgroundColor: "var(--sd-accent-soft)",
                                  color: "var(--sd-accent-text)",
                                }}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                                  style={{
                                    backgroundColor: "var(--sd-accent-strong)",
                                  }}
                                />
                                Live now
                              </span>
                            )}
                          </div>
                          <p
                            className="mt-0.5 text-[13px] leading-[19px]"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            {[
                              item.section_name,
                              item.duration ? `${item.duration} min` : null,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Scheduled session"}
                          </p>
                        </div>

                        {/* Action column (Figma 40:147) */}
                        <div className="flex items-center justify-start pt-1 sm:justify-end sm:pt-0">
                          {joinable ? (
                            <button
                              type="button"
                              onClick={() => setSelectedClass(item)}
                              className={
                                status === "live"
                                  ? "sd-btn-primary"
                                  : "sd-btn-outline"
                              }
                            >
                              Join class
                            </button>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium whitespace-nowrap"
                              style={{ color: "var(--sd-text-muted)" }}
                            >
                              <span
                                className="h-[7px] w-[7px] rounded-full"
                                style={{
                                  backgroundColor: "var(--sd-text-muted)",
                                }}
                              />
                              Upcoming
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              /* Interactive month calendar view preserving full existing behavior */
              <div className="overflow-x-auto">
                <div className="min-w-[560px]">
                  <div className="grid grid-cols-7 gap-1 pb-2 text-center">
                    {WEEKDAYS.map((day, idx) => (
                      <span
                        key={`${day}-${idx}`}
                        className="py-1 text-[11.5px] font-bold"
                        style={{ color: "var(--sd-text-muted)" }}
                      >
                        {day}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {calendar.map((day, index) => {
                      const sessions = day
                        ? classes.filter(
                            (item) => dateOf(item.start_datetime).getDate() === day
                          )
                        : [];
                      const isTodayCell =
                        day !== null &&
                        isSameDay(
                          new Date(month.getFullYear(), month.getMonth(), day),
                          today
                        );
                      return (
                        <div
                          key={index}
                          className="h-[96px] rounded-[12px] p-1.5"
                          style={{
                            backgroundColor: day
                              ? "var(--sd-surface-subtle)"
                              : "transparent",
                            boxShadow: isTodayCell
                              ? "inset 0 0 0 1.5px var(--sd-accent-strong)"
                              : undefined,
                          }}
                        >
                          {day !== null && (
                            <>
                              <span
                                className="text-[12px] font-semibold"
                                style={{
                                  color: isTodayCell
                                    ? "var(--sd-accent-text)"
                                    : "var(--sd-text-secondary)",
                                }}
                              >
                                {day}
                              </span>
                              <div className="mt-1 h-[62px] space-y-1 overflow-y-auto pr-0.5">
                                {sessions.map((item) => {
                                  const status = stateOf(item);
                                  return isJoinable(item) ? (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => setSelectedClass(item)}
                                      className="block w-full rounded-[6px] px-1.5 py-0.5 text-left text-[10.5px] leading-[13px] transition hover:opacity-85"
                                      style={{
                                        backgroundColor:
                                          status === "live"
                                            ? "var(--sd-accent-soft)"
                                            : "var(--sd-purple-soft)",
                                        color:
                                          status === "live"
                                            ? "var(--sd-accent-text)"
                                            : "var(--sd-purple-text)",
                                      }}
                                    >
                                      <b className="block truncate">
                                        {item.topic}
                                      </b>
                                      {timeOf(item.start_datetime)}
                                    </button>
                                  ) : (
                                    <div
                                      key={item.id}
                                      className="rounded-[6px] px-1.5 py-0.5 text-[10.5px] leading-[13px]"
                                      style={{
                                        backgroundColor: "var(--sd-track)",
                                        color: "var(--sd-text-muted)",
                                      }}
                                    >
                                      <b className="block truncate">
                                        {item.topic}
                                      </b>
                                      {timeOf(item.start_datetime)}
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Right card: Past classes (matching Figma 40:178) */}
          <section className="sd-card p-5" aria-labelledby="sd-past-heading">
            <div className="flex items-center justify-between gap-3 pb-3.5">
              <h2
                id="sd-past-heading"
                className="text-[17px] leading-[22.1px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                Past classes
              </h2>
              <span
                className="text-[13.5px] leading-[20.9px] whitespace-nowrap"
                style={{ color: "var(--sd-text-muted)" }}
              >
                {pastClasses.length} total
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-lg"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                ))}
              </div>
            ) : isError ? (
              <p
                className="py-4 text-[13.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Unable to load past classes.
              </p>
            ) : pastClasses.length === 0 ? (
              <p
                className="py-6 text-center text-[13.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                No past classes in {monthLabel}.
              </p>
            ) : (
              <div className="flex flex-col">
                {pastClasses.map((item, idx) => {
                  const isLast = idx === pastClasses.length - 1;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 py-[13px] ${
                        !isLast ? "sd-divider-b" : ""
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div
                          className="text-[14.5px] leading-[21px]"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {item.topic}
                        </div>
                        <div
                          className="mt-0.5 text-[13px] leading-[19px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {formatShortDate(item.start_datetime)}
                          {item.duration ? `, ${item.duration} min` : ""}
                        </div>
                      </div>
                      <span
                        className="inline-flex flex-shrink-0 items-center gap-1.5 text-[13px] font-medium whitespace-nowrap"
                        style={{ color: "var(--sd-text-muted)" }}
                      >
                        <span
                          className="h-[7px] w-[7px] rounded-full"
                          style={{ backgroundColor: "var(--sd-text-muted)" }}
                        />
                        Ended
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Join class confirmation modal (preserving exact Zoom flow) */}
        {selectedClass && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-class-title"
            onMouseDown={() => setSelectedClass(null)}
          >
            <div
              className="sd-popover w-full max-w-md p-6"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-[14px]"
                  style={{
                    backgroundColor: "var(--sd-accent-soft)",
                    color: "var(--sd-accent-text)",
                  }}
                >
                  <Video size={22} strokeWidth={1.7} />
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedClass(null)}
                  aria-label="Close join dialog"
                  className="sd-icon-btn-sm"
                >
                  <X size={18} />
                </button>
              </div>
              <h2
                id="join-class-title"
                className="mt-5 text-[20px] leading-[25px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                {selectedClass.topic || "Live class"}
              </h2>
              <p
                className="mt-2 text-[13.5px] leading-[20.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                You&apos;ll join this classroom as an attendee. The Zoom meeting
                opens in a new tab.
              </p>
              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedClass(null)}
                  className="sd-btn-outline h-[38px] px-4"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={startClass}
                  className="sd-btn-primary h-[38px] px-5"
                >
                  Join class
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentPortalShell>
  );
}
