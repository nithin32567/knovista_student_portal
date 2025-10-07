import { useState, useEffect } from "react";
import { Mail, Phone, Plus } from "lucide-react";
import { useGetStudentMentorsQuery } from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

const TechnicalAssistancePage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Fallback to 7 for testing

  const { data: mentorsData, isLoading: isLoadingMentors } =
    useGetStudentMentorsQuery({ student_id: studentId });

  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredTeamMember, setHoveredTeamMember] = useState<string | null>(
    null
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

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

  const supportTeam = [
    {
      id: "mentor",
      name: mentorsData?.data?.personal_mentor
        ? `${mentorsData.data.personal_mentor.first_name} ${mentorsData.data.personal_mentor.last_name}`
        : "Loading...",
      email: mentorsData?.data?.personal_mentor?.email || "",
      mobile: mentorsData?.data?.personal_mentor?.mobile_no || "",
      role: "Personal Mentor",
      bgColor: "bg-gradient-to-br from-blue-500 to-blue-600",
      badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
    },
    {
      id: "analyst",
      name: mentorsData?.data?.quality_analyst
        ? `${mentorsData.data.quality_analyst.first_name} ${mentorsData.data.quality_analyst.last_name}`
        : "Loading...",
      email: mentorsData?.data?.quality_analyst?.email || "",
      mobile: mentorsData?.data?.quality_analyst?.mobile_no || "",
      role: "Customer Relationship",
      bgColor: "bg-gradient-to-br from-teal-500 to-teal-600",
      badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
    },
    {
      id: "officer",
      name: mentorsData?.data?.placement_officer
        ? `${mentorsData.data.placement_officer.first_name} ${mentorsData.data.placement_officer.last_name}`
        : "Loading...",
      email: mentorsData?.data?.placement_officer?.email || "",
      mobile: mentorsData?.data?.placement_officer?.mobile_no || "",
      role: "Placement Officer",
      bgColor: "bg-gradient-to-br from-red-500 to-red-600",
      badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
    },
  ];

  // Animation helper
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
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
                isLoaded
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-4 opacity-0"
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
                isLoaded
                  ? "translate-x-0 opacity-100"
                  : "translate-x-4 opacity-0"
              }`
            )}
          `}
            style={{ transitionDelay: "400ms" }}
          >
            <button
              className={`
              bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 
              text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center
              ${getAnimationClasses(
                "transition-all duration-200",
                "hover:scale-105 hover:shadow-lg active:scale-95"
              )}
            `}
            >
              <Plus
                size={16}
                className={`
                mr-2 
                ${getAnimationClasses("", "group-hover:rotate-90")}
              `}
              />
              Create Ticket
            </button>
            <button
              className={`
              bg-primary-600 hover:bg-primary-800 border border-primary-500 text-white px-4 py-2 rounded-lg font-medium
              flex items-center justify-center
              ${getAnimationClasses(
                "transition-all duration-200",
                "hover:scale-105 hover:shadow-lg active:scale-95"
              )}
            `}
            >
              <Plus
                size={16}
                className={`
                mr-2
                ${getAnimationClasses("", "group-hover:rotate-90")}
              `}
              />
              Add Suggestion
            </button>
          </div>
        </div>
      </div>

      {/* Support Team Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {supportTeam.map((person, index) => (
            <div
              key={person.id}
              className={`
                bg-white rounded-xl shadow-sm p-6 text-center
                ${getAnimationClasses(
                  "transition-all duration-300",
                  `hover:shadow-lg hover:scale-105 hover:-translate-y-2 ${
                    isLoaded
                      ? "translate-y-0 opacity-100"
                      : "translate-y-6 opacity-0"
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
              {/* Role Badge */}
              <div
                className={`
                  ${
                    person.badgeColor
                  } text-white px-4 py-1 rounded-full text-sm font-medium inline-block mb-4 shadow-sm
                  ${getAnimationClasses(
                    "transition-all duration-300",
                    "hover:scale-110 hover:shadow-md"
                  )}
                `}
              >
                {person.role}
              </div>

              {/* Avatar */}
              <div className="flex justify-center mb-4">
                <div
                  className={`
                    w-24 h-24 ${
                      person.bgColor
                    } rounded-full flex items-center justify-center shadow-lg
                    ${getAnimationClasses(
                      "transition-all duration-300",
                      `${
                        hoveredTeamMember === person.id
                          ? "scale-110 rotate-3"
                          : "scale-100"
                      }`
                    )}
                  `}
                >
                  <div
                    className={`
                    w-20 h-20 bg-white rounded-full flex items-center justify-center
                    ${getAnimationClasses(
                      "transition-all duration-300",
                      "group-hover:shadow-inner"
                    )}
                  `}
                  >
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      <svg
                        className={`
                          w-8 h-8 text-gray-400
                          ${getAnimationClasses(
                            "transition-all duration-300",
                            `${
                              hoveredTeamMember === person.id
                                ? "scale-110 text-gray-600"
                                : ""
                            }`
                          )}
                        `}
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Name */}
              <h3
                className={`
                text-lg font-semibold text-gray-900 mb-4
                ${getAnimationClasses(
                  "transition-colors duration-200",
                  "group-hover:text-primary-700"
                )}
              `}
              >
                {person.name}
              </h3>

              {/* Contact Information */}
              <div className="space-y-3">
                {/* Email */}
                <div className="flex items-center justify-center text-sm text-gray-600">
                  <Mail size={16} className="mr-2 text-primary-600" />
                  <a
                    href={`mailto:${person.email}`}
                    className="hover:text-primary-600 transition-colors"
                  >
                    {person.email}
                  </a>
                </div>

                {/* Mobile */}
                <div className="flex items-center justify-center text-sm text-gray-600">
                  <Phone size={16} className="mr-2 text-primary-600" />
                  <a
                    href={`tel:${person.mobile}`}
                    className="hover:text-primary-600 transition-colors"
                  >
                    {person.mobile}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TechnicalAssistancePage;
