import { useState, useEffect } from "react";
import {
  Play,
  Pause,
  Volume2,
  Maximize,
  SkipBack,
  SkipForward,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

const CoursePage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(620); // 10:20 in seconds
  const [volume, setVolume] = useState(80);
  const [expandedSections, setExpandedSections] = useState(["section1"]);
  const [currentLesson, setCurrentLesson] = useState("intro");
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredCourse, setHoveredCourse] = useState<number | null>(null);
  const [isVideoHovered, setIsVideoHovered] = useState(false);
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

  const courseData = {
    title: "Digital Marketing",
    sections: [
      {
        id: "section1",
        title: "Section 1",
        progress: "0/3",
        duration: "25 min",
        lessons: [
          {
            id: "intro",
            title: "Introduction",
            duration: "5 min",
            completed: false,
            hasMaterials: true,
          },
          {
            id: "html-bold",
            title: "How to Bold and Italic in HTML",
            duration: "8 min",
            completed: false,
            hasMaterials: false,
          },
          {
            id: "html-redirect",
            title: "How to Redirect to Other Html page",
            duration: "12 min",
            completed: false,
            hasMaterials: false,
          },
        ],
      },
      {
        id: "section2",
        title: "Section 2",
        progress: "0/8",
        duration: "47 min",
        lessons: [
          {
            id: "table-intro",
            title: "What is Table How to Code",
            duration: "15 min",
            completed: false,
            hasMaterials: true,
          },
        ],
      },
    ],
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const selectLesson = (lessonId: string) => {
    setCurrentLesson(lessonId);
    setCurrentTime(0);
    setIsPlaying(false);
  };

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

  // Animation helper
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Course Header */}
      <div
        className={`
        bg-gradient-to-r from-indigo-700 to-indigo-800 text-white px-4 py-3
        transform transition-all duration-500 ease-out
        ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1
            className={`
            text-lg font-medium text-white
            ${getAnimationClasses("", "animate-slideIn")}
          `}
            style={{ animationDelay: "200ms" }}
          >
            {courseData.title}
          </h1>
          <button
            className={`
            bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 
            text-black px-4 py-2 rounded-lg font-medium transition-all duration-200
            ${getAnimationClasses(
              "",
              "hover:scale-105 hover:shadow-lg active:scale-95 animate-slideIn"
            )}
          `}
            style={{ animationDelay: "400ms" }}
          >
            🔓 Unlock Next Module?
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 p-4">
        {/* Video Player Section */}
        <div
          className={`
          flex-1 transform transition-all duration-600 ease-out
          ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
        `}
          style={{ transitionDelay: "300ms" }}
        >
          <div
            className={`
              bg-black rounded-lg overflow-hidden relative aspect-video
              ${getAnimationClasses(
                "transition-all duration-300",
                "hover:shadow-2xl hover:scale-[1.02]"
              )}
            `}
            onMouseEnter={() => setIsVideoHovered(true)}
            onMouseLeave={() => setIsVideoHovered(false)}
          >
            {/* Video Thumbnail/Player */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
              <img
                src="/api/placeholder/800/450"
                alt="Dream Pulse Template"
                className={`
                  w-full h-full object-cover transition-all duration-500
                  ${
                    isVideoHovered && !prefersReducedMotion
                      ? "opacity-90 scale-105"
                      : "opacity-80"
                  }
                `}
              />

              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className={`
                    bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-6
                    ${getAnimationClasses(
                      "transition-all duration-300",
                      "hover:scale-110 active:scale-95 animate-bounce-in"
                    )}
                  `}
                  style={{ animationDelay: "800ms" }}
                >
                  {isPlaying ? (
                    <Pause size={48} className="text-white" />
                  ) : (
                    <Play size={48} className="text-white ml-2" />
                  )}
                </button>
              </div>

              {/* Course Title Overlay */}
              <div
                className={`
                absolute top-4 left-4 bg-black bg-opacity-50 rounded p-3
                ${getAnimationClasses(
                  "transition-all duration-300",
                  `transform ${
                    isLoaded
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-4 opacity-0"
                  }`
                )}
              `}
                style={{ transitionDelay: "600ms" }}
              >
                <h2 className="text-white font-bold text-lg">DREAM PULSE</h2>
                <p className="text-gray-300 text-sm">Bootstrap Template</p>
              </div>

              {/* Navigation Menu Overlay */}
              <div
                className={`
                absolute left-4 top-1/2 transform -translate-y-1/2 space-y-2
                ${getAnimationClasses(
                  "transition-all duration-500",
                  `${
                    isLoaded
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-6 opacity-0"
                  }`
                )}
              `}
                style={{ transitionDelay: "700ms" }}
              >
                <div className="bg-black bg-opacity-50 rounded p-2">
                  {["INTRO", "ABOUT", "WORK", "CLIENTS", "LET'S TALK"].map(
                    (item, index) => (
                      <div
                        key={item}
                        className={`
                        text-sm mb-2 transition-all duration-200 cursor-pointer
                        ${
                          item === "INTRO" || item === "LET'S TALK"
                            ? "text-orange-400 font-medium" +
                              (item === "LET'S TALK"
                                ? " border-b-2 border-purple-400 pb-1"
                                : "")
                            : "text-white hover:text-orange-400"
                        }
                        ${getAnimationClasses(
                          "",
                          "hover:scale-105 hover:translate-x-1"
                        )}
                      `}
                        style={{
                          transitionDelay: prefersReducedMotion
                            ? "0ms"
                            : `${800 + index * 50}ms`,
                        }}
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Video Controls */}
              <div
                className={`
                absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4
                ${getAnimationClasses(
                  "transition-all duration-500",
                  `transform ${
                    isVideoHovered
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-80"
                  }`
                )}
              `}
              >
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="w-full bg-gray-600 rounded-full h-1 overflow-hidden">
                    <div
                      className={`
                        bg-gradient-to-r from-indigo-500 to-purple-500 h-1 rounded-full
                        ${getAnimationClasses(
                          "transition-all duration-300",
                          "animate-gradient"
                        )}
                      `}
                      style={{
                        width: `${(currentTime / duration) * 100}%`,
                        transitionDelay: "1000ms",
                      }}
                    ></div>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {[SkipBack, isPlaying ? Pause : Play, SkipForward].map(
                      (Icon, index) => (
                        <button
                          key={index}
                          onClick={
                            index === 1
                              ? () => setIsPlaying(!isPlaying)
                              : undefined
                          }
                          className={`
                          text-white hover:text-gray-300
                          ${getAnimationClasses(
                            "transition-all duration-200",
                            "hover:scale-110 active:scale-95"
                          )}
                        `}
                        >
                          <Icon size={index === 1 ? 24 : 20} />
                        </button>
                      )
                    )}
                    <span className="text-white text-sm">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Volume2 size={20} className="text-white" />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className={`
                          w-20 accent-white
                          ${getAnimationClasses("", "hover:scale-105")}
                        `}
                      />
                    </div>
                    <button
                      className={`
                      text-white hover:text-gray-300
                      ${getAnimationClasses(
                        "transition-all duration-200",
                        "hover:scale-110 active:scale-95"
                      )}
                    `}
                    >
                      <Maximize size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Course Content Sidebar */}
        <div
          className={`
          w-full lg:w-96 transform transition-all duration-600 ease-out
          ${isLoaded ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"}
        `}
          style={{ transitionDelay: "400ms" }}
        >
          <div
            className={`
            bg-white rounded-lg shadow-sm
            ${getAnimationClasses(
              "transition-all duration-300",
              "hover:shadow-md"
            )}
          `}
          >
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-200">
              <h3
                className={`
                font-semibold text-gray-900 mb-1
                ${getAnimationClasses("", "animate-fadeIn")}
              `}
                style={{ animationDelay: "500ms" }}
              >
                Course content
              </h3>
            </div>

            {/* Course Sections */}
            <div className="max-h-96 overflow-y-auto">
              {courseData.sections.map((section, sectionIndex) => (
                <div key={section.id} className="border-b border-gray-100">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className={`
                      w-full p-4 flex items-center justify-between
                      ${getAnimationClasses(
                        "transition-colors duration-200 hover:bg-gray-50",
                        "hover:scale-[1.02] hover:translate-x-1"
                      )}
                    `}
                    style={{
                      transitionDelay: prefersReducedMotion
                        ? "0ms"
                        : `${600 + sectionIndex * 100}ms`,
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`
                        ${getAnimationClasses(
                          "transition-transform duration-200",
                          "hover:scale-110"
                        )}
                      `}
                      >
                        {expandedSections.includes(section.id) ? (
                          <ChevronDown size={16} className="text-gray-400" />
                        ) : (
                          <ChevronRight size={16} className="text-gray-400" />
                        )}
                      </div>
                      <div className="text-left">
                        <h4 className="font-medium text-gray-900">
                          {section.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {section.progress} | {section.duration}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Section Lessons */}
                  {expandedSections.includes(section.id) && (
                    <div
                      className={`
                      pb-2
                      ${getAnimationClasses("", "animate-slideDown")}
                    `}
                    >
                      {section.lessons.map((lesson, lessonIndex) => (
                        <button
                          key={lesson.id}
                          onClick={() => selectLesson(lesson.id)}
                          className={`
                            w-full p-3 pl-12 flex items-center space-x-3
                            ${getAnimationClasses(
                              "transition-all duration-200 hover:bg-gray-50",
                              "hover:scale-[1.02] hover:translate-x-1"
                            )}
                            ${
                              currentLesson === lesson.id
                                ? "bg-indigo-50 border-r-2 border-indigo-600"
                                : ""
                            }
                          `}
                          style={{
                            transitionDelay: prefersReducedMotion
                              ? "0ms"
                              : `${lessonIndex * 50}ms`,
                          }}
                        >
                          {/* Lesson Thumbnail */}
                          <div
                            className={`
                            w-12 h-8 bg-gray-800 rounded flex items-center justify-center relative overflow-hidden
                            ${getAnimationClasses(
                              "transition-all duration-200",
                              "hover:bg-gray-700 hover:scale-105"
                            )}
                          `}
                          >
                            <Play size={12} className="text-white" />
                            {lesson.completed && (
                              <div
                                className={`
                                absolute top-0 right-0 w-3 h-3 bg-green-500 rounded-full
                                ${getAnimationClasses("", "animate-bounce")}
                              `}
                              ></div>
                            )}
                          </div>

                          {/* Lesson Info */}
                          <div className="flex-1 text-left">
                            <h5
                              className={`
                              text-sm font-medium text-gray-900
                              ${
                                currentLesson === lesson.id
                                  ? "text-indigo-700"
                                  : ""
                              }
                              ${getAnimationClasses(
                                "transition-colors duration-200",
                                "group-hover:text-indigo-600"
                              )}
                            `}
                            >
                              {lesson.title}
                            </h5>
                            <p className="text-xs text-gray-500">
                              {lesson.duration}
                            </p>
                          </div>

                          {/* Materials Button */}
                          {lesson.hasMaterials && (
                            <button
                              className={`
                              px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium
                              ${getAnimationClasses(
                                "transition-all duration-200 hover:bg-yellow-200",
                                "hover:scale-105 animate-pulse"
                              )}
                            `}
                            >
                              Materials
                            </button>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Courses Section */}
      <div
        className={`
        max-w-7xl mx-auto px-4 py-8
        transform transition-all duration-700 ease-out
        ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
      `}
        style={{ transitionDelay: "500ms" }}
      >
        <div className="mb-6">
          <h2
            className={`
            text-lg font-semibold text-gray-700 mb-2
            ${getAnimationClasses("", "animate-fadeIn")}
          `}
            style={{ animationDelay: "600ms" }}
          >
            Courses to get you started
          </h2>
          <p
            className={`
            text-gray-500 text-sm mb-4
            ${getAnimationClasses("", "animate-slideUp")}
          `}
            style={{ animationDelay: "700ms" }}
          >
            Explore courses from experienced, real-world experts.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                    : `${800 + index * 100}ms`,
                }}
                onMouseEnter={() => setHoveredCourse(course.id)}
                onMouseLeave={() => setHoveredCourse(null)}
              >
                <div
                  className={`
                    ${
                      course.bgColor
                    } rounded-lg p-6 mb-3 aspect-video flex items-center justify-center relative overflow-hidden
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
                            "group-hover:rotate-12 group-hover:scale-110"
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
                </div>

                <h3
                  className={`
                  font-medium text-gray-900 text-sm leading-tight
                  ${getAnimationClasses(
                    "transition-colors duration-200 group-hover:text-indigo-600",
                    "group-hover:scale-105"
                  )}
                `}
                >
                  {course.title}
                </h3>
              </div>
            ))}
          </div>
          <div
            className={`
            flex justify-end mt-4
            ${getAnimationClasses("", "animate-slideIn")}
          `}
            style={{ animationDelay: "1200ms" }}
          >
            <button
              className={`
              text-indigo-700 font-semibold
              ${getAnimationClasses(
                "transition-all duration-200 hover:underline",
                "hover:scale-105 hover:text-indigo-800"
              )}
            `}
            >
              View All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
