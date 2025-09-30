import { useState, useEffect } from "react";
import { MessageSquare, Video, Star, Plus } from "lucide-react";

const TechnicalAssistancePage = () => {
  const [ratings, setRatings] = useState({
    mentor: 0,
    analyst: 0,
    officer: 0,
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredTeamMember, setHoveredTeamMember] = useState<string | null>(
    null
  );
  const [hoveredCourse, setHoveredCourse] = useState<number | null>(null);
  const [hoveredStars, setHoveredStars] = useState<{ [key: string]: number }>(
    {}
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
      name: "Mathews K Mathew",
      role: "Personal Mentor",
      avatar: "/api/placeholder/120/120",
      bgColor: "bg-gradient-to-br from-blue-500 to-blue-600",
      badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
      description:
        "Should you have any inquiries regarding technical matters, you may consult your personal mentor for assistance.",
    },
    {
      id: "analyst",
      name: "Mathews K Mathew",
      role: "Quality Analyst",
      avatar: "/api/placeholder/120/120",
      bgColor: "bg-gradient-to-br from-teal-500 to-teal-600",
      badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
      description:
        "For any service-related concerns or valuable suggestions, you are welcome to reach out to our Quality Analyst.",
    },
    {
      id: "officer",
      name: "Mathews K Mathew",
      role: "Placement Officer",
      avatar: "/api/placeholder/120/120",
      bgColor: "bg-gradient-to-br from-red-500 to-red-600",
      badgeColor: "bg-gradient-to-r from-orange-400 to-orange-500",
      description:
        "Your designated Placement Officer is available to assist you with any queries related to placements.",
    },
  ];

  const courses = [
    {
      id: 1,
      title: "Introduction to NodeJS Programming Tutorial in Malayalam",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      id: 2,
      title: "Advanced Course in Python Programming Tutorial in Malayalam",
      bgColor: "bg-blue-900",
      textColor: "text-blue-100",
    },
    {
      id: 3,
      title: "Advanced Course in Angular Programming Tutorial in Malayalam",
      bgColor: "bg-pink-500",
      textColor: "text-white",
    },
    {
      id: 4,
      title: "Introduction to Programming Tutorial in Malayalam",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
  ];

  const handleRating = (personId: string, rating: number) => {
    setRatings((prev) => ({
      ...prev,
      [personId]: rating,
    }));
  };

  // Animation helper
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  const StarRating = ({
    personId,
    currentRating,
  }: {
    personId: string;
    currentRating: number;
  }) => {
    return (
      <div className="flex items-center space-x-1 mt-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRating(personId, star)}
            onMouseEnter={() =>
              setHoveredStars({ ...hoveredStars, [personId]: star })
            }
            onMouseLeave={() =>
              setHoveredStars({ ...hoveredStars, [personId]: 0 })
            }
            className={`
              focus:outline-none
              ${getAnimationClasses(
                "transition-all duration-200",
                "hover:scale-125 active:scale-110"
              )}
            `}
          >
            <Star
              size={16}
              className={`
                ${
                  star <= currentRating || star <= (hoveredStars[personId] || 0)
                    ? "text-yellow-400 fill-current"
                    : "text-gray-300"
                }
                ${getAnimationClasses(
                  "transition-all duration-200 hover:text-yellow-400",
                  "hover:drop-shadow-lg"
                )}
              `}
            />
          </button>
        ))}
        <span
          className={`
          text-sm text-gray-600 ml-2
          ${getAnimationClasses("", "animate-fadeIn")}
        `}
        >
          Leave a rating
        </span>
      </div>
    );
  };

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
                text-lg font-semibold text-gray-900 mb-3
                ${getAnimationClasses(
                  "transition-colors duration-200",
                  "group-hover:text-primary-700"
                )}
              `}
              >
                {person.name}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                {person.description}
              </p>

              {/* Contact Options */}
              <div className="flex justify-center space-x-4 mb-4">
                {[
                  {
                    icon: MessageSquare,
                    color: "bg-green-500 hover:bg-green-600",
                    label: "Chat",
                  },
                  {
                    icon: Video,
                    color: "bg-blue-500 hover:bg-blue-600",
                    label: "Video Call",
                  },
                  {
                    icon: MessageSquare,
                    color: "bg-gray-500 hover:bg-gray-600",
                    label: "Message",
                  },
                ].map((contact, contactIndex) => (
                  <button
                    key={contactIndex}
                    className={`
                      p-2 ${contact.color} rounded-full text-white shadow-sm
                      ${getAnimationClasses(
                        "transition-all duration-200",
                        "hover:scale-110 hover:shadow-md active:scale-95"
                      )}
                    `}
                    style={{
                      transitionDelay: prefersReducedMotion
                        ? "0ms"
                        : `${contactIndex * 100}ms`,
                    }}
                    title={contact.label}
                  >
                    <contact.icon size={16} />
                  </button>
                ))}
              </div>

              {/* Star Rating */}
              <StarRating
                personId={person.id}
                currentRating={ratings[person.id as keyof typeof ratings]}
              />
            </div>
          ))}
        </div>

        {/* Internships Section */}
        <div
          className={`
          mb-8 transform transition-all duration-700 ease-out
          ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
        `}
          style={{ transitionDelay: "800ms" }}
        >
          <div
            className={`
            flex items-center justify-between mb-6
            ${getAnimationClasses("", "animate-slideIn")}
          `}
            style={{ animationDelay: "900ms" }}
          >
            <div>
              <h2 className="text-lg font-semibold text-gray-700">
                Internships to get you started
              </h2>
              <p className="text-gray-500 text-sm">
                Explore internships from experienced, real-world experts.
              </p>
            </div>
            <button
              className={`
              text-primary-700 font-semibold border border-primary-700 px-4 py-2 rounded-lg
              ${getAnimationClasses(
                "transition-all duration-200 hover:underline hover:bg-primary-50",
                "hover:scale-105 hover:shadow-md"
              )}
            `}
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course, index) => (
              <div
                key={course.id}
                className={`
                  group cursor-pointer
                  ${getAnimationClasses(
                    "transition-all duration-300",
                    `hover:scale-105 hover:-translate-y-2 ${
                      isLoaded
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    }`
                  )}
                `}
                style={{
                  transitionDelay: prefersReducedMotion
                    ? "0ms"
                    : `${1000 + index * 100}ms`,
                }}
                onMouseEnter={() => setHoveredCourse(course.id)}
                onMouseLeave={() => setHoveredCourse(null)}
              >
                <div
                  className={`
                    ${
                      course.bgColor
                    } rounded-lg p-6 mb-3 aspect-video flex items-center justify-center 
                    relative overflow-hidden
                    ${getAnimationClasses(
                      "transition-all duration-300",
                      "group-hover:shadow-lg"
                    )}
                  `}
                >
                  {/* Hover overlay */}
                  <div
                    className={`
                    absolute inset-0 bg-black bg-opacity-10
                    ${getAnimationClasses(
                      "transition-opacity duration-300",
                      `${
                        hoveredCourse === course.id
                          ? "opacity-100"
                          : "opacity-0"
                      }`
                    )}
                  `}
                  />

                  <div
                    className={`
                    text-center relative z-10
                    ${getAnimationClasses(
                      "transition-transform duration-300",
                      `${
                        hoveredCourse === course.id ? "scale-110" : "scale-100"
                      }`
                    )}
                  `}
                  >
                    {course.id === 1 && (
                      <>
                        <div
                          className={`${course.textColor} text-2xl font-bold mb-2`}
                        >
                          node
                        </div>
                        <div
                          className={`
                          absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded
                          ${getAnimationClasses("", "animate-bounce-soft")}
                        `}
                        >
                          JS
                        </div>
                        <div
                          className={`
                          absolute bottom-3 left-3 bg-green-600 text-white text-xs px-2 py-1 rounded
                          ${getAnimationClasses("", "animate-pulse")}
                        `}
                        >
                          20
                        </div>
                      </>
                    )}
                    {course.id === 2 && (
                      <div className="relative">
                        <div
                          className={`
                          w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto
                          ${getAnimationClasses(
                            "transition-all duration-300",
                            "group-hover:rotate-12"
                          )}
                        `}
                        >
                          <div className="text-yellow-400 text-2xl">🐍</div>
                        </div>
                      </div>
                    )}
                    {course.id === 3 && (
                      <div
                        className={`
                        ${course.textColor} text-4xl font-bold
                        ${getAnimationClasses(
                          "transition-transform duration-300",
                          "group-hover:rotate-6"
                        )}
                      `}
                      >
                        A
                      </div>
                    )}
                    {course.id === 4 && (
                      <>
                        <div
                          className={`${course.textColor} text-2xl font-bold mb-2`}
                        >
                          {"{}"}
                        </div>
                        <div
                          className={`
                          absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded
                          ${getAnimationClasses("", "animate-bounce-soft")}
                        `}
                        >
                          JS
                        </div>
                        <div
                          className={`
                          absolute bottom-3 left-3 bg-green-600 text-white text-xs px-2 py-1 rounded
                          ${getAnimationClasses("", "animate-pulse")}
                        `}
                        >
                          18
                        </div>
                      </>
                    )}
                  </div>

                  {/* Enhanced Decorative elements */}
                  <div
                    className={`
                    absolute top-2 right-2 w-4 h-4 bg-white bg-opacity-30 rounded-full
                    ${getAnimationClasses(
                      "transition-all duration-500",
                      "group-hover:scale-150 group-hover:bg-opacity-50"
                    )}
                  `}
                  ></div>
                  <div
                    className={`
                    absolute bottom-2 left-2 w-2 h-2 bg-white bg-opacity-40 rounded-full
                    ${getAnimationClasses(
                      "transition-all duration-700",
                      "group-hover:scale-200 group-hover:bg-opacity-60"
                    )}
                  `}
                  ></div>
                  <div
                    className={`
                    absolute top-1/2 left-1/4 w-1 h-1 bg-white bg-opacity-50 rounded-full
                    ${getAnimationClasses(
                      "transition-all duration-300",
                      "group-hover:scale-300 group-hover:bg-opacity-70"
                    )}
                  `}
                  ></div>
                </div>

                <h3
                  className={`
                  font-medium text-gray-900 text-sm leading-tight
                  ${getAnimationClasses(
                    "transition-colors duration-200 group-hover:text-primary-600",
                    "group-hover:scale-105"
                  )}
                `}
                >
                  {course.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnicalAssistancePage;
