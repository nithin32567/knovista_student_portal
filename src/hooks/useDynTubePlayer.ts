// hooks/useDynTubePlayer.ts
import { useEffect, useCallback, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store/store";
import {
  setPlaying,
  setCurrentTime,
  setDuration,
  setVolume,
  setLoading,
  setError,
  setFullscreen,
  toggleMute,
  setPlaybackRate,
  setQuality,
  setCurrentVideo,
} from "../store/slices/videoSlice";
import {
  useGetVideoQuery,
  useGetVideoStreamQuery,
  useCreatePlaybackSessionMutation,
  useUpdatePlaybackSessionMutation,
  useGetPlaybackSessionQuery,
} from "../store/api/dyntubeApi";
import {
  setLessonProgress,
  markLessonComplete,
} from "../store/slices/courseSlice";
import {
  getVideoConfig,
  VIDEO_CONSTANTS,
  getVideoErrorMessage,
} from "../config/videoConfig";
import {
  trackVideoEvent,
  logVideoEvent,
  calculateWatchPercentage,
  shouldMarkAsComplete,
  getDeviceInfo,
  handleVideoKeyboardEvent,
  isRetriableError,
  getRetryConfig,
  formatVideoDuration,
  estimateBandwidth,
  getBestQualityForBandwidth,
  findActiveSubtitle,
  parseVTTSubtitles,
} from "../utils/dyntubeUtils";

export interface DynTubePlayerOptions {
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  preload?: "none" | "metadata" | "auto";
  poster?: string;
  crossOrigin?: "anonymous" | "use-credentials";
  playsinline?: boolean;
}

export interface DynTubePlayerState {
  // Video element ref
  videoRef: React.RefObject<HTMLVideoElement>;

  // Data from API
  videoData?: any;
  streamData?: any;
  playbackSession?: any;
  subtitles?: any[];

  // Loading and error states
  isLoading: boolean;
  error: string | null;

  // Player state
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  quality: string;
  isFullscreen: boolean;
  isBuffering: boolean;
  canPlay: boolean;
  ended: boolean;

  // Advanced features
  activeSubtitle?: { start: number; end: number; text: string };
  currentChapter?: { id: string; title: string; startTime: number };
  networkQuality: "slow" | "medium" | "fast";
  estimatedBandwidth: number;

  // Session info
  sessionId: string | null;

  // Configuration
  config: ReturnType<typeof getVideoConfig>;
}

export interface DynTubePlayerControls {
  // Basic controls
  play: () => Promise<void>;
  pause: () => void;
  togglePlayPause: () => Promise<void>;
  stop: () => void;

  // Seeking
  seekTo: (time: number) => void;
  seekBy: (seconds: number) => void;
  seekToPercentage: (percentage: number) => void;

  // Volume
  changeVolume: (volume: number) => void;
  toggleMute: () => void;

  // Playback
  changePlaybackRate: (rate: number) => void;
  changeQuality: (quality: string) => void;

  // Screen
  enterFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
  toggleFullscreen: () => Promise<void>;
  enterPictureInPicture: () => Promise<void>;
  exitPictureInPicture: () => Promise<void>;

  // Subtitles
  toggleSubtitles: () => void;
  changeSubtitleLanguage: (language: string) => void;

  // Advanced
  captureFrame: () => string | null;
  downloadVideo: () => void;
  shareVideo: (options?: ShareData) => Promise<void>;

  // Utility functions
  formatTime: (seconds: number) => string;
  getProgress: () => number;
  getRemainingTime: () => number;
  getBufferedRanges: () => TimeRanges | null;
  getCurrentChapter: () => any;

  // Debug helpers
  getVideoDebugInfo: () => any;
  getNetworkStats: () => any;
  forceQualityChange: (quality: string) => void;
}

export const useDynTubePlayer = (
  videoId: string | null,
  options: DynTubePlayerOptions = {}
): DynTubePlayerState & DynTubePlayerControls => {
  const dispatch = useDispatch();
  const config = getVideoConfig();

  // Refs
  const videoRef = useRef<any>(null);
  const progressUpdateRef = useRef<NodeJS.Timeout>(null);
  const retryCountRef = useRef(0);
  const sessionIdRef = useRef<string | null>(null);
  const lastUpdateTimeRef = useRef(0);
  const bufferCheckRef = useRef<NodeJS.Timeout>(null);
  const qualityChangeTimeoutRef = useRef<NodeJS.Timeout>(null);
  const bandwidthEstimateRef = useRef(5000000); // 5 Mbps default

  // Local state for advanced features
  const [isBuffering, setIsBuffering] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  const [ended, setEnded] = useState(false);
  const [activeSubtitle, setActiveSubtitle] = useState<{
    start: number;
    end: number;
    text: string;
  }>();
  const [currentChapter, setCurrentChapter] = useState<any>();
  console.log(setCurrentChapter);
  const [networkQuality, setNetworkQuality] = useState<
    "slow" | "medium" | "fast"
  >("medium");
  const [estimatedBandwidth, setEstimatedBandwidth] = useState(5000000);
  const [parsedSubtitles, setParsedSubtitles] = useState<any[]>([]);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(false);
  const [selectedSubtitleLanguage, setSelectedSubtitleLanguage] =
    useState("en");

  // Redux state
  const videoState = useSelector((state: RootState) => state.video);
  const { user } = useSelector((state: RootState) => state.auth);
  const { currentLesson } = useSelector((state: RootState) => state.course);

  // DynTube API hooks with configuration
  const {
    data: videoData,
    isLoading: videoLoading,
    error: videoError,
  } = useGetVideoQuery(videoId || "", {
    skip: !videoId,
    refetchOnMountOrArgChange: true,
  });

  const {
    data: streamData,
    isLoading: streamLoading,
    error: streamError,
  } = useGetVideoStreamQuery(
    { videoId: videoId || "", quality: videoState.quality },
    { skip: !videoId }
  );

  const { data: playbackSession } = useGetPlaybackSessionQuery(
    { videoId: videoId || "", userId: user?.id || ("" as any) },
    { skip: !videoId || !user?.id }
  );

  // Get subtitles from video data instead of separate query
  const subtitles = videoData?.subtitles || [];

  const [createPlaybackSession] = useCreatePlaybackSessionMutation();
  const [updatePlaybackSession] = useUpdatePlaybackSessionMutation();

  // Network quality estimation
  useEffect(() => {
    const updateNetworkQuality = async () => {
      try {
        const bandwidth = await estimateBandwidth();
        setEstimatedBandwidth(bandwidth);
        bandwidthEstimateRef.current = bandwidth;

        if (bandwidth < 1000000) {
          // < 1 Mbps
          setNetworkQuality("slow");
        } else if (bandwidth < 5000000) {
          // < 5 Mbps
          setNetworkQuality("medium");
        } else {
          setNetworkQuality("fast");
        }

        // Auto-adjust quality based on bandwidth if enabled
        if (config.quality.adaptiveBitrate && streamData?.qualities) {
          const bestQuality = getBestQualityForBandwidth(
            streamData.qualities,
            bandwidth
          );
          if (bestQuality.label !== videoState.quality) {
            logVideoEvent("AUTO_QUALITY_CHANGE", {
              videoId,
              from: videoState.quality,
              to: bestQuality.label,
              bandwidth,
              reason: "bandwidth_adaptation",
            });

            // Debounce quality changes
            if (qualityChangeTimeoutRef.current) {
              clearTimeout(qualityChangeTimeoutRef.current);
            }

            qualityChangeTimeoutRef.current = setTimeout(() => {
              dispatch(setQuality(bestQuality.label));
            }, config.quality.qualityChangeDelay || 2000);
          }
        }
      } catch (error) {
        logVideoEvent("BANDWIDTH_ESTIMATION_ERROR", { videoId, error });
      }
    };

    // Initial estimation
    updateNetworkQuality();

    // Periodic updates
    const interval = setInterval(updateNetworkQuality, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [videoId, streamData, config.quality, videoState.quality, dispatch]);

  // Parse subtitles when data changes
  useEffect(() => {
    if (subtitles && subtitles.length > 0) {
      Promise.all(
        subtitles.map(async (subtitle) => {
          try {
            const response = await fetch(subtitle.url);
            const content = await response.text();
            const parsed = parseVTTSubtitles(content);
            return {
              ...subtitle,
              cues: parsed,
            };
          } catch (error) {
            logVideoEvent("SUBTITLE_PARSE_ERROR", {
              videoId,
              language: subtitle.language,
              error,
            });
            return null;
          }
        })
      ).then((results) => {
        setParsedSubtitles(results.filter(Boolean));
      });
    }
  }, [subtitles, videoId]);

  // Update active subtitle
  useEffect(() => {
    if (
      parsedSubtitles.length > 0 &&
      subtitlesEnabled &&
      videoState.currentTime
    ) {
      const activeSubtitleTrack = parsedSubtitles.find(
        (track) => track.language === selectedSubtitleLanguage
      );

      if (activeSubtitleTrack) {
        const activeCue = findActiveSubtitle(
          activeSubtitleTrack.cues,
          videoState.currentTime
        );
        setActiveSubtitle(activeCue);
      }
    } else {
      setActiveSubtitle(undefined);
    }
  }, [
    parsedSubtitles,
    subtitlesEnabled,
    selectedSubtitleLanguage,
    videoState.currentTime,
  ]);

  // Error handling with retry logic
  const handleError = useCallback(
    (error: any, context: string) => {
      const errorMessage = getVideoErrorMessage(error);

      logVideoEvent("ERROR", { context, error: errorMessage, videoId });

      if (
        isRetriableError(error) &&
        retryCountRef.current < config.network.maxRetries
      ) {
        const retryConfig = getRetryConfig(retryCountRef.current);

        if (retryConfig.shouldRetry) {
          setTimeout(() => {
            retryCountRef.current++;
            logVideoEvent("RETRY", { attempt: retryCountRef.current, context });
          }, retryConfig.delay);
          return;
        }
      }

      dispatch(setError(errorMessage));
      trackVideoEvent(
        "VIDEO_ERROR",
        videoId || "",
        sessionIdRef.current || "",
        { context, error: errorMessage }
      );
    },
    [dispatch, videoId, config.network.maxRetries]
  );

  // Initialize video player with configuration
  useEffect(() => {
    if (!videoRef.current || !streamData) return;

    const video = videoRef.current;
    video.src = streamData.streamUrl;

    // Apply configuration settings
    video.preload = options.preload || config.player.preloadStrategy;
    video.autoplay = options.autoPlay ?? config.player.autoPlay;
    video.muted = options.muted ?? false;
    video.loop = options.loop ?? false;
    video.controls = options.controls ?? false;
    video.playsInline = options.playsinline ?? true;
    video.crossOrigin = options.crossOrigin ?? "anonymous";
    video.volume = videoState.volume / 100;
    video.playbackRate = videoState.playbackRate;

    if (options.poster) {
      video.poster = options.poster;
    }

    // Set up event listeners
    const handleLoadedMetadata = () => {
      dispatch(setDuration(video.duration));
      dispatch(setLoading(false));
      setCanPlay(true);

      logVideoEvent("LOADED", {
        videoId,
        duration: video.duration,
        quality: videoState.quality,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
      });

      // Resume from last position if available and enabled
      if (
        playbackSession &&
        playbackSession.currentTime > 0 &&
        config.course.resumeOnLogin
      ) {
        video.currentTime = playbackSession.currentTime;
        dispatch(setCurrentTime(playbackSession.currentTime));

        logVideoEvent("RESUMED", {
          videoId,
          resumeTime: playbackSession.currentTime,
        });
      }

      // Track video loaded event
      trackVideoEvent("VIDEO_PLAY", videoId || "", sessionIdRef.current || "", {
        quality: videoState.quality,
        deviceInfo: getDeviceInfo(),
        videoMetadata: {
          width: video.videoWidth,
          height: video.videoHeight,
          duration: video.duration,
        },
      });
    };

    const handleTimeUpdate = () => {
      const currentTime = video.currentTime;
      const duration = video.duration;

      dispatch(setCurrentTime(currentTime));

      // Throttle updates to avoid excessive dispatches
      const now = Date.now();
      if (now - lastUpdateTimeRef.current > 1000) {
        // Update every second
        lastUpdateTimeRef.current = now;

        // Update lesson progress using configuration
        if (currentLesson && duration > 0) {
          const progress = calculateWatchPercentage(currentTime, duration);
          dispatch(setLessonProgress({ lessonId: currentLesson, progress }));

          // Mark as complete based on configuration threshold
          if (
            config.course.markCompleteOnFinish &&
            shouldMarkAsComplete(currentTime, duration)
          ) {
            dispatch(markLessonComplete(currentLesson));

            trackVideoEvent(
              "VIDEO_COMPLETE",
              videoId || "",
              sessionIdRef.current || "",
              {
                watchPercentage: progress,
                totalTime: currentTime,
              }
            );

            logVideoEvent("COMPLETED", {
              videoId,
              lessonId: currentLesson,
              progress,
            });
          }
        }
      }
    };

    const handlePlay = () => {
      dispatch(setPlaying(true));
      setEnded(false);
      trackVideoEvent("VIDEO_PLAY", videoId || "", sessionIdRef.current || "");
      logVideoEvent("PLAY", { videoId, currentTime: video.currentTime });
    };

    const handlePause = () => {
      dispatch(setPlaying(false));
      trackVideoEvent("VIDEO_PAUSE", videoId || "", sessionIdRef.current || "");
      logVideoEvent("PAUSE", { videoId, currentTime: video.currentTime });
    };

    const handleEnded = () => {
      dispatch(setPlaying(false));
      setEnded(true);
      trackVideoEvent(
        "VIDEO_COMPLETE",
        videoId || "",
        sessionIdRef.current || ""
      );
      logVideoEvent("ENDED", { videoId, currentTime: video.currentTime });
    };

    const handleVolumeChange = () => {
      dispatch(setVolume(video.volume * 100));
      trackVideoEvent(
        "VOLUME_CHANGE",
        videoId || "",
        sessionIdRef.current || "",
        {
          volume: video.volume * 100,
          muted: video.muted,
        }
      );
    };

    const handleRateChange = () => {
      dispatch(setPlaybackRate(video.playbackRate));
      trackVideoEvent(
        "PLAYBACK_RATE_CHANGE",
        videoId || "",
        sessionIdRef.current || "",
        {
          rate: video.playbackRate,
        }
      );
      logVideoEvent("PLAYBACK_RATE_CHANGE", {
        videoId,
        rate: video.playbackRate,
      });
    };

    const handleError = (event: Event) => {
      const error = (event.target as HTMLVideoElement).error;
      const errorMessage = error
        ? `Video Error: ${error.message} (Code: ${error.code})`
        : "Video playback error";

      dispatch(setError(errorMessage));
      dispatch(setLoading(false));
      setCanPlay(false);

      trackVideoEvent(
        "VIDEO_ERROR",
        videoId || "",
        sessionIdRef.current || "",
        {
          errorCode: error?.code,
          errorMessage: error?.message,
        }
      );

      logVideoEvent("PLAYBACK_ERROR", { videoId, error: errorMessage });
    };

    const handleLoadStart = () => {
      dispatch(setLoading(true));
      setCanPlay(false);
      logVideoEvent("LOAD_START", { videoId });
    };

    const handleCanPlay = () => {
      setCanPlay(true);
      setIsBuffering(false);
      logVideoEvent("CAN_PLAY", { videoId, readyState: video.readyState });
    };

    const handleCanPlayThrough = () => {
      setCanPlay(true);
      setIsBuffering(false);
      logVideoEvent("CAN_PLAY_THROUGH", { videoId });
    };

    const handleSeeked = () => {
      trackVideoEvent("VIDEO_SEEK", videoId || "", sessionIdRef.current || "", {
        seekTo: video.currentTime,
      });
      logVideoEvent("SEEKED", { videoId, currentTime: video.currentTime });
    };

    const handleWaiting = () => {
      setIsBuffering(true);
      trackVideoEvent(
        "BUFFER_START",
        videoId || "",
        sessionIdRef.current || ""
      );
      logVideoEvent("BUFFERING_START", {
        videoId,
        currentTime: video.currentTime,
      });
    };

    const handlePlaying = () => {
      setIsBuffering(false);
      trackVideoEvent("BUFFER_END", videoId || "", sessionIdRef.current || "");
      logVideoEvent("BUFFERING_END", {
        videoId,
        currentTime: video.currentTime,
      });
    };

    const handleProgress = () => {
      // Handle download progress
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const bufferedPercent = (bufferedEnd / video.duration) * 100;

        logVideoEvent("BUFFER_PROGRESS", {
          videoId,
          bufferedPercent,
          bufferedTime: bufferedEnd,
        });
      }
    };

    const handleDurationChange = () => {
      dispatch(setDuration(video.duration));
      logVideoEvent("DURATION_CHANGE", { videoId, duration: video.duration });
    };

    // Add all event listeners
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("volumechange", handleVolumeChange);
    video.addEventListener("ratechange", handleRateChange);
    video.addEventListener("error", handleError);
    video.addEventListener("loadstart", handleLoadStart);
    video.addEventListener("canplay", handleCanPlay);
    video.addEventListener("canplaythrough", handleCanPlayThrough);
    video.addEventListener("seeked", handleSeeked);
    video.addEventListener("waiting", handleWaiting);
    video.addEventListener("playing", handlePlaying);
    video.addEventListener("progress", handleProgress);
    video.addEventListener("durationchange", handleDurationChange);

    return () => {
      // Cleanup event listeners
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      video.removeEventListener("ended", handleEnded);
      video.removeEventListener("volumechange", handleVolumeChange);
      video.removeEventListener("ratechange", handleRateChange);
      video.removeEventListener("error", handleError);
      video.removeEventListener("loadstart", handleLoadStart);
      video.removeEventListener("canplay", handleCanPlay);
      video.removeEventListener("canplaythrough", handleCanPlayThrough);
      video.removeEventListener("seeked", handleSeeked);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("progress", handleProgress);
      video.removeEventListener("durationchange", handleDurationChange);
    };
  }, [
    streamData,
    playbackSession,
    currentLesson,
    dispatch,
    videoId,
    config,
    videoState.quality,
    videoState.volume,
    videoState.playbackRate,
    options,
  ]);

  // Create playback session when video starts
  useEffect(() => {
    if (videoId && user?.id && !playbackSession) {
      const deviceInfo = getDeviceInfo();

      createPlaybackSession({
        videoId,
        deviceInfo: {
          userAgent: deviceInfo.userAgent,
          screenResolution: `${deviceInfo.screenWidth}x${deviceInfo.screenHeight}`,
          deviceType: deviceInfo.deviceType as "mobile" | "tablet" | "desktop",
        },
      }).then((result) => {
        if (("data" in result) as any) {
        }
      });
    }
  }, [videoId, user?.id, playbackSession, createPlaybackSession]);

  // Update playback session periodically based on configuration
  useEffect(() => {
    // if (playbackSession && videoState.isPlaying) {
    //   sessionIdRef.current = playbackSession.sessionId;
    //   const updateInterval = config.course.saveProgressInterval;
    //   progressUpdateRef.current = setInterval(() => {
    //     if (videoRef.current) {
    //       const currentTime = videoRef.current.currentTime;
    //       const duration = videoRef.current.duration;
    //       const watchedPercentage = calculateWatchPercentage(
    //         currentTime,
    //         duration
    //       );
    //       updatePlaybackSession({
    //         sessionId: playbackSession.sessionId,
    //         currentTime,
    //         watchedPercentage,
    //         completed: shouldMarkAsComplete(currentTime, duration),
    //       });
    //       logVideoEvent("PROGRESS_UPDATE", {
    //         videoId,
    //         currentTime,
    //         watchedPercentage,
    //         sessionId: playbackSession.sessionId,
    //       });
    //     }
    //   }, updateInterval);
    //   return () => {
    //     if (progressUpdateRef.current) {
    //       clearInterval(progressUpdateRef.current);
    //     }
    //   };
    // }
  }, [
    playbackSession,
    videoState.isPlaying,
    updatePlaybackSession,
    videoId,
    config.course.saveProgressInterval,
  ]);

  // Keyboard shortcuts handling
  useEffect(() => {
    if (!config.a11y.keyboardShortcuts || !videoRef.current) return;

    const handleKeyboard = (event: KeyboardEvent) => {
      // Don't handle shortcuts when user is typing in inputs
      const activeElement = document.activeElement as HTMLElement;
      if (
        activeElement?.tagName === "INPUT" ||
        activeElement?.tagName === "TEXTAREA" ||
        activeElement?.isContentEditable
      ) {
        return;
      }

      handleVideoKeyboardEvent(event, {
        togglePlayPause: () => togglePlayPause(),
        toggleMute: () => toggleMute(),
        enterFullscreen: () => enterFullscreen(),
        seekBy: (seconds: number) => seekBy(seconds),
        changeVolume: (delta: number) =>
          changeVolume(Math.max(0, Math.min(100, videoState.volume + delta))),
        changePlaybackRate: (rate: number) => changePlaybackRate(rate),
        seekToPercentage: (percentage: number) => {
          if (videoRef.current) {
            const seekTime = (percentage / 100) * videoRef.current.duration;
            seekTo(seekTime);
          }
        },
      });
    };

    document.addEventListener("keydown", handleKeyboard);
    return () => document.removeEventListener("keydown", handleKeyboard);
  }, [config.a11y.keyboardShortcuts, videoState.volume]);

  // Buffer monitoring
  useEffect(() => {
    if (!videoRef.current || !config.debug.performanceMonitoring) return;

    const monitorBuffer = () => {
      const video = videoRef.current;
      if (!video) return;

      const buffered = video.buffered;
      const currentTime = video.currentTime;

      for (let i = 0; i < buffered.length; i++) {
        const start = buffered.start(i);
        const end = buffered.end(i);

        // Check if current time is near the end of buffered content
        if (currentTime >= start && currentTime <= end) {
          const remainingBuffer = end - currentTime;

          if (remainingBuffer < 10) {
            // Less than 10 seconds buffered
            logVideoEvent("LOW_BUFFER_WARNING", {
              videoId,
              remainingBuffer,
              currentTime,
              bufferedEnd: end,
            });
          }
          break;
        }
      }
    };

    bufferCheckRef.current = setInterval(monitorBuffer, 5000); // Check every 5 seconds

    return () => {
      if (bufferCheckRef.current) {
        clearInterval(bufferCheckRef.current);
      }
    };
  }, [videoId, config.debug.performanceMonitoring]);

  // Player controls using configuration
  const play = useCallback(async () => {
    if (!videoRef.current) return;

    try {
      await videoRef.current.play();
      dispatch(setPlaying(true));
    } catch (error) {
      handleError(error, "play");
    }
  }, [dispatch, handleError]);

  const pause = useCallback(() => {
    if (!videoRef.current) return;

    videoRef.current.pause();
    dispatch(setPlaying(false));
  }, [dispatch]);

  const togglePlayPause = useCallback(async () => {
    if (videoState.isPlaying) {
      pause();
    } else {
      await play();
    }
  }, [videoState.isPlaying, play, pause]);

  const stop = useCallback(() => {
    if (!videoRef.current) return;

    videoRef.current.pause();
    videoRef.current.currentTime = 0;
    dispatch(setPlaying(false));
    dispatch(setCurrentTime(0));
    setEnded(false);

    logVideoEvent("STOP", { videoId });
  }, [dispatch, videoId]);

  const seekTo = useCallback(
    (time: number) => {
      if (!videoRef.current) return;

      const clampedTime = Math.max(
        0,
        Math.min(time, videoRef.current.duration)
      );
      videoRef.current.currentTime = clampedTime;
      dispatch(setCurrentTime(clampedTime));

      logVideoEvent("SEEK_TO", { videoId, time: clampedTime });
    },
    [dispatch, videoId]
  );

  const seekBy = useCallback(
    (seconds: number) => {
      if (!videoRef.current) return;

      const newTime = videoRef.current.currentTime + seconds;
      seekTo(newTime);
    },
    [seekTo]
  );

  const seekToPercentage = useCallback(
    (percentage: number) => {
      if (!videoRef.current) return;

      const time = (percentage / 100) * videoRef.current.duration;
      seekTo(time);
    },
    [seekTo]
  );

  const changeVolume = useCallback(
    (volume: number) => {
      if (!videoRef.current) return;

      const clampedVolume = Math.max(0, Math.min(100, volume));
      videoRef.current.volume = clampedVolume / 100;
      dispatch(setVolume(clampedVolume));

      if (clampedVolume > 0 && videoRef.current.muted) {
        videoRef.current.muted = false;
      }
    },
    [dispatch]
  );

  const toggleMuteHandler = useCallback(() => {
    if (!videoRef.current) return;

    videoRef.current.muted = !videoRef.current.muted;
    dispatch(toggleMute());

    logVideoEvent("MUTE_TOGGLE", { videoId, muted: videoRef.current.muted });
  }, [dispatch, videoId]);

  const changePlaybackRate = useCallback(
    (rate: number) => {
      if (
        !videoRef.current ||
        !VIDEO_CONSTANTS.playbackRates.includes(rate as any)
      )
        return;

      videoRef.current.playbackRate = rate;
      dispatch(setPlaybackRate(rate));

      trackVideoEvent(
        "PLAYBACK_RATE_CHANGE",
        videoId || "",
        sessionIdRef.current || "",
        { rate }
      );
      logVideoEvent("PLAYBACK_RATE_CHANGE", { videoId, rate });
    },
    [dispatch, videoId]
  );

  const changeQuality = useCallback(
    (quality: string) => {
      if (!videoRef.current || !streamData) return;

      const currentTime = videoRef.current.currentTime;
      const wasPlaying = !videoRef.current.paused;

      dispatch(setQuality(quality));

      // Track quality change
      trackVideoEvent(
        "QUALITY_CHANGE",
        videoId || "",
        sessionIdRef.current || "",
        {
          from: videoState.quality,
          to: quality,
          reason: "manual",
          currentTime,
        }
      );

      logVideoEvent("QUALITY_CHANGE", {
        videoId,
        from: videoState.quality,
        to: quality,
        currentTime,
        wasPlaying,
      });
    },
    [videoId, videoState.quality, streamData, dispatch]
  );

  const enterFullscreen = useCallback(async () => {
    if (!videoRef.current?.requestFullscreen) return;

    try {
      await videoRef.current.requestFullscreen();
      dispatch(setFullscreen(true));
      trackVideoEvent(
        "FULLSCREEN_ENTER",
        videoId || "",
        sessionIdRef.current || ""
      );
      logVideoEvent("FULLSCREEN_ENTER", { videoId });
    } catch (error: any) {
      logVideoEvent("FULLSCREEN_ERROR", { videoId, error: error.message });
    }
  }, [dispatch, videoId]);

  const exitFullscreen = useCallback(async () => {
    if (!document.exitFullscreen) return;

    try {
      await document.exitFullscreen();
      dispatch(setFullscreen(false));
      trackVideoEvent(
        "FULLSCREEN_EXIT",
        videoId || "",
        sessionIdRef.current || ""
      );
      logVideoEvent("FULLSCREEN_EXIT", { videoId });
    } catch (error: any) {
      logVideoEvent("FULLSCREEN_EXIT_ERROR", { videoId, error: error.message });
    }
  }, [dispatch, videoId]);

  const toggleFullscreen = useCallback(async () => {
    if (videoState.isFullscreen) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [videoState.isFullscreen, enterFullscreen, exitFullscreen]);

  const enterPictureInPicture = useCallback(async () => {
    if (!videoRef.current || !("requestPictureInPicture" in videoRef.current))
      return;

    try {
      await (videoRef.current as any).requestPictureInPicture();
      trackVideoEvent("PIP_ENTER", videoId || "", sessionIdRef.current || "");
      logVideoEvent("PIP_ENTER", { videoId });
    } catch (error: any) {
      logVideoEvent("PIP_ERROR", { videoId, error: error.message });
    }
  }, [videoId]);

  const exitPictureInPicture = useCallback(async () => {
    if (!document.pictureInPictureElement) return;

    try {
      await document.exitPictureInPicture();
      trackVideoEvent("PIP_EXIT", videoId || "", sessionIdRef.current || "");
      logVideoEvent("PIP_EXIT", { videoId });
    } catch (error: any) {
      logVideoEvent("PIP_EXIT_ERROR", { videoId, error: error.message });
    }
  }, [videoId]);

  const toggleSubtitles = useCallback(() => {
    setSubtitlesEnabled(!subtitlesEnabled);
    trackVideoEvent(
      "SUBTITLE_TOGGLE",
      videoId || "",
      sessionIdRef.current || "",
      {
        enabled: !subtitlesEnabled,
        language: selectedSubtitleLanguage,
      }
    );
    logVideoEvent("SUBTITLE_TOGGLE", { videoId, enabled: !subtitlesEnabled });
  }, [subtitlesEnabled, videoId, selectedSubtitleLanguage]);

  const changeSubtitleLanguage = useCallback(
    (language: string) => {
      setSelectedSubtitleLanguage(language);
      logVideoEvent("SUBTITLE_LANGUAGE_CHANGE", { videoId, language });
    },
    [videoId]
  );

  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current) return null;

    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) return null;

      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;

      ctx.drawImage(videoRef.current, 0, 0);

      const dataURL = canvas.toDataURL("image/png");

      logVideoEvent("FRAME_CAPTURE", {
        videoId,
        currentTime: videoRef.current.currentTime,
        resolution: `${canvas.width}x${canvas.height}`,
      });

      return dataURL;
    } catch (error: any) {
      logVideoEvent("FRAME_CAPTURE_ERROR", { videoId, error: error.message });
      return null;
    }
  }, [videoId]);

  const downloadVideo = useCallback(() => {
    if (!streamData?.streamUrl || !config.security.downloadProtection) return;

    const link = document.createElement("a");
    link.href = streamData.streamUrl;
    link.download = videoData?.title || `video-${videoId}`;
    link.click();

    trackVideoEvent(
      "VIDEO_DOWNLOAD" as any,
      videoId || "",
      sessionIdRef.current || ""
    );
    logVideoEvent("VIDEO_DOWNLOAD", { videoId, title: videoData?.title });
  }, [streamData, videoData, videoId, config.security.downloadProtection]);

  const shareVideo = useCallback(
    async (options: ShareData = {}) => {
      if (!navigator.share) {
        logVideoEvent("SHARE_NOT_SUPPORTED", { videoId });
        return;
      }

      try {
        await navigator.share({
          title: options.title || videoData?.title || "Video",
          text: options.text || videoData?.description || "",
          url: options.url || window.location.href,
        });

        trackVideoEvent(
          "VIDEO_SHARE" as any,
          videoId || "",
          sessionIdRef.current || ""
        );
        logVideoEvent("VIDEO_SHARE", { videoId, method: "native_share" });
      } catch (error: any) {
        logVideoEvent("SHARE_ERROR", { videoId, error: error.message });
      }
    },
    [videoData, videoId]
  );

  // Handle fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFullscreen = !!document.fullscreenElement;
      dispatch(setFullscreen(isFullscreen));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [dispatch]);

  // Error handling from API calls
  useEffect(() => {
    if (videoError) {
      handleError(videoError, "video_fetch");
    }
  }, [videoError, handleError]);

  useEffect(() => {
    if (streamError) {
      handleError(streamError, "stream_fetch");
    }
  }, [streamError, handleError]);

  // Update video ID when it changes
  useEffect(() => {
    if (videoId) {
      dispatch(setCurrentVideo(videoId));
      retryCountRef.current = 0; // Reset retry count for new video
    }
  }, [videoId, dispatch]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (progressUpdateRef.current) {
        clearInterval(progressUpdateRef.current);
      }
      if (bufferCheckRef.current) {
        clearInterval(bufferCheckRef.current);
      }
      if (qualityChangeTimeoutRef.current) {
        clearTimeout(qualityChangeTimeoutRef.current);
      }
    };
  }, []);

  // Utility functions
  const formatTime = useCallback((seconds: number) => {
    return formatVideoDuration(seconds);
  }, []);

  const getProgress = useCallback(() => {
    if (videoState.duration > 0) {
      return (videoState.currentTime / videoState.duration) * 100;
    }
    return 0;
  }, [videoState.currentTime, videoState.duration]);

  const getRemainingTime = useCallback(() => {
    return Math.max(0, videoState.duration - videoState.currentTime);
  }, [videoState.duration, videoState.currentTime]);

  const getBufferedRanges = useCallback((): TimeRanges | null => {
    return videoRef.current?.buffered || null;
  }, []);

  const getCurrentChapter = useCallback(() => {
    return currentChapter;
  }, [currentChapter]);

  const getVideoDebugInfo = useCallback(() => {
    if (!videoRef.current) return null;

    const video = videoRef.current;

    return {
      // Video element properties
      src: video.src,
      currentSrc: video.currentSrc,
      duration: video.duration,
      currentTime: video.currentTime,
      paused: video.paused,
      ended: video.ended,
      muted: video.muted,
      volume: video.volume,
      playbackRate: video.playbackRate,
      readyState: video.readyState,
      networkState: video.networkState,

      // Video dimensions
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      clientWidth: video.clientWidth,
      clientHeight: video.clientHeight,

      // Buffer info
      buffered: Array.from({ length: video.buffered.length }, (_, i) => ({
        start: video.buffered.start(i),
        end: video.buffered.end(i),
      })),

      // Played info
      played: Array.from({ length: video.played.length }, (_, i) => ({
        start: video.played.start(i),
        end: video.played.end(i),
      })),

      // Seekable info
      seekable: Array.from({ length: video.seekable.length }, (_, i) => ({
        start: video.seekable.start(i),
        end: video.seekable.end(i),
      })),

      // Configuration
      config: config,

      // Session info
      sessionId: sessionIdRef.current,

      // Network info
      networkQuality,
      estimatedBandwidth,

      // State
      isBuffering,
      canPlay,
      activeSubtitle,
      subtitlesEnabled,
      selectedSubtitleLanguage,
    };
  }, [
    config,
    networkQuality,
    estimatedBandwidth,
    isBuffering,
    canPlay,
    ended,
    activeSubtitle,
    subtitlesEnabled,
    selectedSubtitleLanguage,
  ]);

  const getNetworkStats = useCallback(() => {
    return {
      networkQuality,
      estimatedBandwidth,
      qualityChanges: [], // Would need to track this
      bufferHealth: getBufferedRanges(),
      connectionType: (navigator as any).connection?.effectiveType || "unknown",
      downlink: (navigator as any).connection?.downlink || 0,
      rtt: (navigator as any).connection?.rtt || 0,
    };
  }, [networkQuality, estimatedBandwidth, getBufferedRanges]);

  const forceQualityChange = useCallback(
    (quality: string) => {
      logVideoEvent("FORCE_QUALITY_CHANGE", {
        videoId,
        quality,
        reason: "debug",
      });
      changeQuality(quality);
    },
    [videoId, changeQuality]
  );

  // Return state and controls
  return {
    // Video element ref
    videoRef,

    // Data from API
    videoData,
    streamData,
    playbackSession,
    subtitles,

    // Loading and error states
    isLoading: videoLoading || streamLoading || videoState.isLoading,
    error: videoState.error,

    // Player state
    isPlaying: videoState.isPlaying,
    currentTime: videoState.currentTime,
    duration: videoState.duration,
    volume: videoState.volume,
    isMuted: videoState.isMuted,
    playbackRate: videoState.playbackRate,
    quality: videoState.quality,
    isFullscreen: videoState.isFullscreen,
    isBuffering,
    canPlay,
    ended,

    // Advanced features
    activeSubtitle,
    currentChapter,
    networkQuality,
    estimatedBandwidth,

    // Session info
    sessionId: sessionIdRef.current,

    // Configuration
    config,

    // Basic controls
    play,
    pause,
    togglePlayPause,
    stop,

    // Seeking
    seekTo,
    seekBy,
    seekToPercentage,

    // Volume
    changeVolume,
    toggleMute: toggleMuteHandler,

    // Playback
    changePlaybackRate,
    changeQuality,

    // Screen
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
    enterPictureInPicture,
    exitPictureInPicture,

    // Subtitles
    toggleSubtitles,
    changeSubtitleLanguage,

    // Advanced
    captureFrame,
    downloadVideo,
    shareVideo,

    // Utility functions
    formatTime,
    getProgress,
    getRemainingTime,
    getBufferedRanges,
    getCurrentChapter,

    // Debug helpers
    getVideoDebugInfo,
    getNetworkStats,
    forceQualityChange,
  } as any;
};
