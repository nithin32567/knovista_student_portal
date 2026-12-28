import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  FileIcon,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  Upload,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  useCreateLeaveRequestMutation,
  useGetLeaveReasonsQuery,
  useGetStudentLeavesQuery,
  useGetStudentMentorsQuery,
} from "../../store/api/apiSlice";
import { RootState } from "../../store/store";
import StudentPortalShell from "../../components/student-dashboard/StudentPortalShell";
import CreateTicketModal from "../../components/CreateTicketModal";
import AddSuggestionModal from "../../components/AddSuggestionModal";
import RequestExtensionModal from "../../components/RequestExtensionModal";

type RequestTab = "leave" | "extension" | "support" | "idea";

const getInitials = (name?: string | null) => {
  if (!name?.trim()) return "KN";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatDateShort = (value?: string | null) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const LeaveRequestsPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 6; // Preserve existing fallback

  // Existing filter states
  const [filters, setFilters] = useState({
    reason_id: "",
    date_from: "",
    date_to: "",
    status: "",
  });

  // Inline "New request" form states (mirrors CreateLeaveRequestModal logic)
  const [requestTab, setRequestTab] = useState<RequestTab>("leave");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reasonId, setReasonId] = useState("");
  const [description, setDescription] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [noOfDays, setNoOfDays] = useState(1);
  const [proofError, setProofError] = useState("");
  const [internType, setInternType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modals for non-leave request types
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);

  // Existing API queries
  const { data: leavesData, isLoading: isLoadingLeaves } =
    useGetStudentLeavesQuery({
      student_id: studentId,
      ...(filters.reason_id && { reason_id: parseInt(filters.reason_id) }),
      ...(filters.date_from && { date_from: filters.date_from }),
      ...(filters.date_to && { date_to: filters.date_to }),
      ...(filters.status && { status: filters.status }),
    });
  const { data: reasonsData } = useGetLeaveReasonsQuery();
  const { data: mentorsData, isLoading: isLoadingMentors } =
    useGetStudentMentorsQuery({ student_id: studentId }, { skip: !studentId });
  const [createLeaveRequest, { isLoading: isSubmitting, error: submitError }] =
    useCreateLeaveRequestMutation();

  useEffect(() => {
    const stored =
      localStorage.getItem("knovista-intern-type") ||
      sessionStorage.getItem("knovista-intern-type");
    setInternType(stored);
  }, []);

  const isDemoIntern = internType === "demo";

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setNoOfDays(diffDays);
    } else {
      setNoOfDays(1);
    }
  }, [startDate, endDate]);

  const todayStr = new Date().toISOString().split("T")[0];
  const isPastDate = (date: string) => Boolean(date) && date < todayStr;

  const handleStartDateChange = (value: string) => {
    if (isPastDate(value)) {
      setStartDate("");
      return;
    }
    setStartDate(value);
    if (endDate && endDate < value) {
      setEndDate("");
    }
  };

  const handleEndDateChange = (value: string) => {
    if (isPastDate(value)) {
      setEndDate("");
      return;
    }
    if (startDate && value < startDate) {
      setEndDate("");
      return;
    }
    setEndDate(value);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      setProofError("");
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should not exceed 5MB", { duration: 3000 });
        return;
      }
      setProof(file);
    }
  };

  const removeFile = () => {
    setProof(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitLeave = async (e: FormEvent) => {
    e.preventDefault();

    if (isDemoIntern) {
      toast.error("Leave requests are not available for demo accounts.", {
        duration: 3000,
      });
      return;
    }

    if (!startDate || !endDate || !reasonId || !description.trim() || !proof) {
      if (!proof) setProofError("Proof is required.");
      toast.error("Please fill in all required fields", { duration: 3000 });
      return;
    }

    try {
      const formData = new FormData();
      formData.append("student_id", studentId.toString());
      formData.append("start_date", startDate);
      formData.append("end_date", endDate);
      formData.append("no_of_days", noOfDays.toString());
      formData.append("reason_id", reasonId);
      formData.append("description", description);
      formData.append("proof", proof);

      const response = await createLeaveRequest(formData).unwrap();
      if (response.success) {
        setStartDate("");
        setEndDate("");
        setReasonId("");
        setDescription("");
        setProof(null);
        setNoOfDays(1);
        setProofError("");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        toast.success("Leave request created successfully!", {
          duration: 3000,
          icon: "✅",
        });
      }
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to create leave request. Please try again.";
      toast.error(msg, { duration: 4000 });
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      reason_id: "",
      date_from: "",
      date_to: "",
      status: "",
    });
  };

  const hasActiveFilters = Boolean(
    filters.reason_id || filters.date_from || filters.date_to || filters.status
  );

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "var(--sd-purple-text)";
      case "approved":
        return "var(--sd-green)";
      case "rejected":
        return "var(--sd-danger)";
      default:
        return "var(--sd-text-muted)";
    }
  };

  const leaves = useMemo(() => leavesData?.data ?? [], [leavesData?.data]);
  const totalLeaveDays = useMemo(
    () => leaves.reduce((sum, item) => sum + (Number(item.no_of_days) || 0), 0),
    [leaves]
  );

  const contacts = useMemo(() => {
    const sections = mentorsData?.data ?? [];
    const target = sections[0];
    if (!target?.mentors) return [];

    const out: Array<{
      id: string;
      name: string;
      role: string;
      subtitle: string;
      email: string;
      mobile: string;
      initials: string;
      avatarBg: string;
      avatarColor: string;
    }> = [];

    const addRole = (
      list: typeof target.mentors.personal_mentor,
      role: string,
      subtitle: string,
      avatarBg: string,
      avatarColor: string,
      prefix: string
    ) => {
      list?.forEach((m) => {
        const name = `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim();
        if (!name) return;
        out.push({
          id: `${prefix}-${m.id}`,
          name,
          role,
          subtitle,
          email: m.email || "",
          mobile: m.mobile_no || "",
          initials: getInitials(name),
          avatarBg,
          avatarColor,
        });
      });
    };

    addRole(
      target.mentors.personal_mentor,
      "Personal mentor",
      "Doubts, project feedback and live classes",
      "var(--sd-accent-avatar)",
      "var(--sd-accent-ink)",
      "pm"
    );
    addRole(
      target.mentors.placement_officer,
      "Placement officer",
      "Resume, mock interviews and openings",
      "var(--sd-green-soft)",
      "var(--sd-green-ink)",
      "po"
    );
    addRole(
      target.mentors.quality_analyst,
      "Quality analyst",
      "Schedule, certificates and support",
      "var(--sd-blue-soft)",
      "var(--sd-blue-ink)",
      "qa"
    );

    return out;
  }, [mentorsData?.data]);

  const inputStyle = {
    backgroundColor: "var(--sd-surface)",
    border: "1px solid var(--sd-border-strong)",
    color: "var(--sd-text)",
  };

  return (
    <StudentPortalShell activeNav="leave">
      <div className="flex flex-col gap-5">
        {/* Heading Row (Figma 88:115) */}
        <div>
          <h1
            className="text-[27px] leading-[32.4px] font-bold"
            style={{ color: "var(--sd-text)" }}
          >
            Leave and support
          </h1>
          <p
            className="mt-1 max-w-[568px] text-[15px] leading-[23.25px]"
            style={{ color: "var(--sd-text-secondary)" }}
          >
            Leave, deadline extensions, support tickets and ideas in one place,
            plus the people to contact.
          </p>
        </div>

        {/* Two-column layout (Figma 88:123 — 764px main + 360px form sidebar) */}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Left column */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Your requests card (Figma 88:124) */}
            <section className="sd-card p-5" aria-labelledby="sd-requests-heading">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2
                    id="sd-requests-heading"
                    className="text-[17px] leading-[22.1px] font-bold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Your requests
                  </h2>
                  {!isLoadingLeaves && (
                    <span
                      className="rounded-[6px] px-[9px] py-[2px] text-[12px] leading-[18.6px] font-semibold"
                      style={{
                        backgroundColor: "var(--sd-track)",
                        color: "var(--sd-text-secondary)",
                      }}
                    >
                      {totalLeaveDays} {totalLeaveDays === 1 ? "day" : "days"}{" "}
                      requested
                    </span>
                  )}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="sd-link-accent text-[12.5px]"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              {/* Compact Filters Row (preserving all 4 existing filters) */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  aria-label="Filter by reason"
                  value={filters.reason_id}
                  onChange={(e) =>
                    handleFilterChange("reason_id", e.target.value)
                  }
                  className="h-[38px] w-full rounded-[10px] px-3 text-[13px] outline-none"
                  style={inputStyle}
                >
                  <option value="">All reasons</option>
                  {reasonsData?.data.map((reason) => (
                    <option key={reason.id} value={reason.id}>
                      {reason.name}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  aria-label="Filter from date"
                  value={filters.date_from}
                  onChange={(e) =>
                    handleFilterChange("date_from", e.target.value)
                  }
                  className="h-[38px] w-full rounded-[10px] px-3 text-[13px] outline-none"
                  style={inputStyle}
                />

                <input
                  type="date"
                  aria-label="Filter to date"
                  value={filters.date_to}
                  onChange={(e) =>
                    handleFilterChange("date_to", e.target.value)
                  }
                  className="h-[38px] w-full rounded-[10px] px-3 text-[13px] outline-none"
                  style={inputStyle}
                />

                <select
                  aria-label="Filter by status"
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="h-[38px] w-full rounded-[10px] px-3 text-[13px] outline-none"
                  style={inputStyle}
                >
                  <option value="">All status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {/* Leave requests table (Figma 88:132) */}
              <div className="mt-4">
                {isLoadingLeaves ? (
                  <div className="space-y-3 py-4">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-12 animate-pulse rounded-lg"
                        style={{ backgroundColor: "var(--sd-track)" }}
                      />
                    ))}
                  </div>
                ) : leaves.length === 0 ? (
                  <div
                    className="flex flex-col items-center justify-center rounded-[14px] px-6 py-10 text-center"
                    style={{ backgroundColor: "var(--sd-surface-subtle)" }}
                  >
                    <Calendar
                      size={28}
                      strokeWidth={1.5}
                      style={{ color: "var(--sd-text-muted)" }}
                    />
                    <p
                      className="mt-3 text-[15px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      No Leave Requests Yet
                    </p>
                    <p
                      className="mt-1 max-w-sm text-[13.5px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      {hasActiveFilters
                        ? "No leave requests match the selected filters."
                        : "Use the New request form to submit your first leave request."}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] border-collapse">
                      <thead>
                        <tr className="sd-divider-b text-left">
                          <th
                            className="pb-2.5 pr-3.5 text-[12.5px] leading-none font-semibold"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            Request
                          </th>
                          <th
                            className="pb-2.5 pr-3.5 text-[12.5px] leading-none font-semibold"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            Dates
                          </th>
                          <th
                            className="pb-2.5 pr-3.5 text-[12.5px] leading-none font-semibold"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            Days
                          </th>
                          <th
                            className="pb-2.5 pr-3.5 text-[12.5px] leading-none font-semibold"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            Status
                          </th>
                          <th
                            className="pb-2.5 text-[12.5px] leading-none font-semibold"
                            style={{ color: "var(--sd-text-muted)" }}
                          >
                            Proof
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaves.map((leave, idx) => {
                          const isLast = idx === leaves.length - 1;
                          const statusColor = getStatusColor(leave.status);
                          return (
                            <tr
                              key={leave.id}
                              className={!isLast ? "sd-divider-b" : ""}
                            >
                              <td className="py-3 pr-3.5 align-top">
                                <div
                                  className="text-[14.5px] leading-[20px] font-medium"
                                  style={{ color: "var(--sd-text)" }}
                                >
                                  {leave.reason}
                                </div>
                                {leave.description && (
                                  <div
                                    className="mt-0.5 line-clamp-2 text-[13px] leading-[18.5px]"
                                    style={{ color: "var(--sd-text-muted)" }}
                                  >
                                    {leave.description}
                                  </div>
                                )}
                              </td>
                              <td
                                className="whitespace-nowrap py-3 pr-3.5 align-top text-[13.5px]"
                                style={{ color: "var(--sd-text-secondary)" }}
                              >
                                {formatDateShort(leave.start_date)} –{" "}
                                {formatDateShort(leave.end_date)}
                              </td>
                              <td
                                className="whitespace-nowrap py-3 pr-3.5 align-top text-[14px]"
                                style={{ color: "var(--sd-text)" }}
                              >
                                {leave.no_of_days}
                              </td>
                              <td className="whitespace-nowrap py-3 pr-3.5 align-top">
                                <span
                                  className="inline-flex items-center gap-1.5 text-[13.5px] leading-none font-medium"
                                  style={{ color: statusColor }}
                                >
                                  <span
                                    className="h-[7px] w-[7px] rounded-full"
                                    style={{ backgroundColor: statusColor }}
                                  />
                                  {leave.status.charAt(0).toUpperCase() +
                                    leave.status.slice(1)}
                                </span>
                              </td>
                              <td className="whitespace-nowrap py-3 align-top text-[13.5px]">
                                {leave.proof ? (
                                  <a
                                    href={leave.proof}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="sd-link-accent inline-flex items-center gap-1"
                                  >
                                    <Paperclip size={13} />
                                    View
                                  </a>
                                ) : (
                                  <span style={{ color: "var(--sd-text-muted)" }}>
                                    No proof
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>

            {/* Who to contact card (Figma 88:192) */}
            <section className="sd-card p-5" aria-labelledby="sd-contacts-heading">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <h2
                  id="sd-contacts-heading"
                  className="text-[17px] leading-[22.1px] font-bold"
                  style={{ color: "var(--sd-text)" }}
                >
                  Who to contact
                </h2>
                <Link to="/queries" className="sd-link-accent">
                  Lesson doubts go to Queries
                </Link>
              </div>

              <div className="mt-1.5">
                {isLoadingMentors ? (
                  <div className="space-y-3 py-4">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-14 animate-pulse rounded-xl"
                        style={{ backgroundColor: "var(--sd-track)" }}
                      />
                    ))}
                  </div>
                ) : contacts.length === 0 ? (
                  <p
                    className="py-6 text-center text-[13.5px]"
                    style={{ color: "var(--sd-text-muted)" }}
                  >
                    Contact details will appear here once your mentor team is
                    assigned.
                  </p>
                ) : (
                  contacts.map((person, idx) => {
                    const isLast = idx === contacts.length - 1;
                    const digits = person.mobile.replace(/\D/g, "");
                    return (
                      <div
                        key={person.id}
                        className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center ${
                          !isLast ? "sd-divider-b" : ""
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <div
                            className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-full text-[14px] font-semibold"
                            style={{
                              backgroundColor: person.avatarBg,
                              color: person.avatarColor,
                            }}
                          >
                            {person.initials}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className="text-[15px] leading-[23.25px] font-bold"
                                style={{ color: "var(--sd-text)" }}
                              >
                                {person.name}
                              </span>
                              <span
                                className="rounded-[6px] px-[9px] py-[2px] text-[12px] leading-[18.6px] font-semibold"
                                style={{
                                  backgroundColor: "var(--sd-track)",
                                  color: "var(--sd-text-secondary)",
                                }}
                              >
                                {person.role}
                              </span>
                            </div>
                            <p
                              className="mt-0.5 text-[13.5px] leading-[20px]"
                              style={{ color: "var(--sd-text-secondary)" }}
                            >
                              {person.subtitle}
                            </p>
                            <div
                              className="mt-1 flex flex-wrap gap-x-3.5 gap-y-0.5 text-[12.5px]"
                              style={{ color: "var(--sd-text-muted)" }}
                            >
                              {person.email && <span>{person.email}</span>}
                              {person.mobile && <span>{person.mobile}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 sm:flex-shrink-0">
                          {digits && !isDemoIntern && (
                            <a
                              href={`https://wa.me/${digits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <MessageSquare size={14} strokeWidth={1.7} />
                              WhatsApp
                            </a>
                          )}
                          {person.mobile && !isDemoIntern && (
                            <a
                              href={`tel:${person.mobile}`}
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <Phone size={14} strokeWidth={1.7} />
                              Call
                            </a>
                          )}
                          {person.email && (
                            <a
                              href={`mailto:${person.email}`}
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <Mail size={14} strokeWidth={1.7} />
                              Email
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* Right column: New request card (Figma 88:302) */}
          <aside className="sd-card flex flex-col gap-3.5 p-5" aria-label="New request">
            <h2
              className="text-[17px] leading-[22.1px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              New request
            </h2>

            {/* Segmented request type toggle (Figma 88:305) */}
            <div
              className="grid grid-cols-4 rounded-full p-[3px]"
              style={{ backgroundColor: "var(--sd-track)" }}
              role="tablist"
              aria-label="Request type"
            >
              {(
                [
                  { id: "leave", label: "Leave" },
                  { id: "extension", label: "Extension" },
                  { id: "support", label: "Support" },
                  { id: "idea", label: "Idea" },
                ] as const
              ).map((tab) => {
                const isActive = requestTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setRequestTab(tab.id)}
                    className="h-[32px] rounded-full px-1 text-[12.5px] leading-none transition"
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
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {requestTab === "leave" ? (
              <form onSubmit={handleSubmitLeave} className="flex flex-col gap-3">
                {Boolean(submitError) && (
                  <div
                    className="flex items-start gap-2 rounded-[10px] p-3 text-[12.5px]"
                    style={{
                      backgroundColor: "var(--sd-accent-soft)",
                      color: "var(--sd-danger)",
                    }}
                    role="alert"
                  >
                    <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                    <span>
                      {(submitError as { data?: { message?: string } })?.data
                        ?.message || "Failed to create leave request"}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1.5">
                    <span
                      className="text-[13.5px] font-semibold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      From <span style={{ color: "var(--sd-danger)" }}>*</span>
                    </span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      min={todayStr}
                      required
                      disabled={isSubmitting}
                      className="h-[42px] w-full rounded-[10px] px-2.5 text-[13px] outline-none"
                      style={inputStyle}
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span
                      className="text-[13.5px] font-semibold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      To <span style={{ color: "var(--sd-danger)" }}>*</span>
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      min={startDate || todayStr}
                      required
                      disabled={isSubmitting}
                      className="h-[42px] w-full rounded-[10px] px-2.5 text-[13px] outline-none"
                      style={inputStyle}
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span
                    className="text-[13.5px] font-semibold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Reason <span style={{ color: "var(--sd-danger)" }}>*</span>
                  </span>
                  <select
                    value={reasonId}
                    onChange={(e) => setReasonId(e.target.value)}
                    required
                    disabled={isSubmitting}
                    className="h-[42px] w-full rounded-[10px] px-3 text-[14px] outline-none"
                    style={inputStyle}
                  >
                    <option value="">Select a reason</option>
                    {reasonsData?.data.map((reason) => (
                      <option key={reason.id} value={reason.id}>
                        {reason.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span
                    className="text-[13.5px] font-semibold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Description{" "}
                    <span style={{ color: "var(--sd-danger)" }}>*</span>
                  </span>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    required
                    disabled={isSubmitting}
                    placeholder="Provide details about your leave request..."
                    className="w-full resize-none rounded-[10px] px-3 py-2 text-[14px] outline-none"
                    style={inputStyle}
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span
                    className="text-[13.5px] font-semibold"
                    style={{ color: "var(--sd-text)" }}
                  >
                    Proof <span style={{ color: "var(--sd-danger)" }}>*</span>
                  </span>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,.pdf"
                    disabled={isSubmitting || Boolean(proof)}
                    className="hidden"
                  />
                  {!proof ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isSubmitting}
                      className="flex w-full items-center justify-center gap-2 rounded-[10px] px-3 py-3 text-[13px] font-medium transition hover:opacity-85"
                      style={{
                        backgroundColor: "var(--sd-surface-subtle)",
                        border: "1px dashed var(--sd-border-strong)",
                        color: "var(--sd-text-secondary)",
                      }}
                    >
                      <Upload size={15} />
                      <span>Upload image or PDF (max 5MB)</span>
                    </button>
                  ) : (
                    <div
                      className="flex items-center justify-between gap-2 rounded-[10px] px-3 py-2.5"
                      style={{
                        backgroundColor: "var(--sd-surface-subtle)",
                        border: "1px solid var(--sd-border)",
                      }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <FileIcon
                          size={16}
                          style={{ color: "var(--sd-accent-text)" }}
                          className="flex-shrink-0"
                        />
                        <span
                          className="truncate text-[13px] font-medium"
                          style={{ color: "var(--sd-text)" }}
                        >
                          {proof.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        aria-label="Remove proof file"
                        style={{ color: "var(--sd-danger)" }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}
                  {proofError && (
                    <p
                      className="text-[12px]"
                      style={{ color: "var(--sd-danger)" }}
                    >
                      {proofError}
                    </p>
                  )}
                </div>

                {/* Summary callout box (Figma 88:332) */}
                <div
                  className="rounded-[14px] px-4 py-3 text-[13.5px] leading-[20.9px]"
                  style={{
                    backgroundColor: "var(--sd-surface-subtle)",
                    border: "1px solid var(--sd-border)",
                    color: "var(--sd-text)",
                  }}
                >
                  This request covers{" "}
                  <strong>
                    {noOfDays} {noOfDays === 1 ? "day" : "days"}
                  </strong>
                  . Attach supporting proof (image or PDF) before sending.
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isDemoIntern}
                  title={isDemoIntern ? "Not available for demo accounts" : ""}
                  className="sd-btn-primary h-[40px] w-full text-[14px] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Send leave request"}
                </button>
              </form>
            ) : (
              <div className="flex flex-col gap-3.5">
                <div
                  className="rounded-[14px] px-4 py-3.5 text-[13.5px] leading-[20.9px]"
                  style={{
                    backgroundColor: "var(--sd-surface-subtle)",
                    border: "1px solid var(--sd-border)",
                    color: "var(--sd-text-secondary)",
                  }}
                >
                  {requestTab === "extension"
                    ? "Request additional time for your internship batch after its expected end date. Track all extension requests on the Queries page."
                    : requestTab === "support"
                    ? "Raise a technical or portal support ticket with optional attachments and track replies on the Queries page."
                    : "Share an idea or suggestion to help improve the Knovista student portal."}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (requestTab === "extension") {
                      setIsExtensionModalOpen(true);
                    } else if (requestTab === "support") {
                      setIsTicketModalOpen(true);
                    } else {
                      setIsSuggestionModalOpen(true);
                    }
                  }}
                  className="sd-btn-primary h-[40px] w-full text-[14px]"
                >
                  {requestTab === "extension"
                    ? "Request extension"
                    : requestTab === "support"
                    ? "Create support ticket"
                    : "Add suggestion"}
                </button>

                <Link
                  to="/queries"
                  className="sd-btn-outline h-[36px] w-full text-[13px]"
                >
                  View in Queries
                </Link>
              </div>
            )}
          </aside>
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

export default LeaveRequestsPage;
