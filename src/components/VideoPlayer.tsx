import { useState, useEffect, useRef } from "react";
import { Loader, AlertCircle } from "lucide-react";
import videojs from "video.js";
import { useGetDyntubeVideoQuery, useCompleteStudentTopicMutation } from "../store/api/apiSlice";

interface VideoPlayerProps {
  videoId: string;
  title: string;
  studentTopicId: number;
  topicStatus?: string;
  onVideoStart?: () => void;
  onVideoEnd?: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  title,
  studentTopicId,
  topicStatus,
  onVideoStart,
  onVideoEnd,
}) => {
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<ReturnType<typeof videojs> | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [_videoCompleted, setVideoCompleted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const videoCompletedRef = useRef(false);
  const hasStartedRef = useRef(false);

  // Reset state when videoId or studentTopicId changes
  useEffect(() => {
    setVideoCompleted(false);
    videoCompletedRef.current = false;
    setHasStarted(false);
    hasStartedRef.current = false;
    setVideoProgress(0);
  }, [videoId, studentTopicId]);

  // Fetch video data from Dyntube API
  const { data: videoData, isLoading, error } = useGetDyntubeVideoQuery(
    { video_id: videoId },
    { skip: !videoId }
  );

  const [completeTopic] = useCompleteStudentTopicMutation();

  const handleVideoComplete = async () => {
    if (videoCompletedRef.current || topicStatus === "completed") return;
    videoCompletedRef.current = true;
    setVideoCompleted(true);
    onVideoEnd?.();

    try {
      const result = await completeTopic({ student_topic_id: studentTopicId }).unwrap();
      console.log("Topic marked as completed:", result);
    } catch (err) {
      console.error("Failed to mark topic as completed:", err);
      videoCompletedRef.current = false;
      setVideoCompleted(false);
    }
  };

  // Format duration for display
  const formatDuration = (duration: string): string => {
    const timeString = duration.split(".")[0];
    const parts = timeString.split(":");
    return parts[0] === "00" ? `${parts[1]}:${parts[2]}` : timeString;
  };

  // Initialize Video.js player once video data is available
  useEffect(() => {
    if (!videoData?.data || !videoRef.current) return;

    const video = videoData.data;
    const videoUrl = video.hlsUrlWeb || video.hlsUrl;

    // Destroy previous player instance if it exists
    if (playerRef.current) {
      playerRef.current.dispose();
      playerRef.current = null;
    }

    // Create a fresh <video> element inside the container div
    const videoEl = document.createElement("video-js");
    videoEl.classList.add("vjs-big-play-centered", "w-full", "h-full");
    videoRef.current.appendChild(videoEl);

    const player = videojs(videoEl, {
      controls: true,
      autoplay: false,
      preload: "auto",
      fluid: true,
      poster: video.image.lgUrl,
      html5: {
        vhs: {
          overrideNative: true,
        },
        nativeAudioTracks: false,
        nativeVideoTracks: false,
      },
      sources: [
        {
          src: videoUrl,
          type: "application/x-mpegURL", // HLS
        },
      ],
    });

    playerRef.current = player;

    // Event: play
    player.on("play", () => {
      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        setHasStarted(true);
        onVideoStart?.();
      }
    });

    // Event: timeupdate — check 95% threshold
    player.on("timeupdate", () => {
      const duration = player.duration();
      const currentTime = player.currentTime();
      if (duration && duration > 0) {
        const progress = (currentTime! / duration) * 100;
        setVideoProgress(progress);

        if (progress >= 95 && !videoCompletedRef.current && topicStatus !== "completed") {
          handleVideoComplete();
        }
      }
    });

    // Event: ended
    player.on("ended", () => {
      handleVideoComplete();
    });

    // Event: error
    player.on("error", () => {
      console.error("Video.js player error:", player.error());
    });

    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [videoData]);

  // ─── Loading state ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white px-4">
          <Loader size={32} className="animate-spin mx-auto mb-4 sm:w-12 sm:h-12" />
          <p className="text-sm sm:text-base">Loading video...</p>
        </div>
      </div>
    );
  }

  // ─── Error state ────────────────────────────────────────────────────────────
  if (error || !videoData?.data) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white px-4">
          <AlertCircle size={32} className="mx-auto mb-4 text-red-400 sm:w-12 sm:h-12" />
          <p className="text-sm sm:text-base">Failed to load video</p>
          <p className="text-xs sm:text-sm text-gray-400 mt-2">Please try again later</p>
        </div>
      </div>
    );
  }

  const video = videoData.data;

  // ─── Player ─────────────────────────────────────────────────────────────────
  return (
    <div className="relative bg-black aspect-video">
      {/* Progress bar */}
      {hasStarted && videoProgress > 0 && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-700 z-20">
          <div
            className="h-full bg-green-500 transition-all duration-500"
            style={{ width: `${videoProgress}%` }}
          />
        </div>
      )}

      {/* Title overlay */}
      <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-16 z-10 pointer-events-none">
        <h3 className="text-white text-sm sm:text-base font-semibold bg-black bg-opacity-60 px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg backdrop-blur-sm line-clamp-1 w-fit max-w-full">
          {title}
        </h3>
      </div>

      {/* Video info (duration / resolution / size) */}
      <div className="absolute bottom-14 left-2 right-2 sm:left-4 sm:right-4 z-10 pointer-events-none">
        <div className="bg-black bg-opacity-60 px-3 py-1.5 rounded-lg backdrop-blur-sm w-fit mx-auto">
          <div className="flex items-center gap-3 text-white text-xs sm:text-sm">
            <span>{formatDuration(video.duration)}</span>
            <span>{video.original.width}×{video.original.height}</span>
            <span>{(video.sizeBytes / 1024 / 1024).toFixed(1)} MB</span>
          </div>
        </div>
      </div>

      {/* Video.js mount point */}
      <div
        ref={videoRef}
        className="w-full h-full"
        data-vjs-player
      />
    </div>
  );
};

export default VideoPlayer;