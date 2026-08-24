import { useState, useEffect } from "react";
import { Mail, Phone, Plus, MessageCircle, MessagesSquare } from "lucide-react";
import {
  useGetChatTokenMutation,
  useGetStudentMentorsQuery,
} from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import logo from "../../assets/knovista.png";
import CreateTicketModal from "../../components/CreateTicketModal";
import AddSuggestionModal from "../../components/AddSuggestionModal";

const TechnicalAssistancePage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7;
  const [internType, setInternType] = useState<string | null>(null);

  const { data: mentorsData, isLoading: isLoadingMentors } =
    useGetStudentMentorsQuery({ student_id: studentId });

  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredTeamMember, setHoveredTeamMember] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [isOpeningChat, setIsOpeningChat] = useState(false);
  const [getChatToken] = useGetChatTokenMutation();

  useEffect(() => {
    const getInternType = () => {
      let storedInternType = localStorage.getItem("knovista-intern-type");
      if (!storedInternType) {
        storedInternType = sessionStorage.getItem("knovista-intern-type");
      }
      setInternType(storedInternType);
    };
    getInternType();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const isDemoIntern = internType === "demo";

  const getAnimationClasses = (baseClasses: string, animatedClasses: string) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  const openChats = async () => {
    if (isOpeningChat) return;

    setIsOpeningChat(true);

    try {
      const { accessToken } = await getChatToken().unwrap();
      const chatBaseUrl = import.meta.env.VITE_AI_CHAT_BASE_URL;

      if (!accessToken || !chatBaseUrl) {
        throw new Error("Chat is not configured. Please contact support.");
      }

      const chatUrl = `${chatBaseUrl.replace(/\/$/, "")}/auth/${encodeURIComponent(accessToken)}`;
      window.open(chatUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Unable to start a chat right now.");
    } finally {
      setIsOpeningChat(false);
    }
  };

  if (isLoadingMentors) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
          <p className="mt-4 text-gray-600">Loading mentors information...</p>
        </div>
      </div>
    );
  }

  // NEW: data is now an array of sections; loop over each one
  const sections = mentorsData?.data || [];

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Support Header */}
      <div
        className={`
        bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 py-6
        transform transition-all duration-700 ease-out
        ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between">
          <div
            className={`
            ${getAnimationClasses(
              "",
              `transform transition-all duration-500 ease-out ${
                isLoaded ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              }`
            )}
          `}
            style={{ transitionDelay: "200ms" }}
          >
            <h1 className="text-2xl font-bold mb-1 bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
              Technical Assistance
            </h1>
            <p className="text-primary-100">Get in touch with us</p>
          </div>
          <div
            className={`
            flex flex-col sm:flex-row gap-3 mt-4 md:mt-0
            ${getAnimationClasses(
              "",
              `transform transition-all duration-500 ease-out ${
                isLoaded ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
              }`
            )}
          `}
            style={{ transitionDelay: "400ms" }}
          >
            <button
              onClick={() => setIsTicketModalOpen(true)}
              className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
            >
              <Plus size={16} className="mr-2" />
              Create Ticket
            </button>
            <button
              onClick={() => setIsSuggestionModalOpen(true)}
              className="bg-primary-600 hover:bg-primary-800 border border-primary-500 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
            >
              <Plus size={16} className="mr-2" />
              Add Suggestion
            </button>
          </div>
        </div>
      </div>

      {/* NEW: loop over sections, rest of the card/grid code is unchanged */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {sections.map((section) => {
          const supportTeam = [
            {
              id: `mentor-${section.section_id}`,
              name: section.mentors?.personal_mentor?.[0]
                ? `${section.mentors.personal_mentor[0].first_name} ${section.mentors.personal_mentor[0].last_name}`
                : "Loading...",
              email: section.mentors?.personal_mentor?.[0]?.email || "",
              mobile: section.mentors?.personal_mentor?.[0]?.mobile_no || "",
              profilePic: section.mentors?.personal_mentor?.[0]?.profile_pic || null,
              role: "Personal Mentor",
              bgColor: "bg-gradient-to-br from-blue-500 to-blue-600",
              badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
            },
            {
              id: `analyst-${section.section_id}`,
              name: section.mentors?.quality_analyst?.[0]
                ? `${section.mentors.quality_analyst[0].first_name} ${section.mentors.quality_analyst[0].last_name}`
                : "Loading...",
              email: section.mentors?.quality_analyst?.[0]?.email || "",
              mobile: section.mentors?.quality_analyst?.[0]?.mobile_no || "",
              profilePic: section.mentors?.quality_analyst?.[0]?.profile_pic || null,
              role: "Quality Analyst",
              bgColor: "bg-gradient-to-br from-teal-500 to-teal-600",
              badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
            },
            {
              id: `officer-${section.section_id}`,
              name: section.mentors?.placement_officer?.[0]
                ? `${section.mentors.placement_officer[0].first_name} ${section.mentors.placement_officer[0].last_name}`
                : "Loading...",
              email: section.mentors?.placement_officer?.[0]?.email || "",
              mobile: section.mentors?.placement_officer?.[0]?.mobile_no || "",
              profilePic: section.mentors?.placement_officer?.[0]?.profile_pic || null,
              role: "Placement Officer",
              bgColor: "bg-gradient-to-br from-red-500 to-red-600",
              badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
            },
          ];

          return (
            <div key={section.section_id} className="mb-12">
              {/* NEW: Section Name Header */}
              <h2 className="text-xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">
                {section.section_name}
              </h2>

              {/* Support Team Section (unchanged) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {supportTeam.map((person, index) => (
                  <div
                    key={person.id}
                    className={`
                      bg-white rounded-2xl shadow-sm overflow-hidden
                      ${getAnimationClasses(
                        "transition-all duration-300",
                        `hover:shadow-xl hover:scale-105 hover:-translate-y-2 ${
                          isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                        }`
                      )}
                    `}
                    style={{
                      transitionDelay: prefersReducedMotion
                        ? "0ms"
                        : `${300 + index * 150}ms`,
                    }}
                    onMouseEnter={() => setHoveredTeamMember(person.id)}
                    onMouseLeave={() => setHoveredTeamMember(null)}
                  >
                    {/* Image Section */}
                    <div className="relative h-56 overflow-hidden bg-gradient-to-br from-primary-50 to-primary-100">
                      {person.profilePic ? (
                        <img
                          src={person.profilePic}
                          alt={person.name}
                          className={`
                            w-full h-full object-contain
                            ${getAnimationClasses(
                              "transition-transform duration-500",
                              `${hoveredTeamMember === person.id ? "scale-105" : "scale-100"}`
                            )}
                          `}
                        />
                      ) : (
                        <div className="relative w-full h-full flex items-center justify-center">
                          <img
                            src={logo}
                            alt="Knovista"
                            className={`
                              w-40 h-40 object-contain
                              ${getAnimationClasses(
                                "transition-transform duration-500",
                                `${hoveredTeamMember === person.id ? "scale-110" : "scale-100"}`
                              )}
                            `}
                          />
                        </div>
                      )}

                      <div className="absolute top-4 left-4">
                        <div
                          className={`
                            ${person.badgeColor} text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-lg backdrop-blur-sm
                            ${getAnimationClasses("transition-all duration-300", "hover:scale-105")}
                          `}
                        >
                          {person.role}
                        </div>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
                        {person.name}
                      </h3>

                      <div className="space-y-3 mb-5">
                        <div className="flex items-start text-sm text-gray-600 group">
                          <Mail size={18} className="mr-3 mt-0.5 text-primary-600 flex-shrink-0" />
                          <a
                            href={`mailto:${person.email}`}
                            className="hover:text-primary-600 transition-colors break-all"
                          >
                            {person.email}
                          </a>
                        </div>

                        <div className="flex items-center text-sm text-gray-600 group">
                          <Phone size={18} className="mr-3 text-primary-600 flex-shrink-0" />
                          <a
                            href={`tel:${person.mobile}`}
                            className="hover:text-primary-600 transition-colors"
                          >
                            {person.mobile}
                          </a>
                        </div>
                      </div>

                      {/* Messaging Apps */}
                      <div className="flex items-center justify-center gap-3 pt-4 border-t border-gray-100">
                        {/* WhatsApp */}
                        {isDemoIntern ? (
                          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-400 cursor-not-allowed" title="Not available for demo accounts">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                            </svg>
                          </span>
                        ) : (
                          <a
                            href={`https://wa.me/${person.mobile.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`
                              group flex items-center justify-center w-10 h-10 rounded-full bg-green-50 hover:bg-green-500
                              transition-all duration-300
                              ${getAnimationClasses("", "hover:scale-110 hover:shadow-md")}
                            `}
                            title="WhatsApp"
                          >
                            <svg className="w-5 h-5 text-green-600 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                            </svg>
                          </a>
                        )}

                        {/* Knovista AI chats */}
                        <button
                          type="button"
                          onClick={openChats}
                          disabled={isOpeningChat}
                          className={`
                            group flex items-center justify-center w-10 h-10 rounded-full bg-primary-50 hover:bg-primary-600
                            transition-all duration-300 disabled:cursor-wait disabled:opacity-60
                            ${getAnimationClasses("", "hover:scale-110 hover:shadow-md")}
                          `}
                          title={isOpeningChat ? "Opening chats..." : "Go to chats"}
                          aria-label="Go to chats"
                        >
                          <MessagesSquare className="w-5 h-5 text-primary-600 group-hover:text-white transition-colors" />
                        </button>

                        {/* Botim */}
                        {isDemoIntern ? (
                          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-400 cursor-not-allowed" title="Not available for demo accounts">
                            <MessageCircle className="w-5 h-5" />
                          </span>
                        ) : (
                          <a
                            href={`botim://chat?phone=${person.mobile.replace(/\D/g, '')}`}
                            className={`
                              group flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 hover:bg-blue-500
                              transition-all duration-300
                              ${getAnimationClasses("", "hover:scale-110 hover:shadow-md")}
                            `}
                            title="Botim"
                          >
                            <MessageCircle className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors" />
                          </a>
                        )}

                        {/* Signal */}
                        {isDemoIntern ? (
                          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-400 cursor-not-allowed" title="Not available for demo accounts">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 16.183c-.355.445-.795.82-1.286 1.092-.49.273-1.04.433-1.608.468-.568.035-1.15-.07-1.7-.307-.55-.237-1.068-.584-1.52-1.014-.453-.43-.84-.942-1.134-1.503-.294-.56-.494-1.17-.586-1.79-.092-.62-.077-1.25.044-1.858.12-.608.343-1.196.653-1.73.31-.534.709-1.014 1.174-1.412.465-.398.997-.714 1.564-.928.567-.214 1.17-.325 1.77-.327.6-.002 1.203.103 1.773.31.57.207 1.105.516 1.574.908.47.392.872.866 1.183 1.394.31.528.529 1.11.643 1.71.114.6.124 1.218.03 1.818-.095.6-.287 1.183-.566 1.72-.28.537-.648 1.026-1.084 1.442l-.924-1.033c.327-.312.598-.674.802-1.068.204-.393.34-.82.4-1.253.06-.434.044-.876-.047-1.304-.09-.428-.25-.84-.47-1.214-.22-.374-.5-.71-.827-.987-.327-.277-.705-.494-1.11-.638-.405-.144-.84-.214-1.278-.208-.438.006-.874.087-1.283.239-.41.152-.79.375-1.118.656-.328.28-.605.616-.814.988-.21.372-.35.78-.412 1.202-.062.422-.046.855.047 1.27.093.415.256.814.48 1.175.224.36.506.682.828.948.322.266.686.476 1.073.618.387.142.8.216 1.218.217.418 0 .837-.064 1.23-.19.393-.126.76-.315 1.08-.557.32-.243.593-.538.806-.87l.924 1.033z" />
                            </svg>
                          </span>
                        ) : (
                          <a
                            href={`https://signal.me/#p/${person.mobile.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`
                              group flex items-center justify-center w-10 h-10 rounded-full bg-indigo-50 hover:bg-indigo-500
                              transition-all duration-300
                              ${getAnimationClasses("", "hover:scale-110 hover:shadow-md")}
                            `}
                            title="Signal"
                          >
                            <svg className="w-5 h-5 text-indigo-600 group-hover:text-white transition-colors" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 16.183c-.355.445-.795.82-1.286 1.092-.49.273-1.04.433-1.608.468-.568.035-1.15-.07-1.7-.307-.55-.237-1.068-.584-1.52-1.014-.453-.43-.84-.942-1.134-1.503-.294-.56-.494-1.17-.586-1.79-.092-.62-.077-1.25.044-1.858.12-.608.343-1.196.653-1.73.31-.534.709-1.014 1.174-1.412.465-.398.997-.714 1.564-.928.567-.214 1.17-.325 1.77-.327.6-.002 1.203.103 1.773.31.57.207 1.105.516 1.574.908.47.392.872.866 1.183 1.394.31.528.529 1.11.643 1.71.114.6.124 1.218.03 1.818-.095.6-.287 1.183-.566 1.72-.28.537-.648 1.026-1.084 1.442l-.924-1.033c.327-.312.598-.674.802-1.068.204-.393.34-.82.4-1.253.06-.434.044-.876-.047-1.304-.09-.428-.25-.84-.47-1.214-.22-.374-.5-.71-.827-.987-.327-.277-.705-.494-1.11-.638-.405-.144-.84-.214-1.278-.208-.438.006-.874.087-1.283.239-.41.152-.79.375-1.118.656-.328.28-.605.616-.814.988-.21.372-.35.78-.412 1.202-.062.422-.046.855.047 1.27.093.415.256.814.48 1.175.224.36.506.682.828.948.322.266.686.476 1.073.618.387.142.8.216 1.218.217.418 0 .837-.064 1.23-.19.393-.126.76-.315 1.08-.557.32-.243.593-.538.806-.87l.924 1.033z" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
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
    </div>
  );
};

export default TechnicalAssistancePage;
