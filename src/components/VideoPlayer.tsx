import { useState, useEffect } from "react";
import { Play, Loader, AlertCircle, ArrowLeft } from "lucide-react";
import { useGetDyntubeVideoQuery } from "../store/api/apiSlice";

interface VideoPlayerProps {
  videoId: string;
  title: string;
  onVideoStart?: () => void;
  onVideoEnd?: () => void;
  onProgress?: (progress: number) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  title,
  onVideoStart,
  onProgress,
}) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Fetch video data from Dyntube API
  const {
    data: videoData,
    isLoading,
    error,
  } = useGetDyntubeVideoQuery({ video_id: videoId }, { skip: !videoId });

  // Load Dyntube player script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://embed.dyntube.com/v2/player/player.js";
    script.async = true;

    // Check if script is already loaded
    const existingScript = document.querySelector(
      'script[src="https://embed.dyntube.com/v2/player/player.js"]'
    );
    if (!existingScript) {
      document.head.appendChild(script);
    }

    return () => {
      // Keep script loaded for other videos
    };
  }, []);

  const handlePlayClick = () => {
    setShowPlayer(true);
    if (!hasStarted) {
      setHasStarted(true);
      onVideoStart?.();
      // Simulate progress tracking
      setTimeout(() => onProgress?.(10), 1000);
      setTimeout(() => onProgress?.(25), 5000);
    }
  };

  const handleBackToPoster = () => {
    setShowPlayer(false);
  };

  if (isLoading) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white px-4">
          <Loader
            size={32}
            className="animate-spin mx-auto mb-4 sm:w-12 sm:h-12"
          />
          <p className="text-sm sm:text-base">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error || !videoData?.data) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white px-4">
          <AlertCircle
            size={32}
            className="mx-auto mb-4 text-red-400 sm:w-12 sm:h-12"
          />
          <p className="text-sm sm:text-base">Failed to load video</p>
          <p className="text-xs sm:text-sm text-gray-400 mt-2">
            Please try again later
          </p>
        </div>
      </div>
    );
  }

  const { data: video } = videoData;
  const iframeUrl = `https://player.dyntube.com/iframes/${video.iframeLink}`;

  return (
    <div className="relative bg-black aspect-video group">
      {!showPlayer ? (
        // Video Poster View
        <div className="relative w-full h-full">
          {/* Background Image */}
          <img
            src={video.image.lgUrl}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = video.image.mdUrl || video.image.smUrl;
            }}
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-50 transition-all duration-300" />

          {/* Video Title */}
          <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-4">
            <h3 className="text-white text-sm sm:text-lg font-semibold bg-black bg-opacity-70 px-2 py-1 sm:px-4 sm:py-2 rounded-lg backdrop-blur-sm line-clamp-2">
              {title}
            </h3>
          </div>

          {/* Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={handlePlayClick}
              className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all duration-200 hover:scale-110 group shadow-2xl"
            >
              <Play
                size={24}
                className="text-gray-800 ml-1 sm:ml-2 group-hover:scale-110 transition-transform sm:w-8 sm:h-8 md:w-10 md:h-10"
              />
            </button>
          </div>

          {/* Video Info */}
          <div className="absolute bottom-2 left-2 right-2 sm:bottom-4 sm:left-4 sm:right-4">
            <div className="bg-black bg-opacity-70 px-3 py-2 sm:px-4 sm:py-3 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center text-white">
                <div className="text-center">
                  <div className="flex items-center justify-center flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm mb-1">
                    <span>⏱️ {video.duration}</span>
                    <span>
                      📺 {video.original.width}x{video.original.height}
                    </span>
                    <span>
                      💾 {(video.sizeBytes / 1024 / 1024).toFixed(1)} MB
                    </span>
                  </div>
                  <div className="text-xs text-gray-300">
                    Click the play button to start watching
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Indicator */}
          {hasStarted && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-gray-700">
              <div className="h-full bg-green-500 w-1/4 transition-all duration-500"></div>
            </div>
          )}
        </div>
      ) : (
        // Dyntube Iframe Player View
        <div className="relative w-full h-full">
          {/* Back Button */}
          <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10">
            <button
              onClick={handleBackToPoster}
              className="bg-black bg-opacity-70 text-white px-2 py-1 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm hover:bg-opacity-90 transition-colors backdrop-blur-sm flex items-center space-x-1 sm:space-x-2 shadow-lg"
            >
              <ArrowLeft size={14} className="sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Back to Course</span>
              <span className="sm:hidden">Back</span>
            </button>
          </div>

          {/* Dyntube Iframe Player */}
          <div className="w-full h-full">
            <div
              style={{
                position: "relative",
                width: "100%",
                overflow: "hidden",
                paddingTop: "56.25%", // 16:9 aspect ratio
              }}
            >
              <iframe
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  width: "100%",
                  height: "100%",
                  border: "none",
                }}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                src={iframeUrl}
                title={video.title || title}
                loading="lazy"
                onLoad={() => {
                  console.log("✅ Dyntube player loaded successfully");
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
