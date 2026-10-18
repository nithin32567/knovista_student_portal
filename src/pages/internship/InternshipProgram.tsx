import { useState, useEffect } from "react";
import { ArrowRight, BookOpen, Calendar, Clock, PlayCircle } from "lucide-react";
import { useGetStudentAddonCoursesQuery, useGetStudentSectionsQuery } from "../../store/api/apiSlice";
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
  const {
    data: addonCoursesData,
    isLoading: isLoadingAddonCourses,
    error: addonCoursesError,
  } = useGetStudentAddonCoursesQuery();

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

        <section className="mt-12">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-orange-600">Keep learning</p>
              <h2 className="text-2xl font-bold text-gray-900">Add-on Courses</h2>
              <p className="mt-1 text-sm text-gray-500">Explore extra courses available alongside your internship programs.</p>
            </div>
            {!isLoadingAddonCourses && !addonCoursesError && (
              <span className="text-sm font-medium text-gray-500">
                {addonCoursesData?.pagination.total ?? addonCoursesData?.data.length ?? 0} courses available
              </span>
            )}
          </div>

          {isLoadingAddonCourses ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => <div key={item} className="h-56 animate-pulse rounded-2xl bg-white shadow-sm" />)}
            </div>
          ) : addonCoursesError ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-500 shadow-sm">
              Add-on courses are temporarily unavailable. You can still access your internship programs above.
            </div>
          ) : addonCoursesData?.data.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {addonCoursesData.data.map((course, index) => (
                <article
                  key={course.id}
                  className={`group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl ${isLoaded ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-primary-800 via-primary-700 to-indigo-600">
                    {course.cover_image_url ? (
                      <img src={course.cover_image_url} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_45%)]" />
                    )}
                    <div className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/70 bg-white/90 p-1.5 text-primary-700 shadow-sm">
                      {course.icon_url ? (
                        <img src={course.icon_url} alt="" className="h-full w-full object-contain" />
                      ) : (
                        <BookOpen className="h-4 w-4" />
                      )}
                    </div>
                    <span className="absolute bottom-3 left-4 rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      {course.videos_count} {course.videos_count === 1 ? "video" : "videos"}
                    </span>
                  </div>
                  <div className="flex min-h-48 flex-col p-5">
                    <h3 className="text-lg font-bold text-gray-900 transition-colors group-hover:text-primary-700">{course.name}</h3>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                      {course.description || "Build new skills with this additional course."}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
                        <PlayCircle className="h-4 w-4 text-orange-500" /> On-demand lessons
                      </span>
                      <button
                        onClick={() => navigate(`/addon-course/${course.id}`)}
                        className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                      >
                        Open course <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
              <BookOpen className="mx-auto h-9 w-9 text-gray-300" />
              <p className="mt-3 font-semibold text-gray-700">No add-on courses available</p>
              <p className="mt-1 text-sm text-gray-500">Additional courses will appear here when they are available.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default InternshipProgram;
