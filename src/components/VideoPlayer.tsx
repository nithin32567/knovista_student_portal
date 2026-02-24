import { useState, useEffect, useRef } from "react";
import { Play, Loader, AlertCircle, ArrowLeft } from "lucide-react";
import { useGetDyntubeVideoQuery, useCompleteStudentTopicMutation } from "../store/api/apiSlice";

interface VideoPlayerProps {
  videoId: string;
  title: string;
  studentTopicId: number;
  topicStatus?: string;
  onVideoStart?: () => void;
  onVideoEnd?: () => void;
  // onProgress?: (progress: number) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  title,
  studentTopicId,
  topicStatus,
  onVideoStart,
  onVideoEnd,
  // onProgress,
}) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoCompleted, setVideoCompleted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressCheckInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setVideoCompleted(false);
    setHasStarted(false);
    setVideoProgress(0);
    setShowPlayer(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, [videoId, studentTopicId]);

  // Fetch video data from Dyntube API
  const { data: videoData, isLoading, error } = useGetDyntubeVideoQuery(
    { video_id: videoId },
    { skip: !videoId }
  );

  // Add the complete topic mutation
  const [completeTopic] = 
    useCompleteStudentTopicMutation();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (progressCheckInterval.current) {
        clearInterval(progressCheckInterval.current);
      }
    };
  }, []);


  // Format duration for display
  const formatDuration = (duration: string): string => {
    const timeString = duration.split('.')[0];
    const parts = timeString.split(':');
    
    if (parts[0] === '00') {
      return `${parts[1]}:${parts[2]}`;
    }
    return timeString;
  };

  const handleVideoComplete = async () => {
    if (videoCompleted || topicStatus === 'completed') return;
    
    setVideoCompleted(true);
    console.log("Video ended - marking topic as completed");
    onVideoEnd?.();

    try {
      const result = await completeTopic({
        student_topic_id: studentTopicId,
      }).unwrap();

      console.log("Topic marked as completed:", result);
    } catch (error) {
      console.error("Failed to mark topic as completed:", error);
      setVideoCompleted(false);
    }
  };

  // Handle video events from HTML5 video element
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => {
      if (!hasStarted) {
        setHasStarted(true);
        onVideoStart?.();
      }
    };

    const handleTimeUpdate = () => {
      if (video.duration > 0) {
        const progress = (video.currentTime / video.duration) * 100;
        setVideoProgress(progress);
        // onProgress?.(progress);

        // Check if video is 95% complete
        if (progress >= 95 && !videoCompleted && topicStatus !== 'completed') {
          handleVideoComplete();
        }
      }
    };

    const handleEnded = () => {
      handleVideoComplete();
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [hasStarted, videoCompleted, topicStatus]);

  const handlePlayClick = () => {
    setShowPlayer(true);
    setHasStarted(true);
    onVideoStart?.();
  };

  const handleBackToPoster = () => {
    setShowPlayer(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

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
  
  // Use HLS URL for video playback
  const videoUrl = video.hlsUrlWeb || video.hlsUrl;
  
  // console.log("Video data:", {
  //   key: video.key,
  //   hlsUrl: video.hlsUrl,
  //   hlsUrlWeb: video.hlsUrlWeb,
  //   videoUrl: videoUrl
  // });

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
                className="text-gray-800 ml-1 sm:ml-2 group-hover:scale-110 transition-transform sm:w-8 sm:h-8 md:w-10 md:h-10 fill-current"
              />
            </button>
          </div>

          {/* Video Info */}
          <div className="absolute bottom-2 left-2 right-2 sm:bottom-4 sm:left-4 sm:right-4">
            <div className="bg-black bg-opacity-70 px-3 py-2 sm:px-4 sm:py-3 rounded-lg backdrop-blur-sm">
              <div className="flex items-center justify-center text-white">
                <div className="text-center">
                  <div className="flex items-center justify-center flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm mb-1">
                    <span>{formatDuration(video.duration)}</span>
                    <span>
                      {video.original.width}x{video.original.height}
                    </span>
                    <span>{(video.sizeBytes / 1024 / 1024).toFixed(1)} MB</span>
                  </div>
                  <div className="text-xs text-gray-300">Click the play button to start watching</div>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Indicator */}
          {hasStarted && videoProgress > 0 && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-gray-700">
              <div
                className="h-full bg-green-500 transition-all duration-500"
                style={{ width: `${videoProgress}%` }}
              />
            </div>
          )}
        </div>
      ) : (
        // Video Player View
        <div className="relative w-full h-full">
          {/* Back Button */}
          <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-20">
            <button
              onClick={handleBackToPoster}
              className="bg-black bg-opacity-70 text-white px-2 py-1 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm hover:bg-opacity-90 transition-colors backdrop-blur-sm flex items-center space-x-1 sm:space-x-2 shadow-lg"
            >
              <ArrowLeft size={14} className="sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Back</span>
              <span className="sm:hidden">←</span>
            </button>
          </div>

          {/* Progress Bar */}
          {hasStarted && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-gray-700 z-20">
              <div
                className="h-full bg-green-500 transition-all duration-500"
                style={{ width: `${videoProgress}%` }}
              />
            </div>
          )}


          {/* HTML5 Video Player with HLS */}
          <video
            ref={videoRef}
            className="w-full h-full"
            controls
            autoPlay
            playsInline
            poster={video.image.lgUrl}
            src={videoUrl}
            onError={() => {
              console.error("Failed to load video from:", videoUrl);
            }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
