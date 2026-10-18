import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  ChevronDown,
  Clock3,
  Play,
  Video,
} from "lucide-react";
import toast from "react-hot-toast";
import VideoPlayer from "../../components/VideoPlayer";
import {
  useCompleteStudentAddonCourseVideoMutation,
  useGetStudentAddonCourseDetailsQuery,
  useStartStudentAddonCourseMutation,
} from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";

const formatDuration = (seconds: number | null) => {
  if (seconds === null) return "Duration unavailable";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes} min`;
};

const AddonCourseDetailsPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const numericCourseId = Number(courseId);
  const validCourseId = Number.isInteger(numericCourseId) && numericCourseId > 0;
  const { data, isLoading, error, refetch } = useGetStudentAddonCourseDetailsQuery(
    { id: numericCourseId },
    { skip: !validCourseId },
  );
  const [startCourse] = useStartStudentAddonCourseMutation();
  const [completeVideo] = useCompleteStudentAddonCourseVideoMutation();
  const [selectedVideoId, setSelectedVideoId] = useState<number | null>(null);
  const [isMobileVideoMenuOpen, setIsMobileVideoMenuOpen] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const startingCourseIdRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [courseId]);

  const courseDetails = data?.data;
  const courseDescription = courseDetails?.course.description ?? "";
  const videos = useMemo(
    () => [...(courseDetails?.videos ?? [])].sort((a, b) => a.priority - b.priority),
    [courseDetails?.videos],
  );
  const selectedVideo = videos.find((video) => video.id === selectedVideoId) ?? null;

  const handleVideoSelection = (videoId: number) => {
    setSelectedVideoId(videoId);
    setIsMobileVideoMenuOpen(false);
  };

  const renderVideoRows = () => videos.map((video, index) => {
    const isSelected = selectedVideo?.id === video.id;
    const isCompleted = video.status === "completed";
    const thumbnailUrl = video.thumbnail_url ?? (video.thumbnail?.startsWith("http") ? video.thumbnail : null);

    return (
      <button
        key={video.id}
        onClick={() => handleVideoSelection(video.id)}
        className={`flex w-full gap-3 p-4 text-left transition hover:bg-primary-50/60 ${isSelected ? "bg-primary-50" : "bg-white"}`}
      >
        <div className="relative h-[68px] w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {thumbnailUrl ? (
            <img src={thumbnailUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 text-gray-400"><Video className="h-6 w-6" /></div>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/10">
            {isCompleted ? <CheckCircle className="h-6 w-6 fill-green-600 text-white" /> : <Play className="h-6 w-6 fill-white text-white drop-shadow" />}
          </span>
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <p className={`line-clamp-2 text-sm font-semibold ${isSelected ? "text-primary-800" : "text-gray-900"}`}>{index + 1}. {video.title}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
            {video.duration != null && (
              <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{formatDuration(video.duration)}</span>
            )}
            {isCompleted && <span className="font-medium text-green-700">Completed</span>}
            {video.is_last_completed && <span className="font-medium text-primary-700">Last watched</span>}
          </div>
        </div>
      </button>
    );
  });

  useEffect(() => {
    if (!videos.length) {
      setSelectedVideoId(null);
      return;
    }

    if (!videos.some((video) => video.id === selectedVideoId)) {
      const lastWatchedVideo =
        videos.find((video) => video.id === courseDetails?.last_completed_video_id) ??
        videos.find((video) => video.is_last_completed);
      const initialVideo = lastWatchedVideo ?? videos.find((video) => video.status !== "completed") ?? videos[0];
      setSelectedVideoId(initialVideo.id);
    }
  }, [videos, selectedVideoId, courseDetails?.last_completed_video_id]);

  const handleVideoStart = async () => {
    if (!user?.id || !courseDetails || courseDetails.progress || startingCourseIdRef.current === numericCourseId) {
      return;
    }

    startingCourseIdRef.current = numericCourseId;
    try {
      await startCourse({ id: numericCourseId }).unwrap();
    } catch {
      startingCourseIdRef.current = null;
      toast.error("Could not start this add-on course. Please try again.");
    }
  };

  const handleVideoComplete = async () => {
    if (!user?.id || !selectedVideo) return;

    try {
      await completeVideo({
        student_id: Number(user.id),
        addon_course_id: numericCourseId,
        addon_course_video_id: selectedVideo.id,
      }).unwrap();
    } catch {
      toast.error("Could not save your video progress. Please try again.");
      throw new Error("Could not save add-on course video progress");
    }
  };

  const completedVideos = courseDetails?.completed_videos ?? 0;
  const totalVideos = courseDetails?.total_videos ?? videos.length;
  const completionPercent = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;

  if (!validCourseId) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">Add-on course not found</h1>
          <button onClick={() => navigate("/internship-program")} className="mt-5 text-sm font-semibold text-primary-700 hover:underline">
            Back to Internship Program
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-6xl animate-pulse space-y-5">
          <div className="h-32 rounded-2xl bg-gray-200" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="aspect-video rounded-2xl bg-gray-200" />
            <div className="h-96 rounded-2xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !courseDetails) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-900">Unable to load this add-on course</h1>
          <p className="mt-2 text-sm text-gray-500">Please check your connection and try again.</p>
          <div className="mt-5 flex justify-center gap-3">
            <button onClick={() => refetch()} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800">Retry</button>
            <button onClick={() => navigate("/internship-program")} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Back to programs</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-primary-700 to-primary-800 px-5 py-6 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <button
            onClick={() => navigate("/internship-program")}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-primary-100 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Internship Program
          </button>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-primary-200"><Video className="h-4 w-4" /> Add-on course</p>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">{courseDetails.course.name}</h1>
              {courseDescription && (
                <>
                  <p className={`mt-2 max-w-2xl text-sm text-primary-100 ${isDescriptionExpanded ? "" : "line-clamp-2"}`}>
                    {courseDescription}
                  </p>
                  {courseDescription.length > 180 && (
                    <button
                      type="button"
                      aria-expanded={isDescriptionExpanded}
                      onClick={() => setIsDescriptionExpanded((expanded) => !expanded)}
                      className="mt-1 text-sm font-semibold text-white underline decoration-white/50 underline-offset-2 hover:decoration-white"
                    >
                      {isDescriptionExpanded ? "Show less" : "Show more"}
                    </button>
                  )}
                </>
              )}
            </div>
            <div className="w-full rounded-xl bg-white/10 p-4 sm:w-64">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-primary-100">Course progress</span>
                <span className="font-semibold">{completedVideos}/{totalVideos}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-orange-400 transition-all" style={{ width: `${completionPercent}%` }} />
              </div>
              <p className="mt-2 text-right text-xs text-primary-100">{completionPercent}% complete</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {selectedVideo ? (
            <>
              <VideoPlayer
                key={`${selectedVideo.id}-${selectedVideo.dyntube_video_id}`}
                videoId={selectedVideo.dyntube_video_id}
                title={selectedVideo.title}
                topicStatus={selectedVideo.status ?? "not_completed"}
                onVideoStart={handleVideoStart}
                onVideoComplete={handleVideoComplete}
              />
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">{selectedVideo.title}</h2>
                    {selectedVideo.description && <p className="mt-2 text-sm leading-6 text-gray-600">{selectedVideo.description}</p>}
                  </div>
                  {selectedVideo.status === "completed" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                      <CheckCircle className="h-4 w-4" /> Completed
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center p-6 text-center text-gray-500">
              <Video className="mb-3 h-10 w-10 text-gray-300" />
              <p className="font-medium text-gray-700">No videos available yet</p>
              <p className="mt-1 text-sm">Videos for this course will appear here.</p>
            </div>
          )}
        </section>

        <aside className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:block">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Course videos</h2>
            <p className="mt-1 text-sm text-gray-500">{videos.length} {videos.length === 1 ? "video" : "videos"}</p>
          </div>
          <div className="max-h-[680px] divide-y divide-gray-100 overflow-y-auto">
            {renderVideoRows()}
          </div>
        </aside>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:hidden">
          <button
            type="button"
            aria-expanded={isMobileVideoMenuOpen}
            onClick={() => setIsMobileVideoMenuOpen((isOpen) => !isOpen)}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <span>
              <span className="block font-semibold text-gray-900">Course videos</span>
              <span className="mt-1 block text-sm text-gray-500">{videos.length} {videos.length === 1 ? "video" : "videos"}</span>
            </span>
            <ChevronDown className={`h-5 w-5 text-gray-500 transition-transform ${isMobileVideoMenuOpen ? "rotate-180" : ""}`} />
          </button>
          {isMobileVideoMenuOpen && (
            <div className="max-h-[60vh] divide-y divide-gray-100 overflow-y-auto border-t border-gray-100">
              {renderVideoRows()}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AddonCourseDetailsPage;
