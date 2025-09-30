import { useState, useEffect } from "react";
import { Calendar, Clock } from "lucide-react";
import { useGetStudentSectionsQuery } from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useNavigate } from "react-router-dom";

const InternshipProgram = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const navigate = useNavigate();
  const [hoveredCourse, setHoveredCourse] = useState<number | null>(null);

  // Get current user from auth state
  const { user } = useSelector((state: RootState) => state.auth);

  // Fetch student sections
  const {
    data: sectionsData,
    isLoading,
    error,
    refetch,
  } = useGetStudentSectionsQuery(
    { student_id: user?.id || 0 },
    { skip: !user?.id }
  );

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not started";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getCourseConfig = (sectionCode: string, sectionName: string) => {
    const code = sectionCode.toLowerCase();
    const name = sectionName.toLowerCase();

    if (code.includes("node") || name.includes("node")) {
      return {
        bgColor: "bg-green-50",
        textColor: "text-green-600",
        icon: "node",
        displayText: "node",
        badges: [
          { text: "JS", color: "bg-green-500" },
          { text: "20", color: "bg-green-600" },
        ],
      };
    } else if (code.includes("python") || name.includes("python")) {
      return {
        bgColor: "bg-blue-900",
        textColor: "text-blue-100",
        icon: "python",
        displayText: "🐍",
        badges: [],
      };
    } else if (code.includes("angular") || name.includes("angular")) {
      return {
        bgColor: "bg-pink-500",
        textColor: "text-white",
        icon: "angular",
        displayText: "A",
        badges: [],
      };
    } else if (code.includes("laravel") || name.includes("vue")) {
      return {
        bgColor: "bg-green-50",
        textColor: "text-green-600",
        icon: "laravel",
        displayText: "{}",
        badges: [
          { text: "JS", color: "bg-green-500" },
          { text: "18", color: "bg-green-600" },
        ],
      };
    }

    return {
      bgColor: "bg-gray-100",
      textColor: "text-gray-600",
      icon: "default",
      displayText: "📚",
      badges: [],
    };
  };

  if (isLoading) {
    return (
      <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="animate-pulse p-8">
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded mb-4 w-1/3"></div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-8">
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded mb-3 w-3/4"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-2 w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
          <div className="text-red-600 dark:text-red-400 text-lg font-medium mb-2">
            Error loading courses
          </div>
          <button
            onClick={() => refetch()}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const courses = sectionsData?.data || [];
  const featuredCourse = courses[0]; // Use first course as featured

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-200">
      {/* Purple Header Section */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-800 text-white px-8 py-6">
        <div
          className={`transform transition-all duration-700 ease-out ${
            isLoaded ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
          }`}
        >
          <h1 className="text-xl font-semibold mb-1 text-white">
            Internship Program
          </h1>
          <p className="text-primary-200 text-sm">
            Internships to get you started
          </p>
        </div>
      </div>

      <div className="px-8 py-8">
        {/* Featured Course Section */}
        {featuredCourse && (
          <div
            className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-12 overflow-hidden transform transition-all duration-700 ease-out ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            <div className="flex flex-col lg:flex-row">
              {/* Left side - Illustration */}
              <div className="lg:w-1/3 p-8 bg-gradient-to-br from-blue-50 to-primary-50 dark:from-blue-900/20 dark:to-primary-900/20 relative">
                <div className="relative">
                  {/* Node.js inspired illustration */}
                  <div className="relative w-full h-48 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center">
                      {/* Hexagonal pattern */}
                      <div className="absolute top-8 left-4 w-12 h-12 bg-green-500 rounded-lg opacity-70 rotate-45"></div>
                      <div className="absolute top-4 right-8 w-8 h-8 bg-green-400 rounded-full"></div>
                      <div className="absolute bottom-6 left-8 w-6 h-6 bg-blue-400 rounded-full"></div>
                      <div className="absolute bottom-8 right-4 w-10 h-10 bg-purple-400 rounded-lg rotate-12"></div>

                      {/* Central Node.js logo area */}
                      <div className="relative z-10 text-center">
                        <div className="text-6xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                          node
                        </div>
                        <div className="text-green-600 text-xs font-semibold bg-green-100 px-2 py-1 rounded">
                          JS
                        </div>
                      </div>

                      {/* Person illustration */}
                      <div className="absolute bottom-0 right-4">
                        <div className="w-16 h-20 bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-full relative">
                          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-orange-300 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right side - Content */}
              <div className="lg:w-2/3 p-8">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  {featuredCourse.section_name}
                </h2>

                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg">
                    <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
                    <span className="text-sm text-blue-700 dark:text-blue-300">
                      Registered on:{" "}
                      {formatDate(featuredCourse.expected_start_date)}
                    </span>
                  </div>

                  <div className="flex items-center bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg">
                    <Clock className="w-4 h-4 text-red-600 dark:text-red-400 mr-2" />
                    <span className="text-sm text-red-700 dark:text-red-300">
                      Expires on: {formatDate(featuredCourse.expected_end_date)}
                    </span>
                  </div>
                </div>

                <div className="bg-orange-100 dark:bg-orange-900/20 px-4 py-2 rounded-lg inline-block mb-6">
                  <span className="text-orange-700 dark:text-orange-300 text-sm font-medium">
                    Batch Name: {featuredCourse.section_code} Programming
                    Evening
                  </span>
                </div>

                <div>
                  <button
                    onClick={() =>
                      navigate(
                        `/internship-detail/${featuredCourse.section_id}`
                      )
                    }
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg"
                  >
                    Go to Internship Programs
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Internships Section */}
        <div
          className={`transform transition-all duration-700 ease-out ${
            isLoaded ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          style={{ transitionDelay: "400ms" }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                Internships to get you started
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Explore internships from experienced, real-world experts.
              </p>
            </div>
            <button className="text-primary-700 dark:text-primary-400 font-semibold border border-primary-700 dark:border-primary-400 px-4 py-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
              View All
            </button>
          </div>

          {/* Internship Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course, index) => {
              const config = getCourseConfig(
                course.section_code,
                course.section_name
              );

              return (
                <div
                  key={course.section_id}
                  className={`group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:-translate-y-2 ${
                    isLoaded
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                  style={{ transitionDelay: `${600 + index * 100}ms` }}
                  onMouseEnter={() => setHoveredCourse(course.section_id)}
                  onMouseLeave={() => setHoveredCourse(null)}
                >
                  {/* Course Card */}
                  <div
                    className={`${config.bgColor} rounded-lg p-6 mb-3 aspect-video flex items-center justify-center relative overflow-hidden group-hover:shadow-lg transition-all duration-300`}
                  >
                    {/* Hover overlay */}
                    <div
                      className={`absolute inset-0 bg-black bg-opacity-10 transition-opacity duration-300 ${
                        hoveredCourse === course.section_id
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    />

                    <div
                      className={`text-center relative z-10 transition-transform duration-300 ${
                        hoveredCourse === course.section_id
                          ? "scale-110"
                          : "scale-100"
                      }`}
                    >
                      {config.icon === "node" && (
                        <>
                          <div
                            className={`${config.textColor} text-3xl font-bold mb-2`}
                          >
                            {config.displayText}
                          </div>
                          {config.badges.map((badge, i) => (
                            <div
                              key={i}
                              className={`absolute ${
                                i === 0 ? "top-3 right-3" : "bottom-3 left-3"
                              } ${
                                badge.color
                              } text-white text-xs px-2 py-1 rounded animate-bounce-soft`}
                            >
                              {badge.text}
                            </div>
                          ))}
                        </>
                      )}

                      {config.icon === "python" && (
                        <div className="relative">
                          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto group-hover:rotate-12 transition-transform duration-300">
                            <div className="text-yellow-400 text-2xl">🐍</div>
                          </div>
                        </div>
                      )}

                      {config.icon === "angular" && (
                        <div
                          className={`${config.textColor} text-4xl font-bold group-hover:rotate-6 transition-transform duration-300`}
                        >
                          A
                        </div>
                      )}

                      {config.icon === "laravel" && (
                        <>
                          <div
                            className={`${config.textColor} text-2xl font-bold mb-2`}
                          >
                            {config.displayText}
                          </div>
                          {config.badges.map((badge, i) => (
                            <div
                              key={i}
                              className={`absolute ${
                                i === 0 ? "top-3 right-3" : "bottom-3 left-3"
                              } ${
                                badge.color
                              } text-white text-xs px-2 py-1 rounded animate-pulse`}
                            >
                              {badge.text}
                            </div>
                          ))}
                        </>
                      )}
                    </div>

                    {/* Decorative elements */}
                    <div className="absolute top-2 right-2 w-4 h-4 bg-white bg-opacity-30 rounded-full transition-all duration-500 group-hover:scale-150 group-hover:bg-opacity-50"></div>
                    <div className="absolute bottom-2 left-2 w-2 h-2 bg-white bg-opacity-40 rounded-full transition-all duration-700 group-hover:scale-200 group-hover:bg-opacity-60"></div>
                    <div className="absolute top-1/2 left-1/4 w-1 h-1 bg-white bg-opacity-50 rounded-full transition-all duration-300 group-hover:scale-300 group-hover:bg-opacity-70"></div>
                  </div>

                  {/* Course Title */}
                  <h3 className="font-medium text-gray-900 dark:text-white text-sm leading-tight transition-colors duration-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 group-hover:scale-105">
                    {course.section_name}
                  </h3>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipProgram;
