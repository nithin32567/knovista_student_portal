import { useEffect, useState } from "react";
import {
  Mail,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  Phone,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  useGetChatTokenMutation,
  useGetStudentMentorsQuery,
} from "../../store/api/apiSlice";
import { RootState } from "../../store/store";
import CreateTicketModal from "../../components/CreateTicketModal";
import AddSuggestionModal from "../../components/AddSuggestionModal";
import StudentPortalShell from "../../components/student-dashboard/StudentPortalShell";

const getInitials = (name?: string | null) => {
  if (!name?.trim() || name === "Not assigned") return "KN";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const TechnicalAssistancePage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Preserve existing fallback
  const [internType, setInternType] = useState<string | null>(null);

  const { data: mentorsData, isLoading: isLoadingMentors } =
    useGetStudentMentorsQuery({ student_id: studentId });
  const [getChatToken] = useGetChatTokenMutation();

  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [isOpeningChat, setIsOpeningChat] = useState(false);

  useEffect(() => {
    const storedInternType =
      localStorage.getItem("knovista-intern-type") ||
      sessionStorage.getItem("knovista-intern-type");
    setInternType(storedInternType);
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

  const sections = mentorsData?.data || [];

  return (
    <StudentPortalShell activeNav="technical-assistance">
      <div className="flex flex-col gap-5">
        {/* Heading Row */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1
              className="text-[27px] leading-[32.4px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              Technical assistance
            </h1>
            <p
              className="mt-1 text-[15px] leading-[23.25px]"
              style={{ color: "var(--sd-text-secondary)" }}
            >
              Get in touch with your mentor, quality analyst, and placement
              officer.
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
          </div>
        </div>

        {/* Loading state */}
        {isLoadingMentors ? (
          <div className="sd-card space-y-4 p-6">
            <div
              className="h-6 w-48 animate-pulse rounded"
              style={{ backgroundColor: "var(--sd-track)" }}
            />
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                <div
                  className="h-11 w-11 animate-pulse rounded-full"
                  style={{ backgroundColor: "var(--sd-track)" }}
                />
                <div className="flex-1 space-y-2">
                  <div
                    className="h-4 w-40 animate-pulse rounded"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-3 w-64 animate-pulse rounded"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : sections.length === 0 ? (
          <div className="sd-card px-6 py-12 text-center">
            <p
              className="text-[15px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              No mentor team assigned yet
            </p>
            <p
              className="mt-1 text-[13.5px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              You can still raise a support ticket or share a suggestion using
              the buttons above.
            </p>
          </div>
        ) : (
          sections.map((section) => {
            const supportTeam = [
              {
                id: `mentor-${section.section_id}`,
                name: section.mentors?.personal_mentor?.[0]
                  ? `${section.mentors.personal_mentor[0].first_name} ${section.mentors.personal_mentor[0].last_name}`
                  : "Not assigned",
                email: section.mentors?.personal_mentor?.[0]?.email || "",
                mobile: section.mentors?.personal_mentor?.[0]?.mobile_no || "",
                profilePic:
                  section.mentors?.personal_mentor?.[0]?.profile_pic || null,
                role: "Personal Mentor",
                description: "Doubts, project feedback and live classes",
                avatarBg: "var(--sd-accent-avatar)",
                avatarColor: "var(--sd-accent-ink)",
              },
              {
                id: `analyst-${section.section_id}`,
                name: section.mentors?.quality_analyst?.[0]
                  ? `${section.mentors.quality_analyst[0].first_name} ${section.mentors.quality_analyst[0].last_name}`
                  : "Not assigned",
                email: section.mentors?.quality_analyst?.[0]?.email || "",
                mobile: section.mentors?.quality_analyst?.[0]?.mobile_no || "",
                profilePic:
                  section.mentors?.quality_analyst?.[0]?.profile_pic || null,
                role: "Quality Analyst",
                description: "Schedule, certificates and support",
                avatarBg: "var(--sd-blue-soft)",
                avatarColor: "var(--sd-blue-ink)",
              },
              {
                id: `officer-${section.section_id}`,
                name: section.mentors?.placement_officer?.[0]
                  ? `${section.mentors.placement_officer[0].first_name} ${section.mentors.placement_officer[0].last_name}`
                  : "Not assigned",
                email: section.mentors?.placement_officer?.[0]?.email || "",
                mobile:
                  section.mentors?.placement_officer?.[0]?.mobile_no || "",
                profilePic:
                  section.mentors?.placement_officer?.[0]?.profile_pic || null,
                role: "Placement Officer",
                description: "Resume, mock interviews and openings",
                avatarBg: "var(--sd-green-soft)",
                avatarColor: "var(--sd-green-ink)",
              },
            ];

            return (
              <section
                key={section.section_id}
                className="sd-card p-5 lg:p-6"
              >
                <div className="sd-divider-b flex flex-wrap items-center justify-between gap-2 pb-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2
                      className="text-[17px] leading-[22.1px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      {section.section_name}
                    </h2>
                    {section.section_code && (
                      <span
                        className="rounded-[6px] px-[9px] py-[2px] text-[12px]"
                        style={{
                          fontFamily: "var(--sd-font-mono)",
                          backgroundColor: "var(--sd-surface-subtle)",
                          border: "1px solid var(--sd-border)",
                          color: "var(--sd-text-muted)",
                        }}
                      >
                        {section.section_code}
                      </span>
                    )}
                  </div>
                  <Link to="/queries" className="sd-link-accent">
                    Lesson doubts go to Queries
                  </Link>
                </div>

                {/* Contact list matching Figma 88:199 */}
                <div className="flex flex-col">
                  {supportTeam.map((person, idx) => {
                    const isLast = idx === supportTeam.length - 1;
                    const digits = person.mobile.replace(/\D/g, "");
                    const canMessage = Boolean(digits) && !isDemoIntern;
                    return (
                      <div
                        key={person.id}
                        className={`flex flex-col gap-4 py-5 lg:flex-row lg:items-center ${
                          !isLast ? "sd-divider-b" : ""
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3.5">
                          {person.profilePic ? (
                            <img
                              src={person.profilePic}
                              alt={person.name}
                              className="h-[52px] w-[52px] flex-shrink-0 rounded-full object-cover"
                              style={{
                                border: "1px solid var(--sd-border)",
                              }}
                            />
                          ) : (
                            <div
                              className="flex h-[52px] w-[52px] flex-shrink-0 items-center justify-center rounded-full text-[15px] font-semibold"
                              style={{
                                backgroundColor: person.avatarBg,
                                color: person.avatarColor,
                              }}
                            >
                              {getInitials(person.name)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                className="text-[15.5px] leading-[23px] font-bold"
                                style={{ color: "var(--sd-text)" }}
                              >
                                {person.name}
                              </h3>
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
                              className="mt-0.5 text-[13.5px] leading-[20.9px]"
                              style={{ color: "var(--sd-text-secondary)" }}
                            >
                              {person.description}
                            </p>

                            <div
                              className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]"
                              style={{ color: "var(--sd-text-muted)" }}
                            >
                              {person.email && (
                                <a
                                  href={`mailto:${person.email}`}
                                  className="inline-flex items-center gap-1.5 break-all hover:underline"
                                >
                                  <Mail size={13} />
                                  {person.email}
                                </a>
                              )}
                              {person.mobile && (
                                <a
                                  href={`tel:${person.mobile}`}
                                  className="inline-flex items-center gap-1.5 hover:underline"
                                >
                                  <Phone size={13} />
                                  {person.mobile}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions preserving ALL existing channels */}
                        <div className="flex flex-wrap items-center gap-2 lg:flex-shrink-0">
                          {canMessage ? (
                            <a
                              href={`https://wa.me/${digits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <MessageSquare size={14} strokeWidth={1.7} />
                              WhatsApp
                            </a>
                          ) : (
                            <span
                              className="sd-btn-outline h-[32px] cursor-not-allowed gap-1.5 px-3 text-[12.5px] font-bold opacity-50"
                              title={
                                isDemoIntern
                                  ? "Not available for demo accounts"
                                  : "Unavailable"
                              }
                            >
                              <MessageSquare size={14} strokeWidth={1.7} />
                              WhatsApp
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={openChats}
                            disabled={isOpeningChat}
                            className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold disabled:opacity-60"
                            title={isOpeningChat ? "Opening chats..." : "Go to chats"}
                          >
                            <MessagesSquare size={14} strokeWidth={1.7} />
                            Live Chat
                          </button>

                          {canMessage && (
                            <a
                              href={`botim://chat?phone=${digits}`}
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <MessageCircle size={14} strokeWidth={1.7} />
                              Botim
                            </a>
                          )}

                          {canMessage && (
                            <a
                              href={`https://signal.me/#p/${digits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <MessageCircle size={14} strokeWidth={1.7} />
                              Signal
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

                          {person.mobile && !isDemoIntern && (
                            <a
                              href={`tel:${person.mobile}`}
                              className="sd-btn-outline h-[32px] gap-1.5 px-3 text-[12.5px] font-bold"
                            >
                              <Phone size={14} strokeWidth={1.7} />
                              Call
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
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
    </StudentPortalShell>
  );
};

export default TechnicalAssistancePage;
