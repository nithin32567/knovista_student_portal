import { useMemo } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Layers,
  PlayCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  useGetStudentAddonCoursesQuery,
  useGetStudentSectionsQuery,
} from "../../store/api/apiSlice";
import { RootState } from "../../store/store";
import StudentPortalShell from "../../components/student-dashboard/StudentPortalShell";
import type { SearchableItem } from "../../components/student-dashboard/StudentHeader";

const InternshipProgram = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not started";
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return "Not available";
    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusStyle = (status?: string | null) => {
    const normalized = status?.toLowerCase() ?? "";
    if (normalized.includes("complete")) {
      return {
        label: status || "Completed",
        bg: "var(--sd-green-tint)",
        color: "var(--sd-green)",
      };
    }
    if (
      normalized.includes("active") ||
      normalized.includes("progress") ||
      normalized.includes("ongoing")
    ) {
      return {
        label: status || "Active",
        bg: "var(--sd-accent-soft)",
        color: "var(--sd-accent-text)",
      };
    }
    return {
      label: status || "Enrolled",
      bg: "var(--sd-purple-soft)",
      color: "var(--sd-purple-text)",
    };
  };

  const courses = useMemo(
    () => sectionsData?.data || [],
    [sectionsData?.data]
  );
  const addonCourses = useMemo(
    () => addonCoursesData?.data || [],
    [addonCoursesData?.data]
  );
  const totalAddonCount =
    addonCoursesData?.pagination?.total ?? addonCourses.length;

  const extraSearchItems: SearchableItem[] = useMemo(() => {
    const sectionItems: SearchableItem[] = courses.map((course) => ({
      id: `section-${course.section_id}`,
      label: course.section_name,
      meta: course.batch?.name || "Enrolled internship program",
      to: `/internship-detail/${course.section_id}`,
      kind: "topic",
    }));
    const addonItems: SearchableItem[] = addonCourses.map((course) => ({
      id: `addon-${course.id}`,
      label: course.name,
      meta: `Add-on course · ${course.videos_count} ${
        course.videos_count === 1 ? "video" : "videos"
      }`,
      to: `/addon-course/${course.id}`,
      kind: "topic",
    }));
    return [...sectionItems, ...addonItems];
  }, [courses, addonCourses]);

  return (
    <StudentPortalShell
      activeNav="internship-program"
      extraSearchItems={extraSearchItems}
    >
      <div className="flex flex-col gap-5">
        {/* Breadcrumb (matching Figma 39:115) */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13.5px] leading-[20.9px]"
          style={{ color: "var(--sd-text-muted)" }}
        >
          <Link to="/dashboard" className="hover:underline">
            Dashboard
          </Link>
          <span aria-hidden="true">/</span>
          <span style={{ color: "var(--sd-text)" }}>Internship Program</span>
        </nav>

        {/* Page Heading Row (matching Figma 38:116) */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1
              className="text-[27px] leading-[32.4px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              Internship Program
            </h1>
            <p
              className="mt-1 text-[13.5px] leading-[20.9px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              Your enrolled internship programs and add-on courses
            </p>
          </div>
          {!isLoading && !error && (
            <span
              className="inline-flex h-[30px] items-center rounded-full px-3 text-[12.5px] font-semibold"
              style={{
                backgroundColor: "var(--sd-surface)",
                border: "1px solid var(--sd-border)",
                color: "var(--sd-text-secondary)",
              }}
            >
              {courses.length} {courses.length === 1 ? "program" : "programs"}{" "}
              enrolled
            </span>
          )}
        </div>

        {/* Enrolled Internship Programs */}
        {isLoading ? (
          <div className="space-y-4" aria-label="Loading internship programs">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="sd-card flex flex-col gap-6 p-6 lg:flex-row"
              >
                <div
                  className="h-[200px] w-full animate-pulse rounded-[14px] lg:w-[320px]"
                  style={{ backgroundColor: "var(--sd-track)" }}
                />
                <div className="flex flex-1 flex-col justify-center gap-4">
                  <div
                    className="h-5 w-28 animate-pulse rounded-full"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-8 w-2/3 animate-pulse rounded-lg"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-10 w-3/4 animate-pulse rounded-lg"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-10 w-48 animate-pulse rounded-full"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            className="sd-card flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
            role="alert"
          >
            <span
              className="inline-flex h-11 w-11 items-center justify-center rounded-[14px]"
              style={{
                backgroundColor: "var(--sd-accent-soft)",
                color: "var(--sd-danger)",
              }}
            >
              <AlertCircle size={22} strokeWidth={1.7} />
            </span>
            <div>
              <h2
                className="text-[17px] leading-[22px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                Error loading courses
              </h2>
              <p
                className="mt-1 text-[13.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                We couldn&apos;t load your enrolled internship programs right
                now.
              </p>
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="sd-btn-primary mt-1 h-[38px] px-5 text-[13.5px]"
            >
              Retry
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="sd-card flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
            <span
              className="inline-flex h-11 w-11 items-center justify-center rounded-[14px]"
              style={{
                backgroundColor: "var(--sd-surface-subtle)",
                color: "var(--sd-text-muted)",
              }}
            >
              <BookOpen size={22} strokeWidth={1.6} />
            </span>
            <h2
              className="text-[17px] font-bold"
              style={{ color: "var(--sd-text)" }}
            >
              No enrolled programs yet
            </h2>
            <p
              className="max-w-md text-[13.5px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              Once you are enrolled in an internship batch, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-[18px]">
            {courses.map((course) => {
              const statusStyle = getStatusStyle(course.student_section_status);
              return (
                <article
                  key={course.section_id}
                  className="sd-card overflow-hidden transition-opacity"
                >
                  <div className="flex flex-col lg:min-h-[268px] lg:flex-row">
                    {/* Cover image */}
                    <div
                      className="flex h-[220px] w-full flex-shrink-0 items-center justify-center overflow-hidden p-5 lg:h-auto lg:w-[340px]"
                      style={{ backgroundColor: "var(--sd-surface-subtle)" }}
                    >
                      {course.cover_image ? (
                        <img
                          src={course.cover_image}
                          alt={course.section_name}
                          className="h-full w-full rounded-[12px] object-contain"
                        />
                      ) : (
                        <BookOpen
                          size={44}
                          strokeWidth={1.4}
                          style={{ color: "var(--sd-text-muted)" }}
                        />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex min-w-0 flex-1 flex-col justify-center gap-5 p-6 lg:px-8 lg:py-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-[6px] px-[10px] py-[3px] text-[12px] leading-[18px] font-semibold capitalize"
                          style={{
                            backgroundColor: statusStyle.bg,
                            color: statusStyle.color,
                          }}
                        >
                          <span
                            className="h-[6px] w-[6px] rounded-full"
                            style={{ backgroundColor: statusStyle.color }}
                          />
                          {statusStyle.label}
                        </span>

                        {course.section_code && (
                          <span
                            className="rounded-[6px] px-[9px] py-[3px] text-[12px] leading-[18px]"
                            style={{
                              fontFamily: "var(--sd-font-mono)",
                              backgroundColor: "var(--sd-surface-subtle)",
                              color: "var(--sd-text-muted)",
                              border: "1px solid var(--sd-border)",
                            }}
                          >
                            {course.section_code}
                          </span>
                        )}

                        {course.batch?.name && (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-[6px] px-[10px] py-[3px] text-[12px] leading-[18px] font-semibold"
                            style={{
                              backgroundColor: "var(--sd-purple-soft)",
                              color: "var(--sd-purple-text)",
                            }}
                          >
                            <Layers size={12} strokeWidth={1.8} />
                            {course.batch.name}
                          </span>
                        )}
                      </div>

                      <h2
                        className="text-[24px] leading-[30px] font-bold sm:text-[26px]"
                        style={{ color: "var(--sd-text)" }}
                      >
                        {course.section_name}
                      </h2>

                      <div className="flex flex-wrap gap-2.5">
                        <div
                          className="inline-flex items-center gap-2 rounded-[12px] px-3.5 py-2 text-[13px]"
                          style={{
                            backgroundColor: "var(--sd-blue-tint)",
                            color: "var(--sd-blue-icon)",
                          }}
                        >
                          <Calendar size={15} strokeWidth={1.7} />
                          <span className="font-medium">
                            Start: {formatDate(course.expected_start_date)}
                          </span>
                        </div>

                        <div
                          className="inline-flex items-center gap-2 rounded-[12px] px-3.5 py-2 text-[13px]"
                          style={{
                            backgroundColor: "var(--sd-accent-soft)",
                            color: "var(--sd-accent-text)",
                          }}
                        >
                          <Clock size={15} strokeWidth={1.7} />
                          <span className="font-medium">
                            End: {formatDate(course.expected_end_date)}
                          </span>
                        </div>

                        {course.section_duration > 0 && (
                          <div
                            className="inline-flex items-center gap-2 rounded-[12px] px-3.5 py-2 text-[13px]"
                            style={{
                              backgroundColor: "var(--sd-surface-subtle)",
                              color: "var(--sd-text-secondary)",
                              border: "1px solid var(--sd-border)",
                            }}
                          >
                            <span className="font-medium">
                              Duration: {course.section_duration} days
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/internship-detail/${course.section_id}`)
                          }
                          className="sd-btn-primary h-[40px] px-5 text-[14px]"
                        >
                          <span>Go to Internship Program</span>
                          <ArrowRight size={16} strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Add-on Courses Section */}
        <section className="pt-4" aria-labelledby="sd-addon-courses-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p
                className="text-[11.5px] leading-[17.8px] font-semibold uppercase"
                style={{
                  color: "var(--sd-accent-text)",
                  letterSpacing: "0.92px",
                }}
              >
                Keep learning
              </p>
              <h2
                id="sd-addon-courses-heading"
                className="mt-0.5 text-[22px] leading-[27px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                Add-on Courses
              </h2>
              <p
                className="mt-1 text-[13.5px] leading-[20.9px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Explore extra courses available alongside your internship
                programs.
              </p>
            </div>
            {!isLoadingAddonCourses && !addonCoursesError && (
              <span
                className="text-[13.5px] font-medium"
                style={{ color: "var(--sd-text-muted)" }}
              >
                {totalAddonCount}{" "}
                {totalAddonCount === 1 ? "course" : "courses"} available
              </span>
            )}
          </div>

          {isLoadingAddonCourses ? (
            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="sd-card flex flex-col gap-3 p-4"
                >
                  <div
                    className="aspect-[16/9] w-full animate-pulse rounded-[14px]"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-5 w-2/3 animate-pulse rounded"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                  <div
                    className="h-9 w-full animate-pulse rounded"
                    style={{ backgroundColor: "var(--sd-track)" }}
                  />
                </div>
              ))}
            </div>
          ) : addonCoursesError ? (
            <div
              className="sd-card px-5 py-6 text-[13.5px]"
              style={{ color: "var(--sd-text-muted)" }}
            >
              Add-on courses are temporarily unavailable. You can still access
              your internship programs above.
            </div>
          ) : addonCourses.length > 0 ? (
            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2 xl:grid-cols-3">
              {addonCourses.map((course) => (
                <article
                  key={course.id}
                  className="sd-card group flex flex-col overflow-hidden p-4 transition-opacity"
                >
                  <div
                    className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-[14px]"
                    style={{ backgroundColor: "var(--sd-purple-soft)" }}
                  >
                    {course.cover_image_url ? (
                      <img
                        src={course.cover_image_url}
                        alt={course.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <BookOpen
                        size={36}
                        strokeWidth={1.4}
                        style={{ color: "var(--sd-purple-text)" }}
                      />
                    )}

                    <div
                      className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-[10px] p-1.5"
                      style={{
                        backgroundColor: "var(--sd-surface)",
                        border: "1px solid var(--sd-border)",
                        color: "var(--sd-purple-text)",
                      }}
                    >
                      {course.icon_url ? (
                        <img
                          src={course.icon_url}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <BookOpen size={15} strokeWidth={1.7} />
                      )}
                    </div>

                    <span
                      className="absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11.5px] leading-none font-semibold text-white"
                      style={{ backgroundColor: "rgba(18, 18, 18, 0.72)" }}
                    >
                      {course.videos_count}{" "}
                      {course.videos_count === 1 ? "video" : "videos"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col pt-3.5">
                    <h3
                      className="text-[16px] leading-[22px] font-bold"
                      style={{ color: "var(--sd-text)" }}
                    >
                      {course.name}
                    </h3>
                    <p
                      className="mt-1.5 line-clamp-2 min-h-[39px] text-[13.5px] leading-[19.5px]"
                      style={{ color: "var(--sd-text-muted)" }}
                    >
                      {course.description ||
                        "Build new skills with this additional course."}
                    </p>

                    <div className="mt-auto pt-4">
                      <div className="sd-divider-t flex items-center justify-between gap-3 pt-3.5">
                        <span
                          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium"
                          style={{ color: "var(--sd-text-muted)" }}
                        >
                          <PlayCircle
                            size={15}
                            strokeWidth={1.7}
                            style={{ color: "var(--sd-accent-text)" }}
                          />
                          On-demand lessons
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/addon-course/${course.id}`)}
                          className="sd-btn-primary h-[34px] px-4 text-[13px]"
                        >
                          <span>Open course</span>
                          <ArrowRight size={14} strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div
              className="sd-card flex flex-col items-center justify-center px-6 py-10 text-center"
              style={{ border: "1px dashed var(--sd-border-strong)" }}
            >
              <BookOpen
                size={34}
                strokeWidth={1.4}
                style={{ color: "var(--sd-text-muted)" }}
              />
              <p
                className="mt-3 text-[15px] font-bold"
                style={{ color: "var(--sd-text)" }}
              >
                No add-on courses available
              </p>
              <p
                className="mt-1 text-[13.5px]"
                style={{ color: "var(--sd-text-muted)" }}
              >
                Additional courses will appear here when they are available.
              </p>
            </div>
          )}
        </section>
      </div>
    </StudentPortalShell>
  );
};

export default InternshipProgram;
