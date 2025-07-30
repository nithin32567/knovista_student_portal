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
        <div className="text-center text-white">
          <Loader size={48} className="animate-spin mx-auto mb-4" />
          <p>Loading video...</p>
        </div>
      </div>
    );
  }

  if (error || !videoData?.data) {
    return (
      <div className="bg-black aspect-video flex items-center justify-center">
        <div className="text-center text-white">
          <AlertCircle size={48} className="mx-auto mb-4 text-red-400" />
          <p>Failed to load video</p>
          <p className="text-sm text-gray-400 mt-2">Please try again later</p>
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
          <div className="absolute top-4 left-4 right-4">
            <h3 className="text-white text-lg font-semibold bg-black bg-opacity-70 px-4 py-2 rounded-lg backdrop-blur-sm">
              {title}
            </h3>
          </div>

          {/* Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={handlePlayClick}
              className="w-24 h-24 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all duration-200 hover:scale-110 group shadow-2xl"
            >
              <Play
                size={40}
                className="text-gray-800 ml-2 group-hover:scale-110 transition-transform"
              />
            </button>
          </div>

          {/* Video Info */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-black bg-opacity-70 px-4 py-3 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-between text-white">
                <div>
                  <div className="flex items-center space-x-4 text-sm">
                    <span>⏱️ {video.duration}</span>
                    <span>
                      📺 {video.original.width}x{video.original.height}
                    </span>
                  </div>
                  <div className="text-xs text-gray-300 mt-1">
                    💾 {(video.sizeBytes / 1024 / 1024).toFixed(1)} MB
                  </div>
                </div>
                <div className="text-right">
                  <button
                    onClick={handlePlayClick}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 flex items-center space-x-2"
                  >
                    <Play size={16} />
                    <span>Watch Now</span>
                  </button>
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
          <div className="absolute top-4 left-4 z-10">
            <button
              onClick={handleBackToPoster}
              className="bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg text-sm hover:bg-opacity-90 transition-colors backdrop-blur-sm flex items-center space-x-2 shadow-lg"
            >
              <ArrowLeft size={16} />
              <span>Back to Course</span>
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
