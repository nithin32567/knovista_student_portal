import { useState, useEffect, useMemo } from "react";
import {
  Ticket,
  Calendar,
  FileText,
  Paperclip,
  Lightbulb,
  Plus,
  Search,
  Clock,
} from "lucide-react";
import {
  useGetTicketListQuery,
  useGetSuggestionsQuery,
  useGetProgramExtensionsQuery,
} from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import CreateTicketModal from "../../components/CreateTicketModal";
import AddSuggestionModal from "../../components/AddSuggestionModal";
import RequestExtensionModal from "../../components/RequestExtensionModal";

const QueriesPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Fallback to 7 for testing

  const {
    data: ticketsData,
    isLoading: isLoadingTickets,
    isFetching: isFetchingTickets,
  } = useGetTicketListQuery({ student_id: studentId });

  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "tickets" | "suggestions" | "extensions"
  >("tickets");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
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

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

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

  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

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

  const getTicketStatusStyles = (status: string | null | undefined) => {
    const normalized = normalizeStatus(status);
    switch (normalized) {
      case "open":
        return "bg-blue-100 text-blue-700";
      case "in progress":
        return "bg-yellow-100 text-yellow-700";
      case "resolved":
        return "bg-green-100 text-green-700";
      case "closed":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-primary-100 text-primary-700";
    }
  };

  const getSuggestionStatusStyles = (status: string | null | undefined) => {
    const normalized = normalizeStatus(status);
    switch (normalized) {
      case "active":
      case "open":
        return "bg-blue-100 text-blue-700";
      case "under review":
      case "in review":
      case "review":
      case "reviewed":
        return "bg-yellow-100 text-yellow-700";
      case "implemented":
      case "resolved":
      case "completed":
        return "bg-green-100 text-green-700";
      case "archived":
      case "inactive":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-primary-100 text-primary-700";
    }
  };

  const getExtensionStatusStyles = (status: string | null | undefined) => {
    const normalized = normalizeStatus(status);
    switch (normalized) {
      case "new":
      case "pending":
      case "in review":
        return "bg-blue-100 text-blue-700";
      case "approved":
      case "accepted":
      case "granted":
        return "bg-green-100 text-green-700";
      case "rejected":
      case "declined":
      case "denied":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-200 text-gray-700";
    }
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

  const suggestions = suggestionsData?.data ?? [];
  const extensions = extensionsData?.data ?? [];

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

  const suggestionsCount = suggestions.length;
  const extensionsCount = extensions.length;
  const resultsCount =
    activeTab === "tickets"
      ? filteredTickets.length
      : activeTab === "suggestions"
      ? suggestionsCount
      : filteredExtensions.length;
  const hasSearchTerm = debouncedSearchTerm.length > 0;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div
        className={`
        bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 py-6
        transform transition-all duration-700 ease-out
        ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div
            className={getAnimationClasses(
              "",
              `transform transition-all duration-500 ease-out ${
                isLoaded ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              }`
            )}
            style={{ transitionDelay: "150ms" }}
          >
            <h1 className="text-2xl font-bold mb-1 bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
              Support Center
            </h1>
            <p className="text-primary-100">
              Track your tickets and share suggestions all in one place.
            </p>
          </div>
          <div
            className={getAnimationClasses(
              "flex flex-col sm:flex-row gap-3",
              `transform transition-all duration-500 ease-out ${
                isLoaded ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
              }`
            )}
            style={{ transitionDelay: "300ms" }}
          >
            <button
              type="button"
              onClick={() => setIsTicketModalOpen(true)}
              className={getAnimationClasses(
                "group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200",
                "hover:from-orange-600 hover:to-orange-700 hover:shadow-lg hover:scale-[1.02] active:scale-95"
              )}
            >
              <Plus
                size={16}
                className={getAnimationClasses(
                  "",
                  "transition-transform duration-200 group-hover:rotate-90"
                )}
              />
              Create Ticket
            </button>
            <button
              type="button"
              onClick={() => setIsSuggestionModalOpen(true)}
              className={getAnimationClasses(
                "group inline-flex items-center justify-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 border border-primary-500",
                "hover:bg-primary-800 hover:shadow-lg hover:scale-[1.02] active:scale-95"
              )}
            >
              <Plus
                size={16}
                className={getAnimationClasses(
                  "",
                  "transition-transform duration-200 group-hover:rotate-90"
                )}
              />
              Add Suggestion
            </button>
            <button
              type="button"
              onClick={() => setIsExtensionModalOpen(true)}
              className={getAnimationClasses(
                "group inline-flex items-center justify-center gap-2 bg-white text-primary-700 px-4 py-2 rounded-lg font-medium transition-all duration-200 border border-primary-200",
                "hover:bg-primary-50 hover:shadow-lg hover:scale-[1.02] active:scale-95"
              )}
            >
              <Clock
                size={16}
                className={getAnimationClasses(
                  "",
                  "transition-transform duration-200 group-hover:-rotate-6"
                )}
              />
              Request Extension
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Highlight cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Support Tickets</p>
              <p className="text-3xl font-semibold text-gray-900 mt-1">
                {isLoadingTickets && !ticketsData ? "..." : ticketsStats.total}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                  Open:{" "}
                  {isLoadingTickets && !ticketsData ? "..." : ticketsStats.open}
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
                  Resolved:{" "}
                  {isLoadingTickets && !ticketsData
                    ? "..."
                    : ticketsStats.resolved}
                </span>
              </div>
            </div>
            <div className="bg-primary-100 text-primary-700 p-3 rounded-xl">
              <Ticket size={28} />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Suggestions Shared</p>
              <p className="text-3xl font-semibold text-gray-900 mt-1">
                {isLoadingSuggestions && !suggestionsData
                  ? "..."
                  : suggestionsCount}
              </p>
              <p className="mt-3 text-xs text-gray-500">
                {latestSuggestionDateLabel
                  ? `Latest on ${latestSuggestionDateLabel}`
                  : "Share your ideas to help us improve."}
              </p>
            </div>
            <div className="bg-orange-100 text-orange-600 p-3 rounded-xl">
              <Lightbulb size={28} />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Extension Requests</p>
              <p className="text-3xl font-semibold text-gray-900 mt-1">
                {isLoadingExtensions && !extensionsData
                  ? "..."
                  : extensionStats.total}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                  Pending:{" "}
                  {isLoadingExtensions && !extensionsData
                    ? "..."
                    : extensionStats.pending}
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
                  Approved:{" "}
                  {isLoadingExtensions && !extensionsData
                    ? "..."
                    : extensionStats.approved}
                </span>
              </div>
            </div>
            <div className="bg-primary-100 text-primary-700 p-3 rounded-xl">
              <Clock size={28} />
            </div>
          </div>
        </div>

        {/* Tabbed content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between px-6 py-4">
            <div className="flex w-full md:w-auto bg-gray-100 rounded-xl p-1">
              {[
                {
                  id: "tickets" as const,
                  label: "Tickets",
                  count:
                    isLoadingTickets && !ticketsData
                      ? "..."
                      : ticketsStats.total.toString(),
                },
                {
                  id: "suggestions" as const,
                  label: "Suggestions",
                  count:
                    isLoadingSuggestions && !suggestionsData
                      ? "..."
                      : suggestionsCount.toString(),
                },
                {
                  id: "extensions" as const,
                  label: "Extensions",
                  count:
                    isLoadingExtensions && !extensionsData
                      ? "..."
                      : extensionsCount.toString(),
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={getAnimationClasses(
                    `flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === tab.id
                        ? "bg-white text-primary-700 shadow-sm"
                        : "text-gray-600 hover:text-primary-700"
                    }`,
                    "hover:shadow-md"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id
                        ? "bg-primary-100 text-primary-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  activeTab === "tickets"
                    ? "Search tickets..."
                    : activeTab === "suggestions"
                    ? "Search suggestions..."
                    : "Search extension requests..."
                }
                className="w-full pl-10 pr-16 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm text-gray-700 outline-none transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {hasSearchTerm && (
            <div className="px-6 text-xs text-gray-500">
              Showing {resultsCount} result{resultsCount === 1 ? "" : "s"} for "
              {debouncedSearchTerm}"
            </div>
          )}

          <div className="bg-gray-50 border-t border-gray-100 px-6 py-6">
            {isInitialLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
                <p className="mt-4 text-gray-600">
                  {activeTab === "tickets"
                    ? "Loading tickets..."
                    : activeTab === "suggestions"
                    ? "Loading suggestions..."
                    : "Loading extension requests..."}
                </p>
              </div>
            ) : activeTab === "tickets" ? (
              filteredTickets.length > 0 ? (
                <div className="space-y-4">
                  {filteredTickets.map((ticket, index) => (
                    <div
                      key={ticket.id}
                      className={`
                        bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden
                        ${getAnimationClasses(
                          "transition-all duration-300",
                          `hover:shadow-md ${
                            isLoaded
                              ? "translate-y-0 opacity-100"
                              : "translate-y-6 opacity-0"
                          }`
                        )}
                      `}
                      style={{
                        transitionDelay: prefersReducedMotion
                          ? "0ms"
                          : `${200 + index * 100}ms`,
                      }}
                    >
                      <div className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          {/* Left Section */}
                          <div className="flex-1">
                            <div className="flex items-start gap-3">
                              <div className="bg-primary-100 p-2 rounded-lg">
                                <Ticket className="text-primary-700" size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                  {ticket.title}
                                </h3>
                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                  {ticket.description}
                                </p>
                                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                  <div className="flex items-center gap-1">
                                    <Calendar size={14} />
                                    <span>
                                      {ticket.created_at
                                        ? new Date(
                                            ticket.created_at
                                          ).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                          })
                                        : "Date unavailable"}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <FileText size={14} />
                                    <span>Details</span>
                                  </div>
                                  {ticket.attachments.length > 0 && (
                                    <div className="flex items-center gap-1">
                                      <Paperclip size={14} />
                                      <span>
                                        {ticket.attachments.length} attachment
                                        {ticket.attachments.length === 1
                                          ? ""
                                          : "s"}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Right Section - Status */}
                          <div className="flex flex-col items-end gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${getTicketStatusStyles(
                                ticket.status
                              )}`}
                            >
                              {formatStatusLabel(ticket.status)}
                            </span>
                          </div>
                        </div>

                        {/* Attachments Preview */}
                        {ticket.attachments.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <p className="text-xs text-gray-500 mb-2">
                              Attachments:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {ticket.attachments.map((attachment, idx) => (
                                <a
                                  key={idx}
                                  href={attachment}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-xs text-gray-700 transition-colors"
                                >
                                  <Paperclip size={12} />
                                  Attachment {idx + 1}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Reply Section */}
                        {ticket.replied_comment && (
                          <div className="pt-4 border-t border-gray-100 bg-green-50 -mx-6 -mb-6 p-6 mt-6">
                            <div className="flex items-start gap-2 mb-2">
                              <div className="bg-green-600 text-white px-2 py-0.5 rounded text-xs font-medium">
                                Reply
                              </div>
                              {ticket.replied_on && (
                                <span className="text-xs text-gray-500">
                                  {new Date(
                                    ticket.replied_on
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-700">
                              {ticket.replied_comment}
                            </p>
                            {ticket.reply_attachments.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {ticket.reply_attachments.map(
                                  (attachment, idx) => (
                                    <a
                                      key={idx}
                                      href={attachment}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-gray-50 rounded-md text-xs text-gray-700 transition-colors border border-gray-200"
                                    >
                                      <Paperclip size={12} />
                                      Reply {idx + 1}
                                    </a>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
                  <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Ticket className="text-gray-400" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Tickets Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    You haven&apos;t created any support tickets. Start by
                    sharing what you need help with.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsTicketModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
                  >
                    <Plus size={14} />
                    Create your first ticket
                  </button>
                </div>
              )
            ) : activeTab === "suggestions" ? (
              suggestionsCount > 0 ? (
                <div className="space-y-4">
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.id}
                      className={`
                        bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden
                        ${getAnimationClasses(
                          "transition-all duration-300",
                          `hover:shadow-md ${
                            isLoaded
                              ? "translate-y-0 opacity-100"
                              : "translate-y-6 opacity-0"
                          }`
                        )}
                      `}
                      style={{
                        transitionDelay: prefersReducedMotion
                          ? "0ms"
                          : `${200 + index * 100}ms`,
                      }}
                    >
                      <div className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-start gap-3">
                              <div className="bg-orange-100 p-2 rounded-lg">
                                <Lightbulb className="text-orange-600" size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                  Suggestion #{suggestion.id}
                                </h3>
                                {suggestion.student && (
                                  <p className="text-xs text-gray-500">
                                    {suggestion.student.first_name}{" "}
                                    {suggestion.student.last_name}
                                    {suggestion.student.email
                                      ? ` • ${suggestion.student.email}`
                                      : ""}
                                  </p>
                                )}
                                <p className="mt-3 text-sm text-gray-700 whitespace-pre-line">
                                  {suggestion.suggesstion}
                                </p>
                                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                  <div className="flex items-center gap-1">
                                    <Calendar size={14} />
                                    <span>
                                      {suggestion.created_at
                                        ? new Date(
                                            suggestion.created_at
                                          ).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                          })
                                        : "Date unavailable"}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <FileText size={14} />
                                    <span>Status</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${getSuggestionStatusStyles(
                                suggestion.status
                              )}`}
                            >
                              {formatStatusLabel(suggestion.status)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
                  <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lightbulb className="text-orange-500" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Suggestions Yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Share your ideas and suggestions to help us build a better
                    experience for you.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSuggestionModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
                  >
                    <Plus size={14} />
                    Add your first suggestion
                  </button>
                </div>
              )
            ) : filteredExtensions.length > 0 ? (
              <div className="space-y-4">
                {filteredExtensions.map((extension, index) => (
                  <div
                    key={extension.id}
                    className={`
                      bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden
                      ${getAnimationClasses(
                        "transition-all duration-300",
                        `hover:shadow-md ${
                          isLoaded
                            ? "translate-y-0 opacity-100"
                            : "translate-y-6 opacity-0"
                        }`
                      )}
                    `}
                    style={{
                      transitionDelay: prefersReducedMotion
                        ? "0ms"
                        : `${200 + index * 100}ms`,
                    }}
                  >
                    <div className="p-6">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-3">
                            <div className="bg-primary-100 p-2 rounded-lg">
                              <Clock className="text-primary-700" size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                {extension.batch?.name ||
                                  `Batch #${extension.batch?.id ?? extension.id}`}
                              </h3>
                              {extension.student && (
                                <p className="text-xs text-gray-500">
                                  Requested by {extension.student.first_name}{" "}
                                  {extension.student.last_name}
                                  {extension.student.email
                                    ? ` • ${extension.student.email}`
                                    : ""}
                                </p>
                              )}
                              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                  <Calendar size={14} />
                                  <span>
                                    Requested on{" "}
                                    {formatDateValue(extension.created_at)}
                                  </span>
                                </div>
                                {extension.updated_at &&
                                extension.updated_at !== extension.created_at ? (
                                  <div className="flex items-center gap-1">
                                    <Clock size={14} />
                                    <span>
                                      Updated on{" "}
                                      {formatDateValue(extension.updated_at)}
                                    </span>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getExtensionStatusStyles(
                              extension.status
                            )}`}
                          >
                            {formatStatusLabel(extension.status)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
                <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="text-primary-600" size={32} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Extension Requests Yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Need additional time to complete your program? Submit an
                  extension request.
                </p>
                <button
                  type="button"
                  onClick={() => setIsExtensionModalOpen(true)}
                  className="inline-flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
                >
                  <Plus size={14} />
                  Request extension
                </button>
              </div>
            )}

            {(isFetchingTickets && activeTab === "tickets") ||
            (isFetchingSuggestions && activeTab === "suggestions") ||
            (isFetchingExtensions && activeTab === "extensions") ? (
              <div className="mt-8 text-center text-xs text-gray-400">
                Refreshing {activeTab}...
              </div>
            ) : null}
          </div>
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
    </div>
  );
};

export default QueriesPage;
