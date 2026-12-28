import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { ModulePerformanceItem } from "../../store/api/apiSlice";

interface ModulePerformanceCardProps {
  modules: ModulePerformanceItem[];
  isLoading: boolean;
}

const PERFORMANCE_LEVELS: Record<
  string,
  { value: number; label: string; display: string }
> = {
  needs_improvement: {
    value: 1,
    label: "Needs Improvement",
    display: "1",
  },
  average: {
    value: 2,
    label: "Average",
    display: "2",
  },
  good: {
    value: 3,
    label: "Good",
    display: "3",
  },
  excellent: {
    value: 4,
    label: "Excellent",
    display: "4",
  },
};

const Y_TICKS = [4, 3, 2, 1, 0];

const getShortLabel = (name: string, index: number) => {
  const match = name.match(/module\s*(\d+)/i);
  if (match) return `M${match[1]}`;
  const miniMatch = name.match(/mini\s*project\s*(\d+)/i);
  if (miniMatch) return `MP ${miniMatch[1]}`;
  if (name.trim().length <= 6) return name.trim();
  return `M${index + 1}`;
};

const ModulePerformanceCard: React.FC<ModulePerformanceCardProps> = ({
  modules,
  isLoading,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const bars = modules.map((item, idx) => {
    const rawKey = item.performance?.performance?.toLowerCase() ?? "";
    const mapped = PERFORMANCE_LEVELS[rawKey] ?? null;
    return {
      id: item.module_id,
      name: item.module_name,
      shortLabel: getShortLabel(item.module_name, idx),
      value: mapped ? mapped.value : 0,
      label: mapped ? mapped.label : "Pending",
      displayValue: mapped ? mapped.display : "",
      status: item.performance?.status ?? "new",
    };
  });

  const hoveredBar = hoveredIdx !== null ? bars[hoveredIdx] : null;

  return (
    <section
      className="sd-card flex flex-col p-5"
      aria-labelledby="sd-module-perf-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="sd-module-perf-heading"
          className="text-[17px] leading-[22.1px] font-bold"
          style={{ color: "var(--sd-text)" }}
        >
          Module performance
        </h2>
        <Link to="/internship-program" className="sd-link-accent">
          View all
        </Link>
      </div>

      <p
        className="mt-1 text-[13.5px] leading-[20.9px]"
        style={{ color: "var(--sd-text-muted)" }}
      >
        Rating on each module, out of 4
      </p>

      {isLoading ? (
        <div className="mt-4 flex h-[200px] items-end gap-3 px-4 pb-6">
          {[65, 80, 50, 95].map((h, i) => (
            <div
              key={i}
              className="flex-1 animate-pulse rounded-t-[4px]"
              style={{ height: `${h}%`, backgroundColor: "var(--sd-track)" }}
            />
          ))}
        </div>
      ) : bars.length === 0 ? (
        <div
          className="mt-4 flex h-[200px] items-center justify-center rounded-xl text-center text-[13.5px]"
          style={{
            backgroundColor: "var(--sd-surface-subtle)",
            color: "var(--sd-text-muted)",
          }}
        >
          No module ratings yet.
        </div>
      ) : (
        <div className="relative mt-5 overflow-x-auto pb-1 pt-5">
          {hoveredBar && (
            <div
              className="sd-popover pointer-events-none absolute right-0 top-0 z-10 px-3 py-2 text-[12px] leading-[17px]"
              role="status"
            >
              <div className="font-bold" style={{ color: "var(--sd-text)" }}>
                {hoveredBar.name}
              </div>
              <div style={{ color: "var(--sd-text-muted)" }}>
                {hoveredBar.value > 0
                  ? `${hoveredBar.label} (${hoveredBar.value}/4)`
                  : hoveredBar.status === "active"
                  ? "In progress"
                  : "Not rated yet"}
              </div>
            </div>
          )}

          <div
            className="grid gap-x-2"
            style={{
              gridTemplateColumns: "26px minmax(0, 1fr)",
              minWidth: bars.length > 5 ? `${26 + bars.length * 52}px` : "100%",
            }}
          >
            {/* Y-axis ticks */}
            <div className="relative h-[176px] select-none">
              {Y_TICKS.map((tick, idx) => (
                <span
                  key={tick}
                  className="absolute right-0 text-[11px] leading-[17px]"
                  style={{
                    color: "var(--sd-text-muted)",
                    top: `${(idx / 4) * 100}%`,
                    transform: "translateY(-50%)",
                  }}
                >
                  {tick}
                </span>
              ))}
            </div>

            {/* Plot area */}
            <div
              className="relative h-[176px]"
              style={{ borderBottom: "1px solid var(--sd-border-strong)" }}
            >
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="pointer-events-none absolute inset-x-0"
                  style={{
                    top: `${(row / 4) * 100}%`,
                    borderTop: "1px solid var(--sd-border)",
                  }}
                />
              ))}

              <div
                className="relative grid h-full items-end gap-[2px]"
                style={{
                  gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`,
                }}
              >
                {bars.map((bar, idx) => {
                  const pct = (bar.value / 4) * 100;
                  const isHovered = hoveredIdx === idx;
                  return (
                    <button
                      key={bar.id}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      aria-label={`${bar.name}: ${
                        bar.value > 0
                          ? `${bar.label}, ${bar.value} of 4`
                          : "not rated yet"
                      }`}
                      className="group relative flex h-full w-full flex-col items-center justify-end focus:outline-none"
                    >
                      {bar.value > 0 ? (
                        <div
                          className="relative w-full max-w-[36px] rounded-t-[4px] transition-all duration-300"
                          style={{
                            height: `${pct}%`,
                            backgroundColor: "var(--sd-accent)",
                            opacity:
                              hoveredIdx === null || isHovered ? 1 : 0.72,
                          }}
                        >
                          <span
                            className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-[12.5px] leading-[19px] font-bold whitespace-nowrap"
                            style={{ color: "var(--sd-text)" }}
                          >
                            {bar.displayValue}
                          </span>
                        </div>
                      ) : (
                        <span
                          className="mb-2 text-[11.5px] leading-[16px] whitespace-nowrap"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {bar.status === "active" ? "Active" : "Pending"}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* X-axis labels */}
            <div />
            <div
              className="grid gap-[2px] pt-[6px]"
              style={{
                gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`,
              }}
            >
              {bars.map((bar) => (
                <span
                  key={`label-${bar.id}`}
                  className="truncate text-center text-[12px] leading-[18.6px]"
                  style={{ color: "var(--sd-text-muted)" }}
                  title={bar.name}
                >
                  {bar.shortLabel}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ModulePerformanceCard;

