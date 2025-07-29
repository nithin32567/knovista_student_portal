// utils/dyntubeUtils.ts
import {
  VIDEO_ENV_CONFIG,
  VIDEO_CONSTANTS,
  getVideoConfig,
} from "../config/videoConfig";

export interface VideoQuality {
  label: string;
  url: string;
  resolution: string;
  bandwidth?: number;
}

export interface VideoProgress {
  videoId: string;
  userId: string;
  currentTime: number;
  duration: number;
  watchedPercentage: number;
  completed: boolean;
  lastWatched: string;
}

export interface VideoAnalytics {
  videoId: string;
  userId: string;
  sessionId: string;
  playCount: number;
  totalWatchTime: number;
  averageWatchPercentage: number;
  dropOffPoints: number[];
  deviceType: string;
  browserInfo: string;
}

// ==================== VIDEO FORMAT UTILITIES ====================

export const formatVideoDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${Math.floor(seconds)}s`;
  } else if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours}:${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
};

export const formatFileSize = (bytes: number): string => {
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  if (bytes === 0) return "0 Byte";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
};

export const parseVideoDuration = (durationString: string): number => {
  // Parse duration strings like "1:23:45", "12:34", "5:30"
  const parts = durationString.split(":").map(Number);

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 1) {
    return parts[0];
  }

  return 0;
};

// ==================== VIDEO QUALITY UTILITIES ====================

export const getBestQualityForBandwidth = (
  qualities: VideoQuality[],
  estimatedBandwidth: number
): VideoQuality => {
  const sortedQualities = qualities
    .filter((q) => q.bandwidth)
    .sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0));

  // Use 80% of bandwidth to avoid buffering
  const usableBandwidth = estimatedBandwidth * 0.8;

  for (const quality of sortedQualities) {
    if ((quality.bandwidth || 0) <= usableBandwidth) {
      return quality;
    }
  }

  // Fallback to lowest quality
  return sortedQualities[sortedQualities.length - 1] || qualities[0];
};

export const getQualityLabel = (resolution: string): string => {
  const qualityMap = VIDEO_CONSTANTS.qualities.reduce((acc, q) => {
    acc[q.resolution] = q.label;
    return acc;
  }, {} as Record<string, string>);

  return qualityMap[resolution] || resolution;
};

export const getQualityByLabel = (
  label: string
): (typeof VIDEO_CONSTANTS.qualities)[number] | undefined => {
  return VIDEO_CONSTANTS.qualities.find((q) => q.label === label);
};

export const sortQualitiesByResolution = (
  qualities: VideoQuality[],
  descending = true
): VideoQuality[] => {
  return qualities.sort((a, b) => {
    const aHeight = parseInt(a.resolution.split("x")[1]) || 0;
    const bHeight = parseInt(b.resolution.split("x")[1]) || 0;
    return descending ? bHeight - aHeight : aHeight - bHeight;
  });
};

// ==================== PROGRESS TRACKING UTILITIES ====================

export const calculateWatchPercentage = (
  currentTime: number,
  duration: number
): number => {
  if (duration === 0) return 0;
  return Math.min(100, Math.max(0, (currentTime / duration) * 100));
};

export const isVideoCompleted = (watchPercentage: number): boolean => {
  return watchPercentage >= VIDEO_CONSTANTS.player.completionThreshold;
};

export const getProgressSegments = (
  currentTime: number,
  duration: number,
  segments: number = 10
): boolean[] => {
  const segmentDuration = duration / segments;
  const currentSegment = Math.floor(currentTime / segmentDuration);

  return Array.from(
    { length: segments },
    (_, index) => index <= currentSegment
  );
};

export const calculateRemainingTime = (
  currentTime: number,
  duration: number
): number => {
  return Math.max(0, duration - currentTime);
};

export const getWatchTimeFromPercentage = (
  percentage: number,
  duration: number
): number => {
  return (percentage / 100) * duration;
};

export const shouldMarkAsComplete = (
  currentTime: number,
  duration: number
): boolean => {
  const percentage = calculateWatchPercentage(currentTime, duration);
  return isVideoCompleted(percentage);
};

// ==================== THUMBNAIL UTILITIES ====================

export const generateThumbnailUrl = (
  videoId: string,
  timestamp?: number
): string => {
  const baseUrl = VIDEO_ENV_CONFIG.api.cdnUrl;
  const time = timestamp ? `?t=${Math.floor(timestamp)}` : "";
  return `${baseUrl}/thumbnails/${videoId}/thumb.jpg${time}`;
};

export const generatePreviewImages = (
  videoId: string,
  count?: number
): string[] => {
  const baseUrl = VIDEO_ENV_CONFIG.api.cdnUrl;
  const actualCount = count || VIDEO_CONSTANTS.upload.thumbnailCount;

  return Array.from(
    { length: actualCount },
    (_, index) => `${baseUrl}/previews/${videoId}/preview_${index + 1}.jpg`
  );
};

export const generateThumbnailsFromVideo = (
  videoId: string,
  timestamps: number[]
): string[] => {
  return timestamps.map((timestamp) =>
    generateThumbnailUrl(videoId, timestamp)
  );
};

export const getVideoPreviewUrl = (
  videoId: string,
  width = 320,
  height = 180
): string => {
  const baseUrl = VIDEO_ENV_CONFIG.api.cdnUrl;
  return `${baseUrl}/previews/${videoId}/preview.jpg?w=${width}&h=${height}`;
};

// ==================== NETWORK & PERFORMANCE UTILITIES ====================

export const detectNetworkSpeed = async (): Promise<
  "slow" | "medium" | "fast"
> => {
  if ("connection" in navigator) {
    const connection = (navigator as any).connection;
    const effectiveType = connection.effectiveType;

    switch (effectiveType) {
      case "slow-2g":
      case "2g":
        return "slow";
      case "3g":
        return "medium";
      case "4g":
      default:
        return "fast";
    }
  }

  // Fallback speed test
  try {
    const startTime = Date.now();
    const endTime = Date.now();
    const duration = endTime - startTime;

    if (duration > 1000) return "slow";
    if (duration > 500) return "medium";
    return "fast";
  } catch {
    return "medium";
  }
};

export const estimateBandwidth = async (): Promise<number> => {
  if ("connection" in navigator) {
    const connection = (navigator as any).connection;
    if (connection.downlink) {
      return connection.downlink * 1024 * 1024; // Convert Mbps to bps
    }
  }

  // Fallback: simple speed test
  try {
    const testUrl = `${VIDEO_ENV_CONFIG.api.cdnUrl}/speed-test.jpg`;
    const startTime = performance.now();
    const response = await fetch(`${testUrl}?${Date.now()}`, {
      cache: "no-cache",
    });
    const blob = await response.blob();
    const endTime = performance.now();

    const duration = (endTime - startTime) / 1000; // seconds
    const bits = blob.size * 8;
    const bandwidth = bits / duration; // bits per second

    return bandwidth;
  } catch {
    return 5000000; // 5 Mbps default
  }
};

export const getOptimalPlaybackRate = (
  networkSpeed: "slow" | "medium" | "fast"
): number => {
  const rateMap = {
    slow: 0.75,
    medium: 1.0,
    fast: 1.25,
  };
  return rateMap[networkSpeed];
};

export const shouldPreloadNextVideo = (): boolean => {
  const config = getVideoConfig();
  const deviceInfo = getDeviceInfo();

  // Don't preload on mobile to save bandwidth
  if (deviceInfo.isMobile) return false;

  return config.cache.strategy === "adaptive";
};

export const getRetryConfig = (attemptCount: number) => {
  const baseDelay = 1000; // 1 second
  const maxDelay = 10000; // 10 seconds
  const delay = Math.min(baseDelay * Math.pow(2, attemptCount), maxDelay);

  return {
    delay,
    shouldRetry: attemptCount < 3, // Max 3 retries
  };
};

// ==================== DEVICE DETECTION UTILITIES ====================

export const getDeviceInfo = () => {
  const userAgent = navigator.userAgent;
  const isMobile = /Mobile|Android|iPhone|iPad/.test(userAgent);
  const isTablet = /iPad|Tablet/.test(userAgent);
  const isDesktop = !isMobile && !isTablet;

  const deviceType = isMobile ? "mobile" : isTablet ? "tablet" : "desktop";

  return {
    isMobile,
    isTablet,
    isDesktop,
    deviceType,
    userAgent,
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    devicePixelRatio: window.devicePixelRatio || 1,
    orientation: screen.orientation?.type || "unknown",
  };
};

export const isMobileDevice = (): boolean => {
  const deviceInfo = getDeviceInfo();
  return deviceInfo.isMobile || deviceInfo.isTablet;
};

export const getMobileOptimizedQuality = (
  availableQualities: VideoQuality[]
): VideoQuality[] => {
  const config = getVideoConfig();
  const mobileLimit = config.quality.mobileLimit;

  // Filter qualities up to mobile limit
  return availableQualities.filter((q) => {
    const resolution = parseInt(q.resolution.split("x")[1]);
    const limitResolution = parseInt(mobileLimit.replace("p", ""));
    return resolution <= limitResolution;
  });
};

export const getDeviceCapabilities = () => {
  const deviceInfo = getDeviceInfo();

  return {
    supportsHLS: !!(document.createElement("video") as any).canPlayType?.(
      "application/vnd.apple.mpegurl"
    ),
    supportsDASH: !!(document.createElement("video") as any).canPlayType?.(
      "application/dash+xml"
    ),
    supportsFullscreen: !!(
      document.fullscreenEnabled || (document as any).webkitFullscreenEnabled
    ),
    supportsPiP: "pictureInPictureEnabled" in document,
    supportsTouch: "ontouchstart" in window,
    maxResolution: deviceInfo.isMobile ? "720p" : "4K",
    preferredCodec: deviceInfo.isMobile ? "h264" : "h265",
  };
};

// ==================== ERROR HANDLING UTILITIES ====================

export { getVideoErrorMessage } from "../config/videoConfig";

export const isRetriableError = (error: any): boolean => {
  const statusCode = error?.status || error?.response?.status;

  // Retriable errors: network issues, server errors, timeouts
  return (
    [408, 429, 500, 502, 503, 504].includes(statusCode) ||
    !statusCode || // Network errors
    error?.name === "TimeoutError"
  );
};

export const getErrorSeverity = (error: any): "low" | "medium" | "high" => {
  const statusCode = error?.status || error?.response?.status;

  if ([400, 401, 403, 404].includes(statusCode)) {
    return "high"; // Client errors - won't fix with retry
  }

  if ([500, 502, 503, 504].includes(statusCode)) {
    return "medium"; // Server errors - might fix with retry
  }

  return "low"; // Network issues, timeouts
};

// ==================== ANALYTICS UTILITIES ====================

export const trackVideoEvent = (
  eventType: keyof typeof VIDEO_CONSTANTS.analytics.events,
  videoId: string,
  sessionId: string,
  additionalData?: any
) => {
  const config = getVideoConfig();
  const deviceInfo = getDeviceInfo();

  const eventData = {
    event: VIDEO_CONSTANTS.analytics.events[eventType],
    videoId,
    sessionId,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href,
    deviceType: deviceInfo.deviceType,
    screenResolution: `${deviceInfo.screenWidth}x${deviceInfo.screenHeight}`,
    ...additionalData,
  };

  if (config.features.analyticsEnabled && import.meta.env.PROD) {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/analytics/video-events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventData),
    }).catch((error) => {
      if (config.debug.enabled) {
        console.warn("Failed to track video event:", error);
      }
    });
  } else if (config.debug.enabled) {
    console.log("Video Event:", eventData);
  }
};

export const batchTrackEvents = (
  events: Array<{
    eventType: keyof typeof VIDEO_CONSTANTS.analytics.events;
    videoId: string;
    sessionId: string;
    additionalData?: any;
  }>
) => {
  const config = getVideoConfig();

  if (!config.features.analyticsEnabled) return;

  const batchData = events.map(
    ({ eventType, videoId, sessionId, additionalData = {} }) => ({
      event: VIDEO_CONSTANTS.analytics.events[eventType],
      videoId,
      sessionId,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      ...additionalData,
    })
  );

  if (import.meta.env.PROD) {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/analytics/video-events/batch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ events: batchData }),
    }).catch((error) => {
      if (config.debug.enabled) {
        console.warn("Failed to track batch events:", error);
      }
    });
  }
};

// ==================== VIDEO UPLOAD UTILITIES ====================

export const validateVideoFile = (
  file: File
): { valid: boolean; error?: string } => {
  const config = getVideoConfig();
  const allowedTypes = VIDEO_CONSTANTS.upload.allowedMimeTypes;

  if (!allowedTypes.includes(file.type as any)) {
    return {
      valid: false,
      error: `File type ${
        file.type
      } is not supported. Please use: ${VIDEO_CONSTANTS.upload.allowedFormats.join(
        ", "
      )}.`,
    };
  }

  if (file.size > config.performance.maxUploadSize) {
    return {
      valid: false,
      error: `File size ${formatFileSize(
        file.size
      )} exceeds the maximum limit of ${formatFileSize(
        config.performance.maxUploadSize
      )}.`,
    };
  }

  // Additional validations
  if (file.size === 0) {
    return {
      valid: false,
      error: "File is empty or corrupted.",
    };
  }

  return { valid: true };
};

export const createVideoUploadFormData = (
  file: File,
  metadata: {
    title: string;
    description?: string;
    tags?: string[];
    visibility?: "public" | "private" | "unlisted";
    quality?: string;
    autoTranscode?: boolean;
    generateThumbnails?: boolean;
  }
): FormData => {
  const config = getVideoConfig();
  const formData = new FormData();

  formData.append("video", file);
  formData.append("title", metadata.title);

  if (metadata.description) {
    formData.append("description", metadata.description);
  }

  if (metadata.tags && metadata.tags.length > 0) {
    formData.append("tags", JSON.stringify(metadata.tags));
  }

  formData.append("visibility", metadata.visibility || "private");
  formData.append("quality", metadata.quality || config.quality.default);
  formData.append("autoTranscode", String(metadata.autoTranscode ?? true));
  formData.append(
    "generateThumbnails",
    String(metadata.generateThumbnails ?? true)
  );
  formData.append("chunkSize", String(config.performance.uploadChunkSize));

  // Add metadata
  formData.append("uploadTimestamp", new Date().toISOString());
  formData.append("fileSize", String(file.size));
  formData.append("fileName", file.name);

  return formData;
};

export const calculateUploadProgress = (
  loaded: number,
  total: number
): number => {
  return Math.round((loaded / total) * 100);
};

export const estimateUploadTime = (
  loaded: number,
  total: number,
  startTime: number
): number => {
  const elapsed = Date.now() - startTime;
  const rate = loaded / elapsed; // bytes per ms
  const remaining = total - loaded;
  return remaining / rate; // ms remaining
};

// ==================== SUBTITLE UTILITIES ====================

export const parseVTTSubtitles = (vttContent: string) => {
  const lines = vttContent.split("\n");
  const subtitles: Array<{
    start: number;
    end: number;
    text: string;
  }> = [];

  let currentSubtitle: any = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.includes("-->")) {
      const [startTime, endTime] = line.split("-->").map((t) => t.trim());
      currentSubtitle = {
        start: parseVTTTime(startTime),
        end: parseVTTTime(endTime),
        text: "",
      };
    } else if (line && currentSubtitle && !line.startsWith("WEBVTT")) {
      currentSubtitle.text += (currentSubtitle.text ? " " : "") + line;
    } else if (!line && currentSubtitle) {
      subtitles.push(currentSubtitle);
      currentSubtitle = null;
    }
  }

  return subtitles;
};

const parseVTTTime = (timeString: string): number => {
  const parts = timeString.split(":");
  const secondsParts = parts[2].split(".");

  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const seconds = parseInt(secondsParts[0], 10);
  const milliseconds = parseInt(secondsParts[1], 10);

  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
};

export const findActiveSubtitle = (
  subtitles: Array<{ start: number; end: number; text: string }>,
  currentTime: number
) => {
  return subtitles.find(
    (sub) => currentTime >= sub.start && currentTime <= sub.end
  );
};

export const convertSRTToVTT = (srtContent: string): string => {
  let vttContent = "WEBVTT\n\n";
  const lines = srtContent.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Skip sequence numbers
    if (/^\d+$/.test(line)) continue;

    // Convert timestamp format
    if (line.includes("-->")) {
      const convertedLine = line.replace(/,/g, ".");
      vttContent += convertedLine + "\n";
    } else if (line) {
      vttContent += line + "\n";
    } else {
      vttContent += "\n";
    }
  }

  return vttContent;
};

// ==================== KEYBOARD SHORTCUTS ====================

export const handleVideoKeyboardEvent = (
  event: KeyboardEvent,
  playerActions: {
    togglePlayPause: () => void;
    toggleMute: () => void;
    enterFullscreen: () => void;
    seekBy: (seconds: number) => void;
    changeVolume: (delta: number) => void;
    changePlaybackRate: (rate: number) => void;
    seekToPercentage: (percentage: number) => void;
  }
) => {
  const config = getVideoConfig();
  const shortcuts = VIDEO_CONSTANTS.player.keyboardShortcuts;

  // Only handle if keyboard shortcuts are enabled
  if (!config.a11y.keyboardShortcuts) return;

  // Don't handle if user is typing in an input
  const activeElement = document.activeElement;
  if (
    activeElement?.tagName === "INPUT" ||
    activeElement?.tagName === "TEXTAREA"
  ) {
    return;
  }

  // Prevent default browser behavior for video shortcuts
  if (Object.values(shortcuts).includes(event.key as any)) {
    event.preventDefault();
  }

  switch (event.key) {
    case shortcuts.PLAY_PAUSE:
      playerActions.togglePlayPause();
      break;
    case shortcuts.MUTE:
      playerActions.toggleMute();
      break;
    case shortcuts.FULLSCREEN:
      playerActions.enterFullscreen();
      break;
    case shortcuts.SKIP_FORWARD:
      playerActions.seekBy(VIDEO_CONSTANTS.player.seekStep);
      break;
    case shortcuts.SKIP_BACKWARD:
      playerActions.seekBy(-VIDEO_CONSTANTS.player.seekStep);
      break;
    case shortcuts.VOLUME_UP:
      playerActions.changeVolume(VIDEO_CONSTANTS.player.volumeStep);
      break;
    case shortcuts.VOLUME_DOWN:
      playerActions.changeVolume(-VIDEO_CONSTANTS.player.volumeStep);
      break;
    case ">":
      playerActions.changePlaybackRate(1.25);
      break;
    case "<":
      playerActions.changePlaybackRate(0.75);
      break;
    default:
      // Handle number keys (0-9) for seeking to percentage
      const num = parseInt(event.key, 10);
      if (num >= 0 && num <= 9) {
        playerActions.seekToPercentage(num * 10);
      }
      break;
  }
};

// ==================== PLAYLIST UTILITIES ====================

export const shufflePlaylist = <T>(playlist: T[]): T[] => {
  const shuffled = [...playlist];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const getNextVideoInPlaylist = <T extends { id: string }>(
  playlist: T[],
  currentVideoId: string,
  loop: boolean = false
): T | null => {
  const currentIndex = playlist.findIndex(
    (video) => video.id === currentVideoId
  );

  if (currentIndex === -1) return playlist[0] || null;

  const nextIndex = currentIndex + 1;

  if (nextIndex >= playlist.length) {
    return loop ? playlist[0] : null;
  }

  return playlist[nextIndex];
};

export const getPreviousVideoInPlaylist = <T extends { id: string }>(
  playlist: T[],
  currentVideoId: string,
  loop: boolean = false
): T | null => {
  const currentIndex = playlist.findIndex(
    (video) => video.id === currentVideoId
  );

  if (currentIndex === -1) return playlist[playlist.length - 1] || null;

  const prevIndex = currentIndex - 1;

  if (prevIndex < 0) {
    return loop ? playlist[playlist.length - 1] : null;
  }

  return playlist[prevIndex];
};

export const getPlaylistProgress = <
  T extends { id: string; completed?: boolean }
>(
  playlist: T[]
): { completed: number; total: number; percentage: number } => {
  const completed = playlist.filter((item) => item.completed).length;
  const total = playlist.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { completed, total, percentage };
};

// ==================== CONFIGURATION HELPERS ====================

export const getVideoPlayerConfig = () => getVideoConfig();

export const getAvailableQualities = () => VIDEO_CONSTANTS.qualities;

export const getDefaultQuality = () => {
  const config = getVideoConfig();
  return config.quality.default;
};

export const getAccessibilitySettings = () => {
  const config = getVideoConfig();
  return config.a11y;
};

// ==================== URL & ROUTING UTILITIES ====================

export const generateVideoUrl = (
  videoId: string,
  timestamp?: number
): string => {
  const baseUrl = window.location.origin;
  const time = timestamp ? `?t=${Math.floor(timestamp)}` : "";
  return `${baseUrl}/video/${videoId}${time}`;
};

export const parseVideoUrlTimestamp = (url: string): number | null => {
  const urlObj = new URL(url);
  const timeParam = urlObj.searchParams.get("t");

  if (!timeParam) return null;

  // Parse different time formats: 123, 1m23s, 1:23
  if (/^\d+$/.test(timeParam)) {
    return parseInt(timeParam, 10);
  }

  if (timeParam.includes("m") && timeParam.includes("s")) {
    const match = timeParam.match(/(\d+)m(\d+)s/);
    if (match) {
      return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
    }
  }

  if (timeParam.includes(":")) {
    return parseVideoDuration(timeParam);
  }

  return null;
};

// ==================== CACHE UTILITIES ====================

export const generateCacheKey = (
  videoId: string,
  quality?: string,
  timestamp?: number
): string => {
  const parts = [videoId];
  if (quality) parts.push(quality);
  if (timestamp) parts.push(timestamp.toString());
  return parts.join("-");
};

export const shouldClearCache = (): boolean => {
  // Clear cache if it's been more than 24 hours
  const lastClear = localStorage.getItem("video-cache-last-clear");
  if (!lastClear) return true;

  const lastClearTime = parseInt(lastClear, 10);
  const now = Date.now();
  const hoursSinceLastClear = (now - lastClearTime) / (1000 * 60 * 60);

  return hoursSinceLastClear > 24;
};

export const clearVideoCache = (): void => {
  // Clear video-related cache entries
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("video-cache-") || key.startsWith("dyntube-")) {
      localStorage.removeItem(key);
    }
  });

  localStorage.setItem("video-cache-last-clear", Date.now().toString());
};

// ==================== DEBUGGING UTILITIES ====================

export const logVideoEvent = (event: string, data: any): void => {
  const config = getVideoConfig();

  if (config.debug.enabled && config.features.consoleLogging) {
    const timestamp = new Date().toISOString();
    console.log(`[VideoPlayer ${timestamp}] ${event}:`, data);
  }
};

export const getVideoDebugInfo = () => {
  const config = getVideoConfig();
  const deviceInfo = getDeviceInfo();
  const capabilities = getDeviceCapabilities();

  return {
    config,
    deviceInfo,
    capabilities,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
  };
};
