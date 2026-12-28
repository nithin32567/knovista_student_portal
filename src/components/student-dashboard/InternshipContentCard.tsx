import React, { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface DashboardTopic {
  student_topic_id: number;
  topic_id: number;
  name: string;
  type: string;
  day_count: number;
  student_topic_status: string;
}

export interface DashboardModule {
  module_id: number;
  name: string;
  priority: number;
  student_module_status: string;
  topics: DashboardTopic[];
}

interface InternshipContentCardProps {
  modules: DashboardModule[];
  sectionId: number | null;
  overallProgress: number;
  isLoading: boolean;
}

const isTopicDone = (status: string) =>
  status?.toLowerCase() === "completed" || status?.toLowerCase() === "done";

const isProjectTopic = (topic: DashboardTopic) =>
  /project|assessment/i.test(topic.name) || topic.type?.toLowerCase() === "mcq";

const InternshipContentCard: React.FC<InternshipContentCardProps> = ({
  modules,
  sectionId,
  overallProgress,
  isLoading,
}) => {
  const navigate = useNavigate();
  const [expandedModuleId, setExpandedModuleId] = useState<number | null>(null);

  const stats = useMemo(() => {
    const sorted = [...modules].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
    let totalTopics = 0;
    let completedTopics = 0;
    const rows = sorted.map((mod) => {
      const total = mod.topics?.length ?? 0;
      const done = (mod.topics ?? []).filter((t) =>
        isTopicDone(t.student_topic_status)
      ).length;
      totalTopics += total;
      completedTopics += done;
      const isComplete = total > 0 && done === total;
      const isActive =
        !isComplete &&
        (done > 0 ||
          mod.student_module_status?.toLowerCase() === "active" ||
          mod.student_module_status?.toLowerCase() === "in_progress");
      const dayValues = (mod.topics ?? [])
        .map((t) => t.day_count)
        .filter((d) => typeof d === "number" && d > 0);
      const minDay = dayValues.length > 0 ? Math.min(...dayValues) : null;
      const maxDay = dayValues.length > 0 ? Math.max(...dayValues) : null;
      return {
        ...mod,
        total,
        done,
        isComplete,
        isActive,
        pct: total > 0 ? Math.round((done / total) * 100) : 0,
        dayRange:
          minDay !== null && maxDay !== null
            ? minDay === maxDay
              ? `Day ${minDay}`
              : `Days ${minDay} to ${maxDay}`
            : null,
      };
    });
    const pct =
      totalTopics > 0
        ? Math.round((completedTopics / totalTopics) * 100)
        : Math.round(overallProgress || 0);
    return { rows, totalTopics, completedTopics, pct };
  }, [modules, overallProgress]);

  const activeExpanded = useMemo(() => {
    if (expandedModuleId !== null) {
      return stats.rows.find((m) => m.module_id === expandedModuleId) ?? null;
    }
    return null;
  }, [expandedModuleId, stats.rows]);

  const defaultPreviewModule = useMemo(() => {
    if (activeExpanded) return activeExpanded;
    return (
      stats.rows.find((m) => m.isActive) ??
      stats.rows.find((m) => m.topics && m.topics.length > 0) ??
      null
    );
  }, [activeExpanded, stats.rows]);

  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  const openDetail = () => {
    if (sectionId) {
      navigate(`/internship-detail/${sectionId}`);
    } else {
      navigate("/internship-program");
    }
  };

  return (
    <section
      className="sd-card flex flex-col p-5"
      aria-labelledby="sd-content-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="sd-content-heading"
          className="text-[17px] leading-[22.1px] font-bold"
          style={{ color: "var(--sd-text)" }}
        >
          Internship content
        </h2>
        <span
          className="text-[13.5px] leading-[20.9px] whitespace-nowrap"
          style={{ color: "var(--sd-text-muted)" }}
        >
          {stats.totalTopics > 0
            ? `${stats.completedTopics}/${stats.totalTopics}, ${stats.pct}%`
            : `${Math.round(overallProgress || 0)}%`}
        </span>
      </div>

      {isLoading ? (
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-8 animate-pulse rounded-lg"
              style={{ backgroundColor: "var(--sd-track)" }}
            />
          ))}
        </div>
      ) : stats.rows.length === 0 ? (
        <div
          className="mt-4 rounded-xl px-4 py-8 text-center text-[13.5px]"
          style={{
            backgroundColor: "var(--sd-surface-subtle)",
            color: "var(--sd-text-muted)",
          }}
        >
          No modules available yet.{" "}
          <button
            type="button"
            onClick={() => navigate("/internship-program")}
            className="sd-link-accent ml-1"
          >
            View program
          </button>
        </div>
      ) : (
        <div className="mt-1.5">
          {stats.rows.map((mod, idx) => {
            const isLast = idx === stats.rows.length - 1;
            const isSelected = defaultPreviewModule?.module_id === mod.module_id;
            return (
              <button
                key={mod.module_id}
                type="button"
                onClick={() => {
                  if (expandedModuleId === mod.module_id && isAccordionOpen) {
                    setIsAccordionOpen(false);
                  } else {
                    setExpandedModuleId(mod.module_id);
                    setIsAccordionOpen(true);
                  }
                }}
                className={`grid w-full grid-cols-[minmax(0,1fr)_110px_64px] items-center gap-3 py-[11px] text-left transition-opacity hover:opacity-85 ${
                  !isLast ? "sd-divider-b" : ""
                }`}
              >
                <span
                  className={`truncate text-[14.5px] leading-[22.475px] ${
                    mod.isActive || (isSelected && isAccordionOpen)
                      ? "font-bold"
                      : "font-normal"
                  }`}
                  style={{ color: "var(--sd-text)" }}
                >
                  {mod.name}
                </span>
                <div className="sd-track">
                  <div
                    className={`sd-track-fill ${
                      mod.isComplete ? "sd-track-fill-complete" : ""
                    }`}
                    style={{ width: `${mod.pct}%` }}
                  />
                </div>
                <span
                  className={`text-right text-[13px] leading-[20.15px] ${
                    mod.isActive ? "font-bold" : "font-normal"
                  }`}
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {mod.done}/{mod.total}
                </span>
              </button>
            );
          })}

          {defaultPreviewModule && (
            <div className="sd-divider-t mt-1 pt-1">
              <button
                type="button"
                onClick={() => setIsAccordionOpen((prev) => !prev)}
                aria-expanded={isAccordionOpen}
                className="flex w-full items-center gap-3.5 py-3 text-left"
              >
                <span
                  className="truncate text-[13.5px] leading-[20.9px] font-bold"
                  style={{ color: "var(--sd-text)" }}
                >
                  {defaultPreviewModule.name} topics
                </span>
                {defaultPreviewModule.dayRange && (
                  <span
                    className="hidden truncate text-[13.5px] leading-[20.9px] sm:inline"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    {defaultPreviewModule.dayRange}
                  </span>
                )}
                <ChevronDown
                  size={18}
                  className={`ml-auto flex-shrink-0 transition-transform duration-200 ${
                    isAccordionOpen ? "rotate-180" : ""
                  }`}
                  style={{ color: "var(--sd-text-muted)" }}
                />
              </button>

              {isAccordionOpen && (
                <div className="max-h-[360px] overflow-y-auto pr-1">
                  {defaultPreviewModule.topics.length === 0 ? (
                    <p
                      className="py-3 text-[13px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      No topics in this module yet.
                    </p>
                  ) : (
                    defaultPreviewModule.topics.map((topic) => {
                      const done = isTopicDone(topic.student_topic_status);
                      const highlighted = isProjectTopic(topic);
                      const statusLabel = done
                        ? highlighted
                          ? "Completed"
                          : "Done"
                        : topic.student_topic_status
                            ?.toLowerCase()
                            .includes("progress")
                        ? "In progress"
                        : "Pending";
                      const statusColor = done
                        ? "var(--sd-green)"
                        : statusLabel === "In progress"
                        ? "var(--sd-accent-text)"
                        : "var(--sd-text-muted)";

                      return (
                        <button
                          key={topic.student_topic_id || topic.topic_id}
                          type="button"
                          onClick={openDetail}
                          className={
                            highlighted
                              ? "my-1.5 grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 rounded-[12px] px-4 py-[9px] text-left transition-opacity hover:opacity-90"
                              : "sd-divider-t grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 py-[9px] text-left transition-opacity hover:opacity-80"
                          }
                          style={
                            highlighted
                              ? { backgroundColor: "var(--sd-accent-soft)" }
                              : undefined
                          }
                        >
                          <span
                            className={`truncate text-[14.5px] leading-[22.475px] ${
                              highlighted ? "font-bold" : "font-normal"
                            }`}
                            style={{ color: "var(--sd-text)" }}
                          >
                            {topic.name}
                          </span>
                          <span
                            className="text-[13px] leading-[20.15px] whitespace-nowrap"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            {topic.day_count > 0
                              ? `Day ${topic.day_count}`
                              : topic.type}
                          </span>
                          <span
                            className="inline-flex min-w-[68px] items-center justify-end gap-1.5 text-[13.5px] leading-[20.9px] font-medium whitespace-nowrap"
                            style={{ color: statusColor }}
                          >
                            <span
                              className="h-[7px] w-[7px] rounded-full flex-shrink-0"
                              style={{ backgroundColor: statusColor }}
                            />
                            {statusLabel}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default InternshipContentCard;

