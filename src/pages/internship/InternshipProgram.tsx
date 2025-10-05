import { useState, useEffect } from "react";
import { Calendar, Clock } from "lucide-react";
import { useGetStudentSectionsQuery } from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useNavigate } from "react-router-dom";

const InternshipProgram = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const navigate = useNavigate();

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

  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="animate-pulse p-8">
          <div className="h-8 bg-gray-300 rounded mb-4 w-1/3"></div>
          <div className="bg-white rounded-xl p-6 mb-8">
            <div className="h-6 bg-gray-300 rounded mb-3 w-3/4"></div>
            <div className="h-4 bg-gray-300 rounded mb-2 w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-50 min-h-screen p-8">
        <div className="bg-red-50/20 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-600 text-lg font-medium mb-2">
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

  return (
    <div className="bg-gray-50 min-h-screen transition-colors duration-200">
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
            Your enrolled internship programs
          </p>
        </div>
      </div>

      <div className="px-8 py-8">
        {/* Internships Listing */}
        <div className="space-y-6">
          {courses.map((course, index) => (
            <div
              key={course.section_id}
              className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transform transition-all duration-700 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="flex flex-col lg:flex-row">
                {/* Left side - Illustration */}
                <div className="lg:w-1/3 p-8 bg-gradient-to-br from-blue-50 to-primary-50/20 relative">
                  <div className="relative">
                    <div className="relative w-full h-48 flex items-center justify-center">
                      <div className="absolute inset-0 flex items-center justify-center">
                        {/* Decorative elements */}
                        <div className="absolute top-8 left-4 w-12 h-12 bg-green-500 rounded-lg opacity-70 rotate-45"></div>
                        <div className="absolute top-4 right-8 w-8 h-8 bg-green-400 rounded-full"></div>
                        <div className="absolute bottom-6 left-8 w-6 h-6 bg-blue-400 rounded-full"></div>
                        <div className="absolute bottom-8 right-4 w-10 h-10 bg-purple-400 rounded-lg rotate-12"></div>

                        {/* Central icon */}
                        <div className="relative z-10 text-center">
                          <div className="text-6xl font-bold text-gray-800 mb-2">
                            {course.section_code.toLowerCase().includes("node")
                              ? "node"
                              : course.section_code
                                  .toLowerCase()
                                  .includes("laravel") ||
                                course.section_name
                                  .toLowerCase()
                                  .includes("vue")
                              ? "{}"
                              : "📚"}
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
                  <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    {course.section_name}
                  </h2>

                  <div className="flex flex-wrap gap-4 mb-6">
                    <div className="flex items-center bg-blue-50/20 px-4 py-2 rounded-lg">
                      <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="text-sm text-blue-700">
                        Registered on: {formatDate(course.expected_start_date)}
                      </span>
                    </div>

                    <div className="flex items-center bg-red-50/20 px-4 py-2 rounded-lg">
                      <Clock className="w-4 h-4 text-red-600 mr-2" />
                      <span className="text-sm text-red-700">
                        Expires on: {formatDate(course.expected_end_date)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-orange-100/20 px-4 py-2 rounded-lg inline-block mb-6">
                    <span className="text-orange-700 text-sm font-medium">
                      Batch Name: {course.section_code} Programming Evening
                    </span>
                  </div>

                  <div>
                    <button
                      onClick={() =>
                        navigate(`/internship-detail/${course.section_id}`)
                      }
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg"
                    >
                      Go to Internship Programs
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InternshipProgram;
