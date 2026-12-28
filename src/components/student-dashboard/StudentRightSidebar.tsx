import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, MessageSquare, Phone } from "lucide-react";
import type { StudentLiveClass } from "../../store/api/apiSlice";

export interface MentorListItem {
  id: string;
  name: string;
  role: string;
  mobile: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
}

interface StudentRightSidebarProps {
  studentName: string;
  initials: string;
  batchLine: string;
  dateRangeLine: string | null;
  liveClasses: StudentLiveClass[];
  calendarMonth: Date;
  onChangeCalendarMonth: (next: Date) => void;
  mentors: MentorListItem[];
  isLoadingMentors: boolean;
  isDemoIntern: boolean;
  onOpenExtensionModal: () => void;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

const parseClassDate = (value: string) => new Date(value.replace(" ", "T"));

const formatTime = (value: string) => {
  const d = parseClassDate(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const StudentRightSidebar: React.FC<StudentRightSidebarProps> = ({
  studentName,
  initials,
  batchLine,
  dateRangeLine,
  liveClasses,
  calendarMonth,
  onChangeCalendarMonth,
  mentors,
  isLoadingMentors,
  isDemoIntern,
  onOpenExtensionModal,
}) => {
  const navigate = useNavigate();
  const today = useMemo(() => new Date(), []);
  const [selectedDay, setSelectedDay] = useState<Date>(() => new Date());

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const monthIdx = calendarMonth.getMonth();
    const firstWeekday = new Date(year, monthIdx, 1).getDay();
    const totalDays = new Date(year, monthIdx + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    return cells;
  }, [calendarMonth]);

  const classesByDay = useMemo(() => {
    const map = new Map<number, StudentLiveClass[]>();
    liveClasses.forEach((cls) => {
      const d = parseClassDate(cls.start_datetime);
      if (
        !Number.isNaN(d.getTime()) &&
        d.getFullYear() === calendarMonth.getFullYear() &&
        d.getMonth() === calendarMonth.getMonth()
      ) {
        const list = map.get(d.getDate()) ?? [];
        list.push(cls);
        map.set(d.getDate(), list);
      }
    });
    return map;
  }, [liveClasses, calendarMonth]);

  const selectedDayClasses = useMemo(() => {
    return liveClasses
      .filter((cls) => {
        const d = parseClassDate(cls.start_datetime);
        return !Number.isNaN(d.getTime()) && isSameDay(d, selectedDay);
      })
      .sort(
        (a, b) =>
          parseClassDate(a.start_datetime).getTime() -
          parseClassDate(b.start_datetime).getTime()
      );
  }, [liveClasses, selectedDay]);

  const monthLabel = calendarMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const selectedLabel = isSameDay(selectedDay, today)
    ? `Today, ${selectedDay.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })}`
    : selectedDay.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });

  return (
    <aside className="sd-right-rail" aria-label="Your details">
      {/* Profile card (Figma 38:487) */}
      <section className="sd-card p-5" aria-label="Student profile">
        <div className="flex items-center gap-3">
          <div
            className="flex h-[46px] w-[46px] flex-shrink-0 items-center justify-center rounded-full text-[15px] leading-[23.25px] font-semibold text-white"
            style={{ backgroundColor: "var(--sd-purple)" }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2
              className="truncate text-[15px] leading-[23.25px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              {studentName}
            </h2>
            <p
              className="truncate text-[13.5px] leading-[20.9px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              {batchLine}
            </p>
            {dateRangeLine && (
              <p
                className="pt-0.5 text-[12px] leading-[18.6px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                {dateRangeLine}
              </p>
            )}
          </div>
        </div>
        <div className="sd-divider-t mt-3 flex items-center justify-between pt-3">
          <span
            className="text-[12px]"
            style={{ color: "var(--sd-text-muted)" }}
          >
            Need more time?
          </span>
          <button
            type="button"
            onClick={onOpenExtensionModal}
            className="sd-link-accent text-[12.5px]"
          >
            Request extension
          </button>
        </div>
      </section>

      {/* Calendar card (Figma 38:501) */}
      <section className="sd-card p-5" aria-label="Schedule calendar">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            <h2
              className="truncate text-[15.5px] leading-[24px] font-semibold"
              style={{ color: "var(--sd-text)" }}
            >
              {monthLabel}
            </h2>
            <button
              type="button"
              onClick={() =>
                onChangeCalendarMonth(
                  new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth() - 1,
                    1
                  )
                )
              }
              aria-label="Previous month"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full transition hover:opacity-75"
              style={{ color: "var(--sd-text-muted)" }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeCalendarMonth(
                  new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth() + 1,
                    1
                  )
                )
              }
              aria-label="Next month"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full transition hover:opacity-75"
              style={{ color: "var(--sd-text-muted)" }}
            >
              <ChevronRight size={15} />
            </button>
          </div>
          <Link to="/live-classes" className="sd-btn-primary">
            + Schedule
          </Link>
        </div>

        {/* 7-column calendar grid */}
        <div className="mt-2.5 grid grid-cols-7 gap-[2px]">
          {WEEKDAYS.map((day, idx) => (
            <span
              key={`${day}-${idx}`}
              className="py-1 text-center text-[11.5px] leading-[17.8px] font-bold"
              style={{ color: "var(--sd-text-muted)" }}
            >
              {day}
            </span>
          ))}

          {calendarCells.map((dayNum, idx) => {
            if (dayNum === null) {
              return <div key={`empty-${idx}`} className="h-[40px]" />;
            }
            const cellDate = new Date(
              calendarMonth.getFullYear(),
              calendarMonth.getMonth(),
              dayNum
            );
            const isSelected = isSameDay(cellDate, selectedDay);
            const isTodayCell = isSameDay(cellDate, today);
            const dayEvents = classesByDay.get(dayNum) ?? [];
            const hasEvents = dayEvents.length > 0;
            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(cellDate)}
                data-selected={isSelected ? "true" : "false"}
                data-today={isTodayCell ? "true" : "false"}
                aria-label={`${dayNum} ${monthLabel}${
                  hasEvents ? ", has live classes" : ""
                }`}
                className="sd-cal-day"
              >
                <span>{dayNum}</span>
                {hasEvents && (
                  <span
                    className="absolute bottom-[5px] h-[5px] w-[5px] rounded-full"
                    style={{
                      backgroundColor: isSelected
                        ? "#ffffff"
                        : dayEvents[0]?.status?.toLowerCase() === "live"
                        ? "var(--sd-accent)"
                        : "var(--sd-purple-text)",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected day events */}
        <div className="sd-divider-t mt-3 pt-3">
          <p
            className="text-[13px] leading-[20.15px] font-bold"
            style={{ color: "var(--sd-text-muted)" }}
          >
            {selectedLabel}
          </p>

          {selectedDayClasses.length === 0 ? (
            <p
              className="mt-2.5 text-[13px] leading-[19.5px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              No classes scheduled for this day.
            </p>
          ) : (
            <div className="mt-2.5 space-y-3">
              {selectedDayClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => navigate("/live-classes")}
                  className="grid w-full grid-cols-[62px_minmax(0,1fr)] gap-2.5 text-left transition-opacity hover:opacity-80"
                >
                  <span
                    className="pt-0.5 text-[13px] leading-[20.15px] font-bold whitespace-nowrap"
                    style={{ color: "var(--sd-text)" }}
                  >
                    {formatTime(cls.start_datetime)}
                  </span>
                  <div className="min-w-0">
                    <div
                      className="truncate text-[14px] leading-[21.7px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      {cls.topic}
                    </div>
                    <div
                      className="text-[12.5px] leading-[19.4px] font-bold"
                      style={{ color: "var(--sd-purple-text)" }}
                    >
                      {cls.zoom_meeting?.meeting_number
                        ? "Live on Zoom. Open Live Classes to join"
                        : cls.section_name || "Scheduled class"}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Technical assistance card (Figma 38:607) */}
      <section className="sd-card p-5" aria-labelledby="sd-mentors-heading">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="sd-mentors-heading"
            className="text-[15.5px] leading-[24px] font-semibold"
            style={{ color: "var(--sd-text)" }}
          >
            Technical assistance
          </h2>
          <Link to="/technical-assistance" className="sd-link-accent">
            All
          </Link>
        </div>

        <div className="mt-2.5">
          {isLoadingMentors ? (
            <div className="space-y-3 py-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div
                    className="h-[34px] w-[34px] animate-pulse rounded-full"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-4 flex-1 animate-pulse rounded"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                </div>
              ))}
            </div>
          ) : mentors.length === 0 ? (
            <p
              className="py-3 text-[13px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              Mentor contacts will appear here once assigned.
            </p>
          ) : (
            mentors.map((person, idx) => {
              const digits = person.mobile.replace(/\D/g, "");
              const isLast = idx === mentors.length - 1;
              return (
                <div
                  key={person.id}
                  className={`flex items-center gap-2.5 py-[10px] ${
                    !isLast ? "sd-divider-b" : ""
                  }`}
                >
                  <div
                    className="flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-full text-[12px] leading-[18.6px] font-semibold"
                    style={{
                      backgroundColor: person.avatarBg,
                      color: person.avatarColor,
                    }}
                  >
                    {person.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[14px] leading-[18.2px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      {person.name}
                    </div>
                    <div
                      className="truncate text-[12.5px] leading-[16.25px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      {person.role}
                    </div>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-2.5">
                    {digits && !isDemoIntern ? (
                      <>
                        <a
                          href={`https://wa.me/${digits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sd-icon-btn-sm"
                          aria-label={`WhatsApp ${person.name}`}
                          title={`WhatsApp ${person.name}`}
                        >
                          <MessageSquare size={15} strokeWidth={1.6} />
                        </a>
                        <a
                          href={`tel:${person.mobile}`}
                          className="sd-icon-btn-sm"
                          aria-label={`Call ${person.name}`}
                          title={`Call ${person.name}`}
                        >
                          <Phone size={15} strokeWidth={1.6} />
                        </a>
                      </>
                    ) : (
                      <Link
                        to="/technical-assistance"
                        className="sd-icon-btn-sm"
                        aria-label={`View contact for ${person.name}`}
                        title={
                          isDemoIntern
                            ? "Disabled for demo accounts"
                            : "View details"
                        }
                      >
                        <MessageSquare size={15} strokeWidth={1.6} />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </aside>
  );
};

export default StudentRightSidebar;

