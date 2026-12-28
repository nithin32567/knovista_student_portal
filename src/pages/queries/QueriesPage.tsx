import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Lightbulb,
  Paperclip,
  Plus,
  Search,
  Ticket,
} from "lucide-react";
import { useSelector } from "react-redux";
import {
  useGetProgramExtensionsQuery,
  useGetSuggestionsQuery,
  useGetTicketListQuery,
} from "../../store/api/apiSlice";
import { RootState } from "../../store/store";
import CreateTicketModal from "../../components/CreateTicketModal";
import AddSuggestionModal from "../../components/AddSuggestionModal";
import RequestExtensionModal from "../../components/RequestExtensionModal";
import StudentPortalShell from "../../components/student-dashboard/StudentPortalShell";

const getInitials = (name?: string | null) => {
  if (!name?.trim()) return "ST";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const QueriesPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Preserve existing fallback

  const {
    data: ticketsData,
    isLoading: isLoadingTickets,
    isFetching: isFetchingTickets,
  } = useGetTicketListQuery({ student_id: studentId });

  const [activeTab, setActiveTab] = useState<
    "tickets" | "suggestions" | "extensions"
  >("tickets");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);

  useEffect(() => {
    const handler = setTimeout(
      () => setDebouncedSearchTerm(searchTerm.trim()),
      350
    );
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const suggestionQueryArgs = useMemo(() => {
    const args: { student_id: number; keyword?: string } = {
      student_id: studentId,
    };

    if (activeTab === "suggestions" && debouncedSearchTerm.length > 0) {
      args.keyword = debouncedSearchTerm;
    }

    return args;
  }, [studentId, activeTab, debouncedSearchTerm]);

  const {
    data: suggestionsData,
    isLoading: isLoadingSuggestions,
    isFetching: isFetchingSuggestions,
  } = useGetSuggestionsQuery(suggestionQueryArgs);

  const {
    data: extensionsData,
    isLoading: isLoadingExtensions,
    isFetching: isFetchingExtensions,
  } = useGetProgramExtensionsQuery({ student_id: studentId });

  const normalizeStatus = (status: string | null | undefined) =>
    (status || "").toLowerCase().replace(/[_-]/g, " ");

  const formatStatusLabel = (status: string | null | undefined) => {
    const normalized = normalizeStatus(status);
    if (!normalized) return "Unknown";
    return normalized
      .split(" ")
      .filter(Boolean)
      .map(
        (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join(" ");
  };

  const getStatusDotColor = (status: string | null | undefined) => {
    const normalized = normalizeStatus(status);
    if (
      normalized === "resolved" ||
      normalized === "implemented" ||
      normalized === "completed" ||
      normalized === "approved" ||
      normalized === "accepted" ||
      normalized === "granted" ||
      normalized === "answered"
    ) {
      return "var(--sd-green)";
    }
    if (
      normalized === "rejected" ||
      normalized === "declined" ||
      normalized === "denied"
    ) {
      return "var(--sd-danger)";
    }
    if (
      normalized === "closed" ||
      normalized === "archived" ||
      normalized === "inactive"
    ) {
      return "var(--sd-text-muted)";
    }
    if (
      normalized === "in progress" ||
      normalized === "under review" ||
      normalized === "in review" ||
      normalized === "review" ||
      normalized === "reviewed"
    ) {
      return "var(--sd-accent-text)";
    }
    return "var(--sd-blue-icon)";
  };

  const formatDateValue = (value: string | null | undefined) => {
    if (!value) return "Date unavailable";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Date unavailable";
    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const ticketsStats = useMemo(() => {
    const list = ticketsData?.data ?? [];
    const open = list.filter((ticket) => {
      const status = normalizeStatus(ticket.status);
      return status !== "resolved" && status !== "closed";
    }).length;
    const resolved = list.filter((ticket) => {
      const status = normalizeStatus(ticket.status);
      return status === "resolved" || status === "closed";
    }).length;

    return {
      total: list.length,
      open,
      resolved,
    };
  }, [ticketsData]);

  const filteredTickets = useMemo(() => {
    const list = ticketsData?.data ?? [];
    if (activeTab !== "tickets") return list;
    if (!debouncedSearchTerm) return list;

    const term = debouncedSearchTerm.toLowerCase();
    return list.filter((ticket) => {
      const title = ticket.title?.toLowerCase() ?? "";
      const description = ticket.description?.toLowerCase() ?? "";
      const status = ticket.status?.toLowerCase() ?? "";
      return (
        title.includes(term) ||
        description.includes(term) ||
        status.includes(term)
      );
    });
  }, [ticketsData, activeTab, debouncedSearchTerm]);

  const suggestions = useMemo(
    () => suggestionsData?.data ?? [],
    [suggestionsData?.data]
  );
  const extensions = useMemo(
    () => extensionsData?.data ?? [],
    [extensionsData?.data]
  );

  const extensionStats = useMemo(() => {
    const pending = extensions.filter((extension) => {
      const status = normalizeStatus(extension.status);
      return (
        status === "new" ||
        status === "pending" ||
        status === "in review" ||
        status === "under review"
      );
    }).length;
    const approved = extensions.filter((extension) => {
      const status = normalizeStatus(extension.status);
      return (
        status === "approved" ||
        status === "accepted" ||
        status === "granted" ||
        status === "completed"
      );
    }).length;

    return {
      total: extensions.length,
      pending,
      approved,
    };
  }, [extensions]);

  const filteredExtensions = useMemo(() => {
    if (activeTab !== "extensions") return extensions;
    if (!debouncedSearchTerm) return extensions;

    const term = debouncedSearchTerm.toLowerCase();
    return extensions.filter((extension) => {
      const batchName = extension.batch?.name?.toLowerCase() ?? "";
      const status = extension.status?.toLowerCase() ?? "";
      const studentName = extension.student
        ? `${extension.student.first_name ?? ""} ${
            extension.student.last_name ?? ""
          }`.toLowerCase()
        : "";

      return (
        batchName.includes(term) ||
        status.includes(term) ||
        studentName.includes(term)
      );
    });
  }, [extensions, activeTab, debouncedSearchTerm]);

  const latestSuggestionDate = useMemo(() => {
    if (!suggestions.length) return null;
    return suggestions.reduce<string | null>((latest, item) => {
      if (!item.created_at) return latest;
      const currentTime = new Date(item.created_at).getTime();
      if (Number.isNaN(currentTime)) return latest;

      if (!latest) return item.created_at;
      const latestTime = new Date(latest).getTime();
      if (Number.isNaN(latestTime)) return item.created_at;

      return currentTime > latestTime ? item.created_at : latest;
    }, null);
  }, [suggestions]);

  const latestSuggestionDateLabel = useMemo(() => {
    if (!latestSuggestionDate) return null;
    const parsed = new Date(latestSuggestionDate);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, [latestSuggestionDate]);

  const isInitialLoading =
    activeTab === "tickets"
      ? isLoadingTickets
      : activeTab === "suggestions"
      ? isLoadingSuggestions
      : isLoadingExtensions;

  const isFetchingCurrent =
    (isFetchingTickets && activeTab === "tickets") ||
    (isFetchingSuggestions && activeTab === "suggestions") ||
    (isFetchingExtensions && activeTab === "extensions");

  const suggestionsCount = suggestions.length;
  const extensionsCount = extensions.length;
  const resultsCount =
    activeTab === "tickets"
      ? filteredTickets.length
      : activeTab === "suggestions"
      ? suggestionsCount
      : filteredExtensions.length;
  const hasSearchTerm = debouncedSearchTerm.length > 0;

  // Keep selected item valid for the active filtered list
  const selectedTicket = useMemo(() => {
    if (activeTab !== "tickets" || filteredTickets.length === 0) return null;
    return (
      filteredTickets.find((t) => t.id === selectedId) ?? filteredTickets[0]
    );
  }, [activeTab, filteredTickets, selectedId]);

  const selectedSuggestion = useMemo(() => {
    if (activeTab !== "suggestions" || suggestions.length === 0) return null;
    return suggestions.find((s) => s.id === selectedId) ?? suggestions[0];
  }, [activeTab, suggestions, selectedId]);

  const selectedExtension = useMemo(() => {
    if (activeTab !== "extensions" || filteredExtensions.length === 0)
      return null;
    return (
      filteredExtensions.find((e) => e.id === selectedId) ??
      filteredExtensions[0]
    );
  }, [activeTab, filteredExtensions, selectedId]);

  const studentInitials = getInitials(user?.name);

  return (
    <StudentPortalShell activeNav="queries">
      <div className="flex flex-col gap-5">
        {/* Heading Row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1
              className="text-[27px] leading-[32.4px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              Queries
            </h1>
            <p
              className="mt-1 text-[13.5px] leading-[20.9px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              Track your tickets, share suggestions, and request extensions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTicketModalOpen(true)}
              className="sd-btn-primary h-[36px] px-4 text-[13px]"
            >
              <Plus size={15} strokeWidth={2} />
              <span>Create Ticket</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSuggestionModalOpen(true)}
              className="sd-btn-outline h-[36px] px-4 text-[13px]"
            >
              <Plus size={15} strokeWidth={1.8} />
              <span>Add Suggestion</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExtensionModalOpen(true)}
              className="sd-btn-outline h-[36px] px-4 text-[13px]"
            >
              <Clock size={14} strokeWidth={1.8} />
              <span>Request Extension</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip (Figma card anatomy) */}
        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-3">
          <div className="sd-card flex items-center justify-between gap-3 p-[18px]">
            <div className="min-w-0">
              <p
                className="text-[13.5px] font-bold"
                style={{ color: "var(--sd-text-secondary)" }}
              >
                Support Tickets
              </p>
              <p
                className="mt-1.5 text-[30px] leading-[30px] font-bold"
                style={{ color: "var(--sd-text)", letterSpacing: "-0.3px" }}
              >
                {isLoadingTickets && !ticketsData ? "—" : ticketsStats.total}
              </p>
              <div
                className="mt-2.5 flex flex-wrap items-center gap-3 text-[12.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-[6px] w-[6px] rounded-full"
                    style={{ backgroundColor: "var(--sd-blue-icon)" }}
                  />
                  Open:{" "}
                  {isLoadingTickets && !ticketsData ? "—" : ticketsStats.open}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-[6px] w-[6px] rounded-full"
                    style={{ backgroundColor: "var(--sd-green)" }}
                  />
                  Resolved:{" "}
                  {isLoadingTickets && !ticketsData
                    ? "—"
                    : ticketsStats.resolved}
                </span>
              </div>
            </div>
            <span
              className="inline-flex h-[40px] w-[40px] flex-shrink-0 items-center justify-center rounded-[12px]"
              style={{
                backgroundColor: "var(--sd-purple-soft)",
                color: "var(--sd-purple-text)",
              }}
            >
              <Ticket size={20} strokeWidth={1.6} />
            </span>
          </div>

          <div className="sd-card flex items-center justify-between gap-3 p-[18px]">
            <div className="min-w-0">
              <p
                className="text-[13.5px] font-bold"
                style={{ color: "var(--sd-text-secondary)" }}
              >
                Suggestions Shared
              </p>
              <p
                className="mt-1.5 text-[30px] leading-[30px] font-bold"
                style={{ color: "var(--sd-text)", letterSpacing: "-0.3px" }}
              >
                {isLoadingSuggestions && !suggestionsData
                  ? "—"
                  : suggestionsCount}
              </p>
              <p
                className="mt-2.5 truncate text-[12.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                {latestSuggestionDateLabel
                  ? `Latest on ${latestSuggestionDateLabel}`
                  : "Share ideas to improve the portal."}
              </p>
            </div>
            <span
              className="inline-flex h-[40px] w-[40px] flex-shrink-0 items-center justify-center rounded-[12px]"
              style={{
                backgroundColor: "var(--sd-accent-soft)",
                color: "var(--sd-accent-text)",
              }}
            >
              <Lightbulb size={20} strokeWidth={1.6} />
            </span>
          </div>

          <div className="sd-card flex items-center justify-between gap-3 p-[18px]">
            <div className="min-w-0">
              <p
                className="text-[13.5px] font-bold"
                style={{ color: "var(--sd-text-secondary)" }}
              >
                Extension Requests
              </p>
              <p
                className="mt-1.5 text-[30px] leading-[30px] font-bold"
                style={{ color: "var(--sd-text)", letterSpacing: "-0.3px" }}
              >
                {isLoadingExtensions && !extensionsData
                  ? "—"
                  : extensionStats.total}
              </p>
              <div
                className="mt-2.5 flex flex-wrap items-center gap-3 text-[12.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-[6px] w-[6px] rounded-full"
                    style={{ backgroundColor: "var(--sd-blue-icon)" }}
                  />
                  Pending:{" "}
                  {isLoadingExtensions && !extensionsData
                    ? "—"
                    : extensionStats.pending}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-[6px] w-[6px] rounded-full"
                    style={{ backgroundColor: "var(--sd-green)" }}
                  />
                  Approved:{" "}
                  {isLoadingExtensions && !extensionsData
                    ? "—"
                    : extensionStats.approved}
                </span>
              </div>
            </div>
            <span
              className="inline-flex h-[40px] w-[40px] flex-shrink-0 items-center justify-center rounded-[12px]"
              style={{
                backgroundColor: "var(--sd-blue-tint)",
                color: "var(--sd-blue-icon)",
              }}
            >
              <Clock size={20} strokeWidth={1.6} />
            </span>
          </div>
        </div>

        {/* Master-Detail Queries Workspace (Figma 43:113) */}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[310px_minmax(0,1fr)]">
          {/* Left pane: Tabs, Search & List (Figma 43:115) */}
          <aside className="sd-card flex flex-col gap-3.5 p-5">
            {/* Segmented tabs matching Figma 39:222 */}
            <div
              className="grid grid-cols-3 rounded-full p-[3px]"
              style={{ backgroundColor: "var(--sd-track)" }}
              role="tablist"
              aria-label="Query categories"
            >
              {[
                {
                  id: "tickets" as const,
                  label: "Tickets",
                  count:
                    isLoadingTickets && !ticketsData
                      ? "·"
                      : ticketsStats.total.toString(),
                },
                {
                  id: "suggestions" as const,
                  label: "Ideas",
                  count:
                    isLoadingSuggestions && !suggestionsData
                      ? "·"
                      : suggestionsCount.toString(),
                },
                {
                  id: "extensions" as const,
                  label: "Extend",
                  count:
                    isLoadingExtensions && !extensionsData
                      ? "·"
                      : extensionsCount.toString(),
                },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSelectedId(null);
                    }}
                    className="inline-flex h-[32px] items-center justify-center gap-1 rounded-full px-2 text-[12.5px] leading-none transition"
                    style={{
                      backgroundColor: isActive
                        ? "var(--sd-surface)"
                        : "transparent",
                      color: isActive
                        ? "var(--sd-text)"
                        : "var(--sd-text-secondary)",
                      fontWeight: isActive ? 600 : 500,
                    }}
                  >
                    <span>{tab.label}</span>
                    <span
                      className="text-[11px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search input */}
            <div
              className="flex h-[38px] items-center gap-2 rounded-full px-3"
              style={{
                backgroundColor: "var(--sd-surface-subtle)",
                border: "1px solid var(--sd-border)",
              }}
            >
              <Search
                size={15}
                className="flex-shrink-0"
                style={{ color: "var(--sd-text-muted)" }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  activeTab === "tickets"
                    ? "Search tickets..."
                    : activeTab === "suggestions"
                    ? "Search suggestions..."
                    : "Search extensions..."
                }
                aria-label="Search queries"
                className="min-w-0 flex-1 border-0 bg-transparent text-[13px] outline-none"
                style={{
                  color: "var(--sd-text)",
                  backgroundColor: "transparent",
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="text-[12px] font-semibold"
                  style={{ color: "var(--sd-accent-text)" }}
                >
                  Clear
                </button>
              )}
            </div>

            {hasSearchTerm && (
              <p
                className="px-1 text-[12px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Showing {resultsCount} result{resultsCount === 1 ? "" : "s"} for
                &ldquo;{debouncedSearchTerm}&rdquo;
              </p>
            )}

            {/* List items (Figma 43:122) */}
            {isInitialLoading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-[72px] animate-pulse rounded-[12px]"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                ))}
              </div>
            ) : activeTab === "tickets" ? (
              filteredTickets.length === 0 ? (
                <p
                  className="py-6 text-center text-[13px]"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {hasSearchTerm ? "No matching tickets." : "No tickets yet."}
                </p>
              ) : (
                <div className="flex max-h-[540px] flex-col gap-1 overflow-y-auto pr-0.5">
                  {filteredTickets.map((ticket) => {
                    const isSelected = selectedTicket?.id === ticket.id;
                    const dotColor = ticket.replied_comment
                      ? "var(--sd-green)"
                      : getStatusDotColor(ticket.status);
                    const statusText = ticket.replied_comment
                      ? "Answered"
                      : formatStatusLabel(ticket.status);
                    return (
                      <button
                        key={ticket.id}
                        type="button"
                        onClick={() => setSelectedId(ticket.id)}
                        className="w-full rounded-[12px] p-3 text-left transition-colors"
                        style={{
                          backgroundColor: isSelected
                            ? "var(--sd-accent-soft)"
                            : "transparent",
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-[7px] w-[7px] flex-shrink-0 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span
                            className="text-[12.5px] leading-[19.4px] font-medium"
                            style={{ color: dotColor }}
                          >
                            {statusText}
                          </span>
                        </div>
                        <div
                          className="mt-1 line-clamp-2 text-[14.5px] leading-[21px] font-semibold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {ticket.title}
                        </div>
                        <div
                          className="mt-0.5 text-[12.5px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {formatDateValue(ticket.created_at)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : activeTab === "suggestions" ? (
              suggestions.length === 0 ? (
                <p
                  className="py-6 text-center text-[13px]"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  {hasSearchTerm
                    ? "No matching suggestions."
                    : "No suggestions yet."}
                </p>
              ) : (
                <div className="flex max-h-[540px] flex-col gap-1 overflow-y-auto pr-0.5">
                  {suggestions.map((suggestion) => {
                    const isSelected = selectedSuggestion?.id === suggestion.id;
                    const dotColor = getStatusDotColor(suggestion.status);
                    return (
                      <button
                        key={suggestion.id}
                        type="button"
                        onClick={() => setSelectedId(suggestion.id)}
                        className="w-full rounded-[12px] p-3 text-left transition-colors"
                        style={{
                          backgroundColor: isSelected
                            ? "var(--sd-accent-soft)"
                            : "transparent",
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-[7px] w-[7px] flex-shrink-0 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span
                            className="text-[12.5px] leading-[19.4px] font-medium"
                            style={{ color: dotColor }}
                          >
                            {formatStatusLabel(suggestion.status)}
                          </span>
                        </div>
                        <div
                          className="mt-1 line-clamp-2 text-[14.5px] leading-[21px] font-semibold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {suggestion.suggesstion ||
                            `Suggestion #${suggestion.id}`}
                        </div>
                        <div
                          className="mt-0.5 text-[12.5px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {formatDateValue(suggestion.created_at)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : filteredExtensions.length === 0 ? (
              <p
                className="py-6 text-center text-[13px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                {hasSearchTerm
                  ? "No matching extensions."
                  : "No extension requests yet."}
              </p>
            ) : (
              <div className="flex max-h-[540px] flex-col gap-1 overflow-y-auto pr-0.5">
                {filteredExtensions.map((extension) => {
                  const isSelected = selectedExtension?.id === extension.id;
                  const dotColor = getStatusDotColor(extension.status);
                  return (
                    <button
                      key={extension.id}
                      type="button"
                      onClick={() => setSelectedId(extension.id)}
                      className="w-full rounded-[12px] p-3 text-left transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? "var(--sd-accent-soft)"
                          : "transparent",
                      }}
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-[7px] w-[7px] flex-shrink-0 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span
                          className="text-[12.5px] leading-[19.4px] font-medium"
                          style={{ color: dotColor }}
                        >
                          {formatStatusLabel(extension.status)}
                        </span>
                      </div>
                      <div
                        className="mt-1 line-clamp-2 text-[14.5px] leading-[21px] font-semibold"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {extension.batch?.name ||
                          `Batch #${extension.batch?.id ?? extension.id}`}
                      </div>
                      <div
                        className="mt-0.5 text-[12.5px]"
                        style={{ color: "var(--sd-text-muted)" }}
                      >
                        {formatDateValue(extension.created_at)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {isFetchingCurrent && (
              <p
                className="text-center text-[12px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Refreshing {activeTab}...
              </p>
            )}
          </aside>

          {/* Right pane: Selected item thread / details (Figma 43:141) */}
          <section
            className="sd-card flex flex-col gap-5 p-5 lg:p-6"
            aria-label="Selected query details"
          >
            {isInitialLoading ? (
              <div className="space-y-4 py-6">
                <div
                  className="h-7 w-2/3 animate-pulse rounded-lg"
                  style={{ backgroundColor: "var(--sd-track)" }}
                />
                <div
                  className="h-24 w-full animate-pulse rounded-xl"
                  style={{ backgroundColor: "var(--sd-track)" }}
                />
                <div
                  className="h-24 w-full animate-pulse rounded-xl"
                  style={{ backgroundColor: "var(--sd-track)" }}
                />
              </div>
            ) : activeTab === "tickets" ? (
              selectedTicket ? (
                <>
                  {/* Thread header (Figma 43:142) */}
                  <div className="sd-divider-b flex flex-wrap items-start justify-between gap-3 pb-4">
                    <div className="min-w-0 flex-1">
                      <h2
                        className="text-[22px] leading-[27px] font-bold"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {selectedTicket.title}
                      </h2>
                      <p
                        className="mt-1.5 text-[13.5px] leading-[20.9px]"
                        style={{ color: "var(--sd-text-secondary)" }}
                      >
                        Asked on {formatDateValue(selectedTicket.created_at)}
                        {selectedTicket.attachments.length > 0
                          ? ` · ${selectedTicket.attachments.length} attachment${
                              selectedTicket.attachments.length === 1 ? "" : "s"
                            }`
                          : ""}
                      </p>
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold"
                      style={{
                        backgroundColor: "var(--sd-surface-subtle)",
                        border: "1px solid var(--sd-border)",
                        color: getStatusDotColor(selectedTicket.status),
                      }}
                    >
                      <span
                        className="h-[6px] w-[6px] rounded-full"
                        style={{
                          backgroundColor: getStatusDotColor(
                            selectedTicket.status
                          ),
                        }}
                      />
                      {formatStatusLabel(selectedTicket.status)}
                    </span>
                  </div>

                  {/* Student message row (Figma 43:154) */}
                  <div className="sd-divider-b grid grid-cols-[34px_minmax(0,1fr)] gap-3 pb-[18px]">
                    <div
                      className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[12px] font-semibold text-white"
                      style={{ backgroundColor: "var(--sd-purple)" }}
                    >
                      {studentInitials}
                    </div>
                    <div className="min-w-0">
                      <p
                        className="text-[13.5px] font-bold"
                        style={{ color: "var(--sd-text)" }}
                      >
                        You{" "}
                        <span
                          className="font-normal"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          {formatDateValue(selectedTicket.created_at)}
                        </span>
                      </p>
                      <p
                        className="mt-1.5 whitespace-pre-line text-[15px] leading-[23.25px]"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {selectedTicket.description}
                      </p>

                      {selectedTicket.attachments.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {selectedTicket.attachments.map((attachment, idx) => (
                            <a
                              key={idx}
                              href={attachment}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="sd-btn-outline h-[30px] px-3 text-[12px]"
                            >
                              <Paperclip size={12} />
                              <span>Attachment {idx + 1}</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reply row (Figma 43:173) */}
                  {selectedTicket.replied_comment ? (
                    <div className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-1">
                      <div
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[12px] font-semibold"
                        style={{
                          backgroundColor: "var(--sd-accent-avatar)",
                          color: "var(--sd-accent-ink)",
                        }}
                      >
                        KN
                      </div>
                      <div className="min-w-0">
                        <p
                          className="text-[13.5px] font-bold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          Support reply{" "}
                          {selectedTicket.replied_on && (
                            <span
                              className="font-normal"
                              style={{ color: "var(--sd-text-muted)" }}
                            >
                              {formatDateValue(selectedTicket.replied_on)}
                            </span>
                          )}
                        </p>
                        <p
                          className="mt-1.5 whitespace-pre-line text-[15px] leading-[23.25px]"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {selectedTicket.replied_comment}
                        </p>

                        {selectedTicket.reply_attachments.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {selectedTicket.reply_attachments.map(
                              (attachment, idx) => (
                                <a
                                  key={idx}
                                  href={attachment}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="sd-btn-outline h-[30px] px-3 text-[12px]"
                                >
                                  <Paperclip size={12} />
                                  <span>Reply {idx + 1}</span>
                                </a>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-1">
                      <div
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[10px] font-semibold"
                        style={{
                          backgroundColor: "var(--sd-track)",
                          color: "var(--sd-text-secondary)",
                        }}
                      >
                        KN
                      </div>
                      <div>
                        <p
                          className="text-[13.5px] font-bold"
                          style={{ color: "var(--sd-text)" }}
                        >
                          Support team
                        </p>
                        <p
                          className="mt-1 text-[14.5px] leading-[22px]"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          Waiting for a reply from the support team.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Footer prompt bar (Figma 43:249) */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-4 py-3.5"
                    style={{
                      backgroundColor: "var(--sd-surface-subtle)",
                      border: "1px solid var(--sd-border)",
                    }}
                  >
                    <span
                      className="text-[15px] font-medium"
                      style={{ color: "var(--sd-text)" }}
                    >
                      Have another question?
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsTicketModalOpen(true)}
                      className="sd-btn-primary"
                    >
                      Create Ticket
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <span
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: "var(--sd-surface-subtle)",
                      color: "var(--sd-text-muted)",
                    }}
                  >
                    <Ticket size={26} strokeWidth={1.5} />
                  </span>
                  <h2
                    className="mt-4 text-[18px] font-bold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    No Tickets Yet
                  </h2>
                  <p
                    className="mt-1.5 max-w-sm text-[13.5px]"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    You haven&apos;t created any support tickets. Start by
                    sharing what you need help with.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsTicketModalOpen(true)}
                    className="sd-btn-primary mt-5 h-[38px] px-5"
                  >
                    <Plus size={15} />
                    <span>Create your first ticket</span>
                  </button>
                </div>
              )
            ) : activeTab === "suggestions" ? (
              selectedSuggestion ? (
                <>
                  <div className="sd-divider-b flex flex-wrap items-start justify-between gap-3 pb-4">
                    <div>
                      <h2
                        className="text-[22px] leading-[27px] font-bold"
                        style={{ color: "var(--sd-text)" }}
                      >
                        Suggestion #{selectedSuggestion.id}
                      </h2>
                      <p
                        className="mt-1.5 text-[13.5px]"
                        style={{ color: "var(--sd-text-secondary)" }}
                      >
                        {selectedSuggestion.student
                          ? `${selectedSuggestion.student.first_name} ${selectedSuggestion.student.last_name}`
                          : "You"}{" "}
                        · {formatDateValue(selectedSuggestion.created_at)}
                      </p>
                    </div>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold"
                      style={{
                        backgroundColor: "var(--sd-surface-subtle)",
                        border: "1px solid var(--sd-border)",
                        color: getStatusDotColor(selectedSuggestion.status),
                      }}
                    >
                      <span
                        className="h-[6px] w-[6px] rounded-full"
                        style={{
                          backgroundColor: getStatusDotColor(
                            selectedSuggestion.status
                          ),
                        }}
                      />
                      {formatStatusLabel(selectedSuggestion.status)}
                    </span>
                  </div>

                  <div className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-1">
                    <div
                      className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[12px] font-semibold text-white"
                      style={{ backgroundColor: "var(--sd-purple)" }}
                    >
                      {studentInitials}
                    </div>
                    <div className="min-w-0">
                      <p
                        className="text-[13.5px] font-bold"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {selectedSuggestion.student
                          ? `${selectedSuggestion.student.first_name} ${selectedSuggestion.student.last_name}`
                          : "You"}
                        {selectedSuggestion.student?.email && (
                          <span
                            className="ml-2 font-normal"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            {selectedSuggestion.student.email}
                          </span>
                        )}
                      </p>
                      <p
                        className="mt-2 whitespace-pre-line text-[15px] leading-[23.25px]"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {selectedSuggestion.suggesstion}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-4 py-3.5"
                    style={{
                      backgroundColor: "var(--sd-surface-subtle)",
                      border: "1px solid var(--sd-border)",
                    }}
                  >
                    <span
                      className="text-[15px] font-medium"
                      style={{ color: "var(--sd-text)" }}
                    >
                      Have another idea to share?
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSuggestionModalOpen(true)}
                      className="sd-btn-primary"
                    >
                      Add Suggestion
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <span
                    className="inline-flex h-14 w-14 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: "var(--sd-accent-soft)",
                      color: "var(--sd-accent-text)",
                    }}
                  >
                    <Lightbulb size={26} strokeWidth={1.5} />
                  </span>
                  <h2
                    className="mt-4 text-[18px] font-bold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    No Suggestions Yet
                  </h2>
                  <p
                    className="mt-1.5 max-w-sm text-[13.5px]"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    Share your ideas and suggestions to help us build a better
                    experience for you.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSuggestionModalOpen(true)}
                    className="sd-btn-primary mt-5 h-[38px] px-5"
                  >
                    <Plus size={15} />
                    <span>Add your first suggestion</span>
                  </button>
                </div>
              )
            ) : selectedExtension ? (
              <>
                <div className="sd-divider-b flex flex-wrap items-start justify-between gap-3 pb-4">
                  <div>
                    <h2
                      className="text-[22px] leading-[27px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      {selectedExtension.batch?.name ||
                        `Batch #${
                          selectedExtension.batch?.id ?? selectedExtension.id
                        }`}
                    </h2>
                    {selectedExtension.student && (
                      <p
                        className="mt-1.5 text-[13.5px]"
                        style={{ color: "var(--sd-text-secondary)" }}
                      >
                        Requested by {selectedExtension.student.first_name}{" "}
                        {selectedExtension.student.last_name}
                        {selectedExtension.student.email
                          ? ` · ${selectedExtension.student.email}`
                          : ""}
                      </p>
                    )}
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-semibold"
                    style={{
                      backgroundColor: "var(--sd-surface-subtle)",
                      border: "1px solid var(--sd-border)",
                      color: getStatusDotColor(selectedExtension.status),
                    }}
                  >
                    <span
                      className="h-[6px] w-[6px] rounded-full"
                      style={{
                        backgroundColor: getStatusDotColor(
                          selectedExtension.status
                        ),
                      }}
                    />
                    {formatStatusLabel(selectedExtension.status)}
                  </span>
                </div>

                <div className="flex flex-col gap-3 text-[14px]">
                  <div className="flex items-center gap-2.5">
                    <Calendar
                      size={16}
                      style={{ color: "var(--sd-text-muted)" }}
                    />
                    <span style={{ color: "var(--sd-text-secondary)" }}>
                      Requested on{" "}
                      <strong style={{ color: "var(--sd-text)" }}>
                        {formatDateValue(selectedExtension.created_at)}
                      </strong>
                    </span>
                  </div>
                  {selectedExtension.updated_at &&
                    selectedExtension.updated_at !==
                      selectedExtension.created_at && (
                      <div className="flex items-center gap-2.5">
                        <Clock
                          size={16}
                          style={{ color: "var(--sd-text-muted)" }}
                        />
                        <span style={{ color: "var(--sd-text-secondary)" }}>
                          Updated on{" "}
                          <strong style={{ color: "var(--sd-text)" }}>
                            {formatDateValue(selectedExtension.updated_at)}
                          </strong>
                        </span>
                      </div>
                    )}
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] px-4 py-3.5"
                  style={{
                    backgroundColor: "var(--sd-surface-subtle)",
                    border: "1px solid var(--sd-border)",
                  }}
                >
                  <span
                    className="text-[15px] font-medium"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Need additional time for another batch?
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsExtensionModalOpen(true)}
                    className="sd-btn-primary"
                  >
                    Request Extension
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <span
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: "var(--sd-blue-tint)",
                    color: "var(--sd-blue-icon)",
                  }}
                >
                  <Clock size={26} strokeWidth={1.5} />
                </span>
                <h2
                  className="mt-4 text-[18px] font-bold"
                  style={{ color: "var(--sd-text)" }}
                >
                  No Extension Requests Yet
                </h2>
                <p
                  className="mt-1.5 max-w-sm text-[13.5px]"
                  style={{ color: "var(--sd-text-muted)" }}
                >
                  Need additional time to complete your program? Submit an
                  extension request.
                </p>
                <button
                  type="button"
                  onClick={() => setIsExtensionModalOpen(true)}
                  className="sd-btn-primary mt-5 h-[38px] px-5"
                >
                  <Plus size={15} />
                  <span>Request extension</span>
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      <CreateTicketModal
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        studentId={studentId}
      />

      <AddSuggestionModal
        isOpen={isSuggestionModalOpen}
        onClose={() => setIsSuggestionModalOpen(false)}
        studentId={studentId}
      />

      <RequestExtensionModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        studentId={studentId}
      />
    </StudentPortalShell>
  );
};

export default QueriesPage;
