import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  SkipBack,
  SkipForward,
  ChevronDown,
  ChevronRight,
  Settings,
  Download,
} from "lucide-react";
import { RootState } from "../../store/store";
import { useDynTubePlayer } from "../../hooks/useDynTubePlayer";
import { setCurrentVideo } from "../../store/slices/videoSlice";
import {
  setCurrentCourse,
  setCurrentLesson,
  toggleSection,
} from "../../store/slices/courseSlice";
import {
  getVideoConfig,
  VIDEO_CONSTANTS,
  getQualityOptions,
} from "../../config/videoConfig";
import {
  generateThumbnailUrl,
  isMobileDevice,
  trackVideoEvent,
  logVideoEvent,
} from "../../utils/dyntubeUtils";

const CoursePage = () => {
  const dispatch = useDispatch();
  const config = getVideoConfig();
  const a11ySettings = config.a11y; // Get accessibility settings from config

  // Redux state
  const videoState = useSelector((state: RootState) => state.video);
  const courseState = useSelector((state: RootState) => state.course);
  const { user } = useSelector((state: RootState) => state.auth);

  // Local state for UI
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredCourse, setHoveredCourse] = useState<number | null>(null);
  const [isVideoHovered, setIsVideoHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showPlaybackRateMenu, setShowPlaybackRateMenu] = useState(false);

  // DynTube player hook with configuration
  const currentVideoId = getCurrentVideoIdFromLesson();
  const {
    videoRef,
    videoData,
    streamData,
    isLoading,
    error,
    togglePlayPause,
    seekTo,
    seekBy,
    changeVolume,
    toggleMute,
    changePlaybackRate,
    changeQuality,
    enterFullscreen,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    quality,
    isFullscreen,
    sessionId,
    formatTime,
    getProgress,
  } = useDynTubePlayer(currentVideoId);

  // Get video ID from current lesson
  function getCurrentVideoIdFromLesson() {
    if (!courseState.currentCourse || !courseState.currentLesson) return null;

    for (const section of courseState.currentCourse.sections) {
      const lesson = section.lessons.find(
        (l) => l.id === courseState.currentLesson
      );
      if (lesson && lesson.videoId) {
        return lesson.videoId;
      }
    }
    return null;
  }

  // Mock course data with DynTube video IDs
  const mockCourseData = {
    id: "course-1",
    title: "Web Development Course",
    sections: [
      {
        id: "section1",
        title: "Section 1: Getting Started",
        progress: "0/4",
        duration: "45 min",
        lessons: [
          {
            id: "angular-intro",
            title: "Angular Introduction",
            duration: "15 min",
            completed: false,
            hasMaterials: true,
            videoId: "TYUsx2lZEmvK5V19roIhg", // Your actual DynTube video ID
          },
          {
            id: "html-basics",
            title: "HTML Basics",
            duration: "12 min",
            completed: false,
            hasMaterials: false,
            videoId: "TYUsx2lZEmvK5V19roIhg", // Same video for demo, replace with different IDs
          },
          {
            id: "css-styling",
            title: "CSS Styling",
            duration: "10 min",
            completed: false,
            hasMaterials: false,
            videoId: "TYUsx2lZEmvK5V19roIhg", // Replace with your other video IDs
          },
          {
            id: "javascript-intro",
            title: "JavaScript Introduction",
            duration: "8 min",
            completed: false,
            hasMaterials: true,
            videoId: "TYUsx2lZEmvK5V19roIhg", // Replace with your other video IDs
          },
        ],
      },
      {
        id: "section2",
        title: "Section 2: Advanced Topics",
        progress: "0/2",
        duration: "30 min",
        lessons: [
          {
            id: "advanced-angular",
            title: "Advanced Angular Concepts",
            duration: "20 min",
            completed: false,
            hasMaterials: true,
            videoId: "TYUsx2lZEmvK5V19roIhg", // Replace when you upload more videos
          },
          {
            id: "deployment",
            title: "Deployment Strategies",
            duration: "10 min",
            completed: false,
            hasMaterials: false,
            videoId: "TYUsx2lZEmvK5V19roIhg", // Replace when you upload more videos
          },
        ],
      },
    ],
  };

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

  // Initialize course and first lesson
  useEffect(() => {
    dispatch(setCurrentCourse(mockCourseData));
    if (mockCourseData.sections[0]?.lessons[0]) {
      dispatch(setCurrentLesson(mockCourseData.sections[0].lessons[0].id));

      // Track course start
      if (sessionId) {
        trackVideoEvent(
          "VIDEO_PLAY",
          mockCourseData.sections[0].lessons[0].videoId || "",
          sessionId,
          {
            courseId: mockCourseData.id,
            lessonId: mockCourseData.sections[0].lessons[0].id,
          }
        );
      }
    }
  }, [dispatch, sessionId]);

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Update video when lesson changes
  useEffect(() => {
    if (currentVideoId) {
      dispatch(setCurrentVideo(currentVideoId));

      // Track lesson change
      logVideoEvent("LESSON_CHANGE", {
        courseId: courseState.currentCourse?.id,
        lessonId: courseState.currentLesson,
        videoId: currentVideoId,
      });
    }
  }, [
    currentVideoId,
    dispatch,
    courseState.currentCourse?.id,
    courseState.currentLesson,
  ]);

  const handleSectionToggle = (sectionId: string) => {
    dispatch(toggleSection(sectionId));

    logVideoEvent("SECTION_TOGGLE", {
      sectionId,
      expanded: !courseState.expandedSections.includes(sectionId),
    });
  };

  const selectLesson = (lessonId: string) => {
    const previousLesson = courseState.currentLesson;
    dispatch(setCurrentLesson(lessonId));

    // Track lesson selection
    if (sessionId) {
      trackVideoEvent("VIDEO_PAUSE", currentVideoId || "", sessionId, {
        reason: "lesson_change",
        fromLesson: previousLesson,
        toLesson: lessonId,
      });
    }

    logVideoEvent("LESSON_SELECT", {
      fromLesson: previousLesson,
      toLesson: lessonId,
      courseId: courseState.currentCourse?.id,
    });
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !duration) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickTime = (clickX / width) * duration;

    seekTo(clickTime);

    // Track manual seek
    if (sessionId) {
      trackVideoEvent("VIDEO_SEEK", currentVideoId || "", sessionId, {
        seekFrom: currentTime,
        seekTo: clickTime,
        method: "progress_bar_click",
      });
    }
  };

  const handleQualityChange = (newQuality: string) => {
    changeQuality(newQuality);
    setShowQualityMenu(false);

    logVideoEvent("QUALITY_MANUAL_CHANGE", {
      videoId: currentVideoId,
      from: quality,
      to: newQuality,
    });
  };

  const handlePlaybackRateChange = (rate: number) => {
    changePlaybackRate(rate);
    setShowPlaybackRateMenu(false);

    logVideoEvent("PLAYBACK_RATE_MANUAL_CHANGE", {
      videoId: currentVideoId,
      from: playbackRate,
      to: rate,
    });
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

  // Animation helper that respects configuration
  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion || !a11ySettings.focusIndicators) {
      return baseClasses;
    }
    return `${baseClasses} ${animatedClasses}`;
  };

  // Get available qualities from configuration
  const availableQualities = getQualityOptions();
  const isMobile = isMobileDevice();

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
            {courseState.currentCourse?.title || "Digital Marketing"}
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
            {/* Video Element */}
            {streamData ? (
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                poster={
                  videoData?.thumbnailUrl ||
                  (currentVideoId
                    ? generateThumbnailUrl(currentVideoId)
                    : undefined)
                }
                controls={false}
                playsInline
                preload={config.player.preloadStrategy}
                autoPlay={config.player.autoPlay}
              />
            ) : (
              /* Fallback/Loading */
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
                {isLoading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                    <div className="text-white text-lg">Loading video...</div>
                    {config.debug.enabled && (
                      <div className="text-gray-400 text-sm">
                        Video ID: {currentVideoId} | Quality: {quality}
                      </div>
                    )}
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center space-y-4 text-center p-4">
                    <div className="text-red-400 text-lg">⚠️ Video Error</div>
                    <div className="text-gray-300 text-sm max-w-md">
                      {error}
                    </div>
                    <button
                      onClick={() => window.location.reload()}
                      className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-400 text-lg">
                    Select a lesson to start
                  </div>
                )}
              </div>
            )}

            {/* Play Button Overlay */}
            {!isPlaying && streamData && !isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={togglePlayPause}
                  disabled={isLoading}
                  className={`
                    bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-6
                    ${getAnimationClasses(
                      "transition-all duration-300",
                      "hover:scale-110 active:scale-95"
                    )}
                    ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
                  `}
                  aria-label="Play video"
                >
                  <Play size={48} className="text-white ml-2" />
                </button>
              </div>
            )}

            {/* Video Title Overlay */}
            {videoData && (
              <div
                className={`
                absolute top-4 left-4 bg-black bg-opacity-50 rounded p-3 max-w-md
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
                <h2 className="text-white font-bold text-lg truncate">
                  {videoData.title}
                </h2>
                {videoData.description && (
                  <p className="text-gray-300 text-sm line-clamp-2 mt-1">
                    {videoData.description}
                  </p>
                )}
                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                  <span>Duration: {formatTime(duration)}</span>
                  <span>Quality: {quality}</span>
                  {config.debug.enabled && <span>ID: {videoData.id}</span>}
                </div>
              </div>
            )}

            {/* Video Controls */}
            {streamData && (
              <div
                className={`
                absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-4
                ${getAnimationClasses(
                  "transition-all duration-500",
                  `transform ${
                    isVideoHovered || !isPlaying
                      ? "translate-y-0 opacity-100"
                      : "translate-y-2 opacity-80"
                  }`
                )}
              `}
              >
                {/* Progress Bar */}
                <div className="mb-4">
                  <div
                    className="w-full bg-gray-600 rounded-full h-2 cursor-pointer overflow-hidden group"
                    onClick={handleProgressClick}
                    role="slider"
                    aria-label="Video progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={getProgress()}
                  >
                    <div
                      className={`
                        bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full
                        ${getAnimationClasses(
                          "transition-all duration-300",
                          "group-hover:from-indigo-400 group-hover:to-purple-400"
                        )}
                      `}
                      style={{ width: `${getProgress()}%` }}
                    ></div>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Skip Back */}
                    <button
                      onClick={() => seekBy(-VIDEO_CONSTANTS.player.seekStep)}
                      className={`
                      text-white hover:text-gray-300
                      ${getAnimationClasses(
                        "transition-all duration-200",
                        "hover:scale-110 active:scale-95"
                      )}
                    `}
                      aria-label={`Skip back ${VIDEO_CONSTANTS.player.seekStep} seconds`}
                      title={`Skip back ${VIDEO_CONSTANTS.player.seekStep}s`}
                    >
                      <SkipBack size={20} />
                    </button>

                    {/* Play/Pause */}
                    <button
                      onClick={togglePlayPause}
                      disabled={isLoading}
                      className={`
                      text-white hover:text-gray-300 disabled:opacity-50
                      ${getAnimationClasses(
                        "transition-all duration-200",
                        "hover:scale-110 active:scale-95"
                      )}
                    `}
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                    </button>

                    {/* Skip Forward */}
                    <button
                      onClick={() => seekBy(VIDEO_CONSTANTS.player.seekStep)}
                      className={`
                      text-white hover:text-gray-300
                      ${getAnimationClasses(
                        "transition-all duration-200",
                        "hover:scale-110 active:scale-95"
                      )}
                    `}
                      aria-label={`Skip forward ${VIDEO_CONSTANTS.player.seekStep} seconds`}
                      title={`Skip forward ${VIDEO_CONSTANTS.player.seekStep}s`}
                    >
                      <SkipForward size={20} />
                    </button>

                    {/* Time Display */}
                    <span className="text-white text-sm font-mono min-w-24">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    {/* Volume Control */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={toggleMute}
                        className={`
                        text-white hover:text-gray-300
                        ${getAnimationClasses(
                          "transition-all duration-200",
                          "hover:scale-110 active:scale-95"
                        )}
                      `}
                        aria-label={isMuted ? "Unmute" : "Mute"}
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX size={20} />
                        ) : (
                          <Volume2 size={20} />
                        )}
                      </button>
                      {!isMobile && (
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => changeVolume(Number(e.target.value))}
                          className="w-20 accent-white"
                          aria-label="Volume"
                        />
                      )}
                    </div>

                    {/* Playback Rate */}
                    <div className="relative">
                      <button
                        onClick={() =>
                          setShowPlaybackRateMenu(!showPlaybackRateMenu)
                        }
                        className={`
                        text-white hover:text-gray-300 text-sm font-medium min-w-8
                        ${getAnimationClasses(
                          "transition-all duration-200",
                          "hover:scale-110 active:scale-95"
                        )}
                      `}
                        aria-label="Playback speed"
                      >
                        {playbackRate}x
                      </button>

                      {showPlaybackRateMenu && (
                        <div className="absolute bottom-full right-0 mb-2 bg-black bg-opacity-90 rounded-lg p-2 min-w-20">
                          {VIDEO_CONSTANTS.playbackRates.map((rate) => (
                            <button
                              key={rate}
                              onClick={() => handlePlaybackRateChange(rate)}
                              className={`
                                block w-full text-left px-3 py-1 text-white text-sm rounded
                                ${getAnimationClasses(
                                  "hover:bg-white hover:bg-opacity-20",
                                  "hover:scale-105"
                                )}
                                ${playbackRate === rate ? "bg-indigo-600" : ""}
                              `}
                            >
                              {rate}x
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Quality Settings */}
                    <div className="relative">
                      <button
                        onClick={() => setShowQualityMenu(!showQualityMenu)}
                        className={`
                        text-white hover:text-gray-300
                        ${getAnimationClasses(
                          "transition-all duration-200",
                          "hover:scale-110 active:scale-95"
                        )}
                      `}
                        aria-label="Video quality"
                        title="Quality settings"
                      >
                        <Settings size={20} />
                      </button>

                      {showQualityMenu && streamData?.qualities && (
                        <div className="absolute bottom-full right-0 mb-2 bg-black bg-opacity-90 rounded-lg p-2 min-w-32">
                          <div className="text-gray-400 text-xs px-3 py-1 border-b border-gray-600 mb-1">
                            Quality
                          </div>
                          {availableQualities.map((qualityOption) => (
                            <button
                              key={qualityOption.value}
                              onClick={() =>
                                handleQualityChange(qualityOption.value)
                              }
                              className={`
                                block w-full text-left px-3 py-1 text-white text-sm rounded
                                ${getAnimationClasses(
                                  "hover:bg-white hover:bg-opacity-20",
                                  "hover:scale-105"
                                )}
                                ${
                                  quality === qualityOption.value
                                    ? "bg-indigo-600"
                                    : ""
                                }
                              `}
                            >
                              {qualityOption.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Fullscreen */}
                    <button
                      onClick={enterFullscreen}
                      className={`
                      text-white hover:text-gray-300
                      ${getAnimationClasses(
                        "transition-all duration-200",
                        "hover:scale-110 active:scale-95"
                      )}
                    `}
                      aria-label="Enter fullscreen"
                      title="Fullscreen"
                    >
                      <Maximize size={20} />
                    </button>
                  </div>
                </div>

                {/* Keyboard Shortcuts Info */}
                {a11ySettings.keyboardShortcuts && config.debug.enabled && (
                  <div className="mt-2 text-xs text-gray-400 text-center">
                    Space: Play/Pause | ← →: Seek | ↑ ↓: Volume | F: Fullscreen
                    | M: Mute
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Video Info Section */}
          {videoData && (
            <div className="mt-4 bg-white rounded-lg p-4 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {videoData.title}
              </h3>
              <p className="text-gray-600 text-sm mb-3">
                {videoData.description}
              </p>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>Duration: {formatTime(videoData.duration)}</span>
                  <span>Quality: {quality}</span>
                  {videoData.fileSize && (
                    <span>
                      Size: {(videoData.fileSize / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  {courseState.progress[courseState.currentLesson || ""] && (
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className={`
                            bg-indigo-500 h-2 rounded-full transition-all duration-300
                            ${getAnimationClasses("", "animate-pulse")}
                          `}
                          style={{
                            width: `${
                              courseState.progress[
                                courseState.currentLesson || ""
                              ]
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 font-medium">
                        {Math.round(
                          courseState.progress[
                            courseState.currentLesson || ""
                          ] || 0
                        )}
                        %
                      </span>
                    </div>
                  )}
                  {config.debug.enabled && sessionId && (
                    <span className="text-xs text-gray-400 font-mono">
                      Session: {sessionId.slice(-8)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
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
              <div className="flex items-center justify-between mb-2">
                <h3
                  className={`
                  font-semibold text-gray-900
                  ${getAnimationClasses("", "animate-fadeIn")}
                `}
                  style={{ animationDelay: "500ms" }}
                >
                  Course content
                </h3>
                {courseState.currentCourse && (
                  <div className="text-sm text-gray-500">
                    {courseState.currentCourse.sections.reduce(
                      (acc, section) => acc + section.lessons.length,
                      0
                    )}{" "}
                    lessons
                  </div>
                )}
              </div>

              {/* Course Progress Summary */}
              {courseState.currentCourse && (
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <div className="flex-1 bg-gray-200 rounded-full h-1">
                    <div
                      className="bg-green-500 h-1 rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          Object.keys(courseState.progress).length > 0
                            ? (Object.values(courseState.progress).reduce(
                                (a, b) => a + b,
                                0
                              ) /
                                (courseState.currentCourse.sections.reduce(
                                  (acc, section) =>
                                    acc + section.lessons.length,
                                  0
                                ) *
                                  100)) *
                              100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <span>Overall Progress</span>
                </div>
              )}
            </div>

            {/* Course Sections */}
            <div className="max-h-96 overflow-y-auto">
              {courseState.currentCourse?.sections.map(
                (section, sectionIndex) => (
                  <div
                    key={section.id}
                    className="border-b border-gray-100 last:border-b-0"
                  >
                    {/* Section Header */}
                    <button
                      onClick={() => handleSectionToggle(section.id)}
                      className={`
                      w-full p-4 flex items-center justify-between text-left
                      ${getAnimationClasses(
                        "transition-colors duration-200 hover:bg-gray-50 focus:bg-gray-50",
                        "hover:scale-[1.02] hover:translate-x-1"
                      )}
                      ${
                        a11ySettings.focusIndicators
                          ? "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-inset"
                          : ""
                      }
                    `}
                      style={{
                        transitionDelay: prefersReducedMotion
                          ? "0ms"
                          : `${600 + sectionIndex * 100}ms`,
                      }}
                      aria-expanded={courseState.expandedSections.includes(
                        section.id
                      )}
                      aria-controls={`section-${section.id}-content`}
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
                          {courseState.expandedSections.includes(section.id) ? (
                            <ChevronDown size={16} className="text-gray-400" />
                          ) : (
                            <ChevronRight size={16} className="text-gray-400" />
                          )}
                        </div>
                        <div>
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
                    {courseState.expandedSections.includes(section.id) && (
                      <div
                        id={`section-${section.id}-content`}
                        className={`
                      pb-2
                      ${getAnimationClasses("", "animate-slideDown")}
                    `}
                      >
                        {section.lessons.map((lesson, lessonIndex) => {
                          const lessonProgress =
                            courseState.progress[lesson.id] || 0;
                          const isCurrentLesson =
                            courseState.currentLesson === lesson.id;

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => selectLesson(lesson.id)}
                              className={`
                              w-full p-3 pl-12 flex items-center space-x-3 text-left group
                              ${getAnimationClasses(
                                "transition-all duration-200 hover:bg-gray-50 focus:bg-gray-50",
                                "hover:scale-[1.02] hover:translate-x-1"
                              )}
                              ${
                                isCurrentLesson
                                  ? "bg-indigo-50 border-r-2 border-indigo-600"
                                  : ""
                              }
                              ${
                                a11ySettings.focusIndicators
                                  ? "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-inset"
                                  : ""
                              }
                            `}
                              style={{
                                transitionDelay: prefersReducedMotion
                                  ? "0ms"
                                  : `${lessonIndex * 50}ms`,
                              }}
                              aria-current={
                                isCurrentLesson ? "page" : undefined
                              }
                            >
                              {/* Lesson Thumbnail */}
                              <div
                                className={`
                              relative w-12 h-8 bg-gray-800 rounded flex items-center justify-center overflow-hidden
                              ${getAnimationClasses(
                                "transition-all duration-200",
                                "hover:bg-gray-700 group-hover:scale-105"
                              )}
                            `}
                              >
                                {lesson.videoId && (
                                  <img
                                    src={generateThumbnailUrl(lesson.videoId)}
                                    alt={`${lesson.title} thumbnail`}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    onError={(e) => {
                                      // Fallback to play icon if thumbnail fails
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />
                                )}
                                <Play
                                  size={12}
                                  className="text-white absolute"
                                />

                                {lesson.completed && (
                                  <div
                                    className={`
                                  absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center
                                  ${getAnimationClasses("", "animate-bounce")}
                                `}
                                    title="Completed"
                                  >
                                    <span className="text-white text-xs">
                                      ✓
                                    </span>
                                  </div>
                                )}

                                {/* Progress indicator */}
                                {lessonProgress > 0 && lessonProgress < 100 && (
                                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600">
                                    <div
                                      className={`
                                      h-full bg-indigo-500 transition-all duration-300
                                      ${getAnimationClasses(
                                        "",
                                        "animate-pulse"
                                      )}
                                    `}
                                      style={{ width: `${lessonProgress}%` }}
                                    />
                                  </div>
                                )}
                              </div>

                              {/* Lesson Info */}
                              <div className="flex-1">
                                <h5
                                  className={`
                                text-sm font-medium
                                ${
                                  isCurrentLesson
                                    ? "text-indigo-700"
                                    : "text-gray-900"
                                }
                                ${getAnimationClasses(
                                  "transition-colors duration-200",
                                  "group-hover:text-indigo-600"
                                )}
                              `}
                                >
                                  {lesson.title}
                                </h5>
                                <div className="flex items-center space-x-2 mt-1">
                                  <p className="text-xs text-gray-500">
                                    {lesson.duration}
                                  </p>
                                  {lessonProgress > 0 && (
                                    <span className="text-xs text-indigo-600 font-medium">
                                      {Math.round(lessonProgress)}%
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Materials Button */}
                              {lesson.hasMaterials && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Handle materials download
                                    logVideoEvent("MATERIALS_DOWNLOAD", {
                                      lessonId: lesson.id,
                                      videoId: lesson.videoId,
                                    });
                                  }}
                                  className={`
                                px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium
                                ${getAnimationClasses(
                                  "transition-all duration-200 hover:bg-yellow-200 focus:bg-yellow-200",
                                  "hover:scale-105"
                                )}
                                ${
                                  a11ySettings.focusIndicators
                                    ? "focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                    : ""
                                }
                              `}
                                  title="Download lesson materials"
                                  aria-label={`Download materials for ${lesson.title}`}
                                >
                                  <Download size={12} className="inline mr-1" />
                                  Materials
                                </button>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )
              )}

              {/* Empty State */}
              {!courseState.currentCourse?.sections.length && (
                <div className="p-8 text-center text-gray-500">
                  <div className="text-4xl mb-2">📚</div>
                  <p className="text-sm">No course content available</p>
                </div>
              )}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  ${
                    a11ySettings.focusIndicators
                      ? "focus-within:ring-2 focus-within:ring-indigo-500 rounded-lg"
                      : ""
                  }
                `}
                style={{
                  transitionDelay: prefersReducedMotion
                    ? "0ms"
                    : `${800 + index * 100}ms`,
                }}
                onMouseEnter={() => setHoveredCourse(course.id)}
                onMouseLeave={() => setHoveredCourse(null)}
                role="button"
                tabIndex={0}
                aria-label={`View course: ${course.title}`}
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
              ${
                a11ySettings.focusIndicators
                  ? "focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded"
                  : ""
              }
            `}
              onClick={() => {
                logVideoEvent("VIEW_ALL_COURSES", {
                  fromPage: "course_page",
                  currentCourse: courseState.currentCourse?.id,
                });
              }}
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
