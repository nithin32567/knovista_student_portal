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
    <div className="bg-gray-100 min-h-screen transition-colors duration-200">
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
              className={`group bg-white rounded-3xl shadow-md border border-gray-200 overflow-hidden transform transition-all duration-700 ease-out hover:shadow-2xl hover:-translate-y-1 hover:border-primary-200 ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
              style={{
                transitionDelay: `${index * 100}ms`,
              }}
            >
              <div className="flex flex-col lg:flex-row lg:h-[280px]">
                {/* Left side - Full Cover Image */}
                <div className="lg:w-2/5 relative overflow-hidden h-[240px] lg:h-full bg-gray-50">
                  <img
                    src={course.cover_image}
                    alt={course.section_name}
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Subtle overlay only on image */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  {/* Glass badge on image */}
                  <div className="absolute top-6 left-6">
                    <div className="backdrop-blur-md bg-white/90 px-4 py-2 rounded-xl border border-white/40 shadow-lg">
                      <span className="text-gray-800 text-sm font-semibold">
                        {course.section_code}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right side - Content with subtle glass accents */}
                <div className="lg:w-3/5 p-8 lg:p-10 flex flex-col justify-center bg-gradient-to-br from-gray-50 to-white">
                  <h2 className="text-3xl font-bold text-gray-900 mb-6 transition-all duration-300 group-hover:text-primary-700">
                    {course.section_name}
                  </h2>

                  <div className="flex flex-wrap gap-3 mb-6">
                    <div className="flex items-center backdrop-blur-sm bg-blue-50/80 px-4 py-2.5 rounded-xl border border-blue-100 transition-all duration-300 hover:bg-blue-100/80 hover:border-blue-200">
                      <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="text-sm text-blue-700 font-medium">
                        Start: {formatDate(course.expected_start_date)}
                      </span>
                    </div>

                    <div className="flex items-center backdrop-blur-sm bg-orange-50/80 px-4 py-2.5 rounded-xl border border-orange-100 transition-all duration-300 hover:bg-orange-100/80 hover:border-orange-200">
                      <Clock className="w-4 h-4 text-orange-600 mr-2" />
                      <span className="text-sm text-orange-700 font-medium">
                        End: {formatDate(course.expected_end_date)}
                      </span>
                    </div>
                  </div>

                  <div className="backdrop-blur-sm bg-purple-50/80 px-4 py-2.5 rounded-xl border border-purple-100 inline-flex items-center mb-8 max-w-fit">
                    <span className="text-purple-700 text-sm font-medium">
                      {course.batch.name}
                    </span>
                  </div>

                  <div>
                    <button
                      onClick={() =>
                        navigate(`/internship-detail/${course.section_id}`)
                      }
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-3.5 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-orange-200"
                    >
                      Go to Internship Program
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
