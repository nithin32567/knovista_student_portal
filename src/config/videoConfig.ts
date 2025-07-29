// config/videoConfig.ts
// This file separates environment-specific config from hardcoded constants

// === ENVIRONMENT-DEPENDENT CONFIGURATION ===
// These should come from environment variables
export const VIDEO_ENV_CONFIG = {
  // API Endpoints (different per environment)
  api: {
    baseUrl:
      import.meta.env.VITE_DYNTUBE_API_URL || "https://api.dyntube.com/v1",
    apiKey: import.meta.env.VITE_DYNTUBE_API_KEY || "",
    organizationId: import.meta.env.VITE_DYNTUBE_ORGANIZATION_ID || "",
    cdnUrl: import.meta.env.VITE_DYNTUBE_CDN_URL || "https://cdn.dyntube.com",
    uploadEndpoint:
      import.meta.env.VITE_DYNTUBE_UPLOAD_ENDPOINT ||
      "https://upload.dyntube.com/v1",
    websocketUrl:
      import.meta.env.VITE_DYNTUBE_WEBSOCKET_URL || "wss://ws.dyntube.com",
    thumbnailBaseUrl:
      import.meta.env.VITE_DYNTUBE_THUMBNAIL_BASE_URL ||
      "https://thumbnails.dyntube.com",
  },

  // Feature Flags (can be toggled per environment)
  features: {
    analyticsEnabled: import.meta.env.VITE_VIDEO_ANALYTICS_ENABLED === "true",
    debugMode: import.meta.env.VITE_VIDEO_DEBUG_MODE === "true",
    drmEnabled: import.meta.env.VITE_VIDEO_DRM_ENABLED === "true",
    mockPlayer: import.meta.env.VITE_VIDEO_MOCK_PLAYER === "true",
    consoleLogging: import.meta.env.VITE_VIDEO_CONSOLE_LOGGING === "true",
    performanceMonitoring:
      import.meta.env.VITE_VIDEO_PERFORMANCE_MONITORING === "true",
    errorReporting: import.meta.env.VITE_VIDEO_ERROR_REPORTING === "true",
    watermarkEnabled: import.meta.env.VITE_VIDEO_WATERMARK_ENABLED === "true",
    domainRestriction: import.meta.env.VITE_VIDEO_DOMAIN_RESTRICTION === "true",
    downloadProtection:
      import.meta.env.VITE_VIDEO_DOWNLOAD_PROTECTION === "true",
    pipEnabled: import.meta.env.VITE_VIDEO_PIP_ENABLED === "true",
    aiRecommendations: import.meta.env.VITE_VIDEO_AI_RECOMMENDATIONS === "true",
    interactiveElements:
      import.meta.env.VITE_VIDEO_INTERACTIVE_ELEMENTS === "true",
    liveStreaming: import.meta.env.VITE_VIDEO_LIVE_STREAMING === "true",
    support360: import.meta.env.VITE_VIDEO_360_SUPPORT === "true",
    vrSupport: import.meta.env.VITE_VIDEO_VR_SUPPORT === "true",
  },

  // Performance Settings (different for dev vs prod)
  performance: {
    maxUploadSize: parseInt(
      import.meta.env.VITE_VIDEO_MAX_UPLOAD_SIZE || "2147483648"
    ), // 2GB
    uploadChunkSize: parseInt(
      import.meta.env.VITE_VIDEO_UPLOAD_CHUNK_SIZE || "5242880"
    ), // 5MB
    progressUpdateInterval: parseInt(
      import.meta.env.VITE_VIDEO_PROGRESS_UPDATE_INTERVAL || "10000"
    ), // 10s
    concurrentUploads: parseInt(
      import.meta.env.VITE_VIDEO_CONCURRENT_UPLOADS || "2"
    ),
    maxBitrate: parseInt(import.meta.env.VITE_VIDEO_MAX_BITRATE || "5000000"), // 5 Mbps
    bufferSize: parseInt(import.meta.env.VITE_VIDEO_BUFFER_SIZE || "30"), // 30 seconds
    concurrentStreams: parseInt(
      import.meta.env.VITE_VIDEO_CONCURRENT_STREAMS || "3"
    ),
    tokenExpiry: parseInt(import.meta.env.VITE_VIDEO_TOKEN_EXPIRY || "3600"), // 1 hour
  },

  // Cache Settings (different per environment)
  cache: {
    manifestCacheTTL: parseInt(
      import.meta.env.VITE_VIDEO_MANIFEST_CACHE_TTL || "300"
    ), // 5 min
    segmentCacheTTL: parseInt(
      import.meta.env.VITE_VIDEO_SEGMENT_CACHE_TTL || "86400"
    ), // 24 hours
    thumbnailCacheTTL: parseInt(
      import.meta.env.VITE_VIDEO_THUMBNAIL_CACHE_TTL || "604800"
    ), // 7 days
    strategy: (import.meta.env.VITE_VIDEO_CACHE_STRATEGY || "adaptive") as
      | "aggressive"
      | "adaptive"
      | "minimal",
    preloadNextVideo: import.meta.env.VITE_VIDEO_PRELOAD_NEXT_VIDEO === "true",
  },

  // Analytics Settings
  analytics: {
    batchSize: parseInt(
      import.meta.env.VITE_VIDEO_ANALYTICS_BATCH_SIZE || "50"
    ),
    flushInterval: parseInt(
      import.meta.env.VITE_VIDEO_ANALYTICS_FLUSH_INTERVAL || "30000"
    ), // 30s
    trackEngagement: import.meta.env.VITE_VIDEO_TRACK_ENGAGEMENT === "true",
    trackQualityChanges:
      import.meta.env.VITE_VIDEO_TRACK_QUALITY_CHANGES === "true",
    trackPlaybackErrors:
      import.meta.env.VITE_VIDEO_TRACK_PLAYBACK_ERRORS === "true",
  },
} as const;

// === HARDCODED CONSTANTS ===
// These are business logic constants that rarely change
export const VIDEO_CONSTANTS = {
  // Player Controls
  player: {
    seekStep: 10, // seconds
    volumeStep: 5, // percentage
    completionThreshold: 90, // percentage
    defaultQuality: "720p",
    preloadStrategy: "metadata" as const,
    theme: "knovista" as const,
    keyboardShortcuts: {
      PLAY_PAUSE: " ",
      MUTE: "m",
      FULLSCREEN: "f",
      SKIP_FORWARD: "ArrowRight",
      SKIP_BACKWARD: "ArrowLeft",
      VOLUME_UP: "ArrowUp",
      VOLUME_DOWN: "ArrowDown",
      SPEED_UP: ">",
      SPEED_DOWN: "<",
      SEEK_TO_START: "Home",
      SEEK_TO_END: "End",
      TOGGLE_CAPTIONS: "c",
      PICTURE_IN_PICTURE: "p",
    },
  },

  // Video Quality Options
  qualities: [
    { label: "Auto", value: "auto", resolution: "auto", bandwidth: 0 },
    {
      label: "4K",
      value: "2160p",
      resolution: "3840x2160",
      bandwidth: 25000000,
    },
    {
      label: "1440p",
      value: "1440p",
      resolution: "2560x1440",
      bandwidth: 16000000,
    },
    {
      label: "1080p",
      value: "1080p",
      resolution: "1920x1080",
      bandwidth: 8000000,
    },
    {
      label: "720p",
      value: "720p",
      resolution: "1280x720",
      bandwidth: 5000000,
    },
    { label: "480p", value: "480p", resolution: "854x480", bandwidth: 2500000 },
    { label: "360p", value: "360p", resolution: "640x360", bandwidth: 1000000 },
    { label: "240p", value: "240p", resolution: "426x240", bandwidth: 500000 },
  ] as const,

  // Playback Rates
  playbackRates: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] as const,

  // Supported File Types
  upload: {
    allowedFormats: [
      "mp4",
      "webm",
      "mov",
      "avi",
      "mkv",
      "flv",
      "wmv",
      "ogv",
      "m4v",
    ] as const,
    allowedMimeTypes: [
      "video/mp4",
      "video/webm",
      "video/quicktime", // .mov
      "video/x-msvideo", // .avi
      "video/x-matroska", // .mkv
      "video/x-flv", // .flv
      "video/x-ms-wmv", // .wmv
      "video/ogg", // .ogv
      "video/x-m4v", // .m4v
    ] as const,
    maxConcurrentUploads: 2,
    thumbnailCount: 10,
    autoTranscode: true,
    generateThumbnails: true,
  },

  // Error Messages
  errors: {
    VIDEO_NOT_FOUND:
      "Video not found. It may have been removed or is not available.",
    NETWORK_ERROR: "Network error. Please check your connection and try again.",
    PERMISSION_DENIED: "You do not have permission to access this video.",
    PLAYBACK_ERROR: "Error playing video. Please try again.",
    UPLOAD_ERROR: "Failed to upload video. Please try again.",
    INVALID_FILE_TYPE: "File type not supported.",
    FILE_TOO_LARGE: "File size exceeds the maximum limit.",
    AUTHENTICATION_ERROR: "Authentication required. Please log in.",
    SERVER_ERROR: "Server error. Please try again later.",
    QUOTA_EXCEEDED: "Upload quota exceeded. Please try again later.",
    PROCESSING_ERROR: "Video processing failed. Please try uploading again.",
    STREAM_ERROR: "Failed to load video stream.",
    DRM_ERROR: "Content protection error.",
    SUBTITLE_ERROR: "Failed to load subtitles.",
    BANDWIDTH_ERROR: "Insufficient bandwidth for selected quality.",
  } as const,

  // Analytics Events
  analytics: {
    events: {
      VIDEO_PLAY: "video_play",
      VIDEO_PAUSE: "video_pause",
      VIDEO_SEEK: "video_seek",
      VIDEO_COMPLETE: "video_complete",
      VIDEO_ERROR: "video_error",
      QUALITY_CHANGE: "quality_change",
      VOLUME_CHANGE: "volume_change",
      PLAYBACK_RATE_CHANGE: "playback_rate_change",
      FULLSCREEN_ENTER: "fullscreen_enter",
      FULLSCREEN_EXIT: "fullscreen_exit",
      BUFFER_START: "buffer_start",
      BUFFER_END: "buffer_end",
      SUBTITLE_TOGGLE: "subtitle_toggle",
      PIP_ENTER: "pip_enter",
      PIP_EXIT: "pip_exit",
      LESSON_START: "lesson_start",
      LESSON_COMPLETE: "lesson_complete",
      COURSE_START: "course_start",
      COURSE_COMPLETE: "course_complete",
      MATERIALS_DOWNLOAD: "materials_download",
      INTERACTION_CLICK: "interaction_click",
    } as const,
  },

  // Course Progress
  course: {
    autoProgress: true,
    markCompleteOnFinish: true,
    saveProgressInterval: 15000, // 15 seconds
    allowSkipAhead: false,
    resumeOnLogin: true,
    offlineSync: false,
    progressThresholds: {
      started: 5, // 5% watched = started
      halfway: 50, // 50% watched = halfway
      nearComplete: 85, // 85% watched = near complete
      complete: 90, // 90% watched = complete
    },
  },

  // Security & Content Protection
  security: {
    tokenRefreshThreshold: 300, // 5 minutes before expiry
    maxRetries: 3,
    retryDelay: 1000, // 1 second base delay
    encryptionEnabled: false,
    watermarkPosition: "bottom-right" as const,
    watermarkOpacity: 0.7,
    domainWhitelist: [] as string[],
    geoBlocking: false,
    viewingTimeLimit: 0, // 0 = unlimited
  },

  // Subtitle & Captions
  subtitles: {
    defaultLanguage: "en",
    fontSize: 16,
    fontFamily: "Arial, sans-serif",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    textColor: "#ffffff",
    position: "bottom" as const,
    supportedFormats: ["vtt", "srt", "ass", "ssa"] as const,
  },

  // Network & Connectivity
  network: {
    timeoutDuration: 30000, // 30 seconds
    maxRetries: 3,
    retryBackoffMultiplier: 2,
    connectionTestInterval: 60000, // 1 minute
    adaptiveBitrate: true,
    bandwidthTestSize: 1048576, // 1MB
  },

  // Device Capabilities
  device: {
    supportedCodecs: ["h264", "h265", "vp8", "vp9", "av1"] as const,
    preferredCodec: "h264" as const,
    maxResolutionMobile: "720p",
    maxResolutionTablet: "1080p",
    maxResolutionDesktop: "4K",
    touchGesturesEnabled: true,
    hardwareAcceleration: true,
  },

  // UI/UX Settings
  ui: {
    controlsAutoHide: true,
    controlsAutoHideDelay: 3000, // 3 seconds
    seekPreviewEnabled: true,
    progressBarHeight: 4, // pixels
    volumeBarWidth: 80, // pixels
    tooltipDelay: 500, // milliseconds
    animationDuration: 200, // milliseconds
    focusOutlineWidth: 2, // pixels
    loadingSpinnerSize: 48, // pixels
  },

  // Performance Limits
  limits: {
    maxVideoLength: 14400, // 4 hours in seconds
    maxFileSize: 5368709120, // 5GB in bytes
    maxBandwidth: 50000000, // 50 Mbps
    maxConcurrentViews: 1000,
    maxPlaylistSize: 500,
    maxSubtitleSize: 1048576, // 1MB
    maxThumbnailSize: 5242880, // 5MB
  },
} as const;

// === DERIVED CONFIGURATION ===
// Computed values based on environment and constants
export const getVideoConfig = () => {
  const isDevelopment = import.meta.env.DEV;
  const isProduction = import.meta.env.PROD;
  const isStaging = import.meta.env.MODE === "staging";

  return {
    // Merge environment and constants
    ...VIDEO_ENV_CONFIG,
    ...VIDEO_CONSTANTS,

    // Environment-specific overrides
    player: {
      ...VIDEO_CONSTANTS.player,
      // Auto-play disabled in development and for accessibility
      autoPlay:
        !isDevelopment && import.meta.env.VITE_VIDEO_AUTO_PLAY === "true",
      // Auto-quality enabled by default
      autoQuality: import.meta.env.VITE_VIDEO_AUTO_QUALITY !== "false",
      // Preload strategy based on environment
      preloadStrategy: (isDevelopment
        ? "none"
        : import.meta.env.VITE_VIDEO_PRELOAD_STRATEGY || "metadata") as
        | "none"
        | "metadata"
        | "auto",
    },

    // Development helpers
    debug: {
      enabled: VIDEO_ENV_CONFIG.features.debugMode || isDevelopment,
      logLevel:
        import.meta.env.VITE_LOG_LEVEL || (isDevelopment ? "debug" : "error"),
      performanceMonitoring:
        isProduction || VIDEO_ENV_CONFIG.features.performanceMonitoring,
      showVideoInfo: isDevelopment,
      showNetworkInfo: isDevelopment,
      enableDevTools: isDevelopment,
    },

    // Quality settings based on environment and device
    quality: {
      default: isDevelopment
        ? "480p"
        : import.meta.env.VITE_VIDEO_DEFAULT_QUALITY || "720p",
      mobileLimit: import.meta.env.VITE_VIDEO_MOBILE_QUALITY_LIMIT || "720p",
      autoDowngrade: true,
      bandwidthThreshold: 1000000, // 1 Mbps
      adaptiveBitrate: true,
      qualityChangeDelay: 2000, // 2 seconds
    },

    // Security settings
    security: {
      ...VIDEO_CONSTANTS.security,
      encryptionEnabled: isProduction && VIDEO_ENV_CONFIG.features.drmEnabled,
      domainRestriction:
        isProduction && VIDEO_ENV_CONFIG.features.domainRestriction,
      watermarkEnabled:
        isProduction && VIDEO_ENV_CONFIG.features.watermarkEnabled,
      downloadProtection: VIDEO_ENV_CONFIG.features.downloadProtection,
    },

    // Mobile optimizations
    mobile: {
      optimized: import.meta.env.VITE_VIDEO_MOBILE_OPTIMIZED !== "false",
      touchControls: import.meta.env.VITE_VIDEO_TOUCH_CONTROLS !== "false",
      fullscreenOnRotate:
        import.meta.env.VITE_VIDEO_FULLSCREEN_ON_ROTATE !== "false",
      pipEnabled: VIDEO_ENV_CONFIG.features.pipEnabled,
      reducedMotion: true,
      swipeGestures: true,
      doubleTapSeek: true,
      pinchToZoom: false,
    },

    // Accessibility
    a11y: {
      keyboardShortcuts:
        import.meta.env.VITE_VIDEO_KEYBOARD_SHORTCUTS !== "false",
      screenReaderSupport:
        import.meta.env.VITE_VIDEO_SCREEN_READER_SUPPORT !== "false",
      highContrastMode:
        import.meta.env.VITE_VIDEO_HIGH_CONTRAST_MODE === "true",
      focusIndicators: import.meta.env.VITE_VIDEO_FOCUS_INDICATORS !== "false",
      subtitleDefault: import.meta.env.VITE_VIDEO_SUBTITLE_DEFAULT === "true",
      announceStateChanges: true,
      skipToContentEnabled: true,
      colorBlindFriendly: true,
    },

    // Advanced Features
    advanced: {
      aiRecommendations:
        VIDEO_ENV_CONFIG.features.aiRecommendations && isProduction,
      interactiveElements: VIDEO_ENV_CONFIG.features.interactiveElements,
      liveStreaming: VIDEO_ENV_CONFIG.features.liveStreaming,
      support360: VIDEO_ENV_CONFIG.features.support360,
      vrSupport: VIDEO_ENV_CONFIG.features.vrSupport,
      chapters: true,
      heatMap: isProduction,
      abTesting: isProduction,
    },

    // Environment info
    environment: {
      isDevelopment,
      isProduction,
      isStaging,
      nodeEnv: import.meta.env.MODE,
      version: import.meta.env.VITE_APP_VERSION || "1.0.0",
      buildTimestamp:
        import.meta.env.VITE_BUILD_TIMESTAMP || new Date().toISOString(),
    },
  };
};

// === UTILITY FUNCTIONS ===
export const validateVideoConfig = () => {
  const config = VIDEO_ENV_CONFIG;
  const errors: string[] = [];
  const warnings: string[] = [];

  // Required fields
  if (!config.api.baseUrl) {
    errors.push("VITE_DYNTUBE_API_URL is required");
  }

  if (!config.api.apiKey && import.meta.env.PROD) {
    errors.push("VITE_DYNTUBE_API_KEY is required in production");
  }

  if (!config.api.organizationId && import.meta.env.PROD) {
    errors.push("VITE_DYNTUBE_ORGANIZATION_ID is required in production");
  }

  // Performance validations
  if (config.performance.uploadChunkSize > config.performance.maxUploadSize) {
    errors.push("Upload chunk size cannot be larger than max upload size");
  }

  if (config.performance.progressUpdateInterval < 1000) {
    warnings.push(
      "Progress update interval less than 1 second may impact performance"
    );
  }

  // Cache validations
  if (config.cache.manifestCacheTTL < 60) {
    warnings.push(
      "Manifest cache TTL less than 1 minute may cause excessive API calls"
    );
  }

  // Analytics validations
  if (config.analytics.batchSize > 1000) {
    warnings.push("Large analytics batch size may impact performance");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
};

// Helper to get error message
export const getVideoErrorMessage = (error: any): string => {
  if (typeof error === "string") return error;

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message && typeof error.message === "string") {
    return error.message;
  }

  const statusCode = error?.status || error?.response?.status;

  switch (statusCode) {
    case 400:
      return VIDEO_CONSTANTS.errors.INVALID_FILE_TYPE;
    case 401:
      return VIDEO_CONSTANTS.errors.AUTHENTICATION_ERROR;
    case 403:
      return VIDEO_CONSTANTS.errors.PERMISSION_DENIED;
    case 404:
      return VIDEO_CONSTANTS.errors.VIDEO_NOT_FOUND;
    case 413:
      return VIDEO_CONSTANTS.errors.FILE_TOO_LARGE;
    case 429:
      return VIDEO_CONSTANTS.errors.QUOTA_EXCEEDED;
    case 500:
      return VIDEO_CONSTANTS.errors.SERVER_ERROR;
    case 502:
    case 503:
    case 504:
      return VIDEO_CONSTANTS.errors.SERVER_ERROR;
    default:
      if (!statusCode || statusCode === 0) {
        return VIDEO_CONSTANTS.errors.NETWORK_ERROR;
      }
      return VIDEO_CONSTANTS.errors.PLAYBACK_ERROR;
  }
};

// Configuration helpers
export const getPlayerTheme = () => {
  const theme =
    import.meta.env.VITE_VIDEO_PLAYER_THEME || VIDEO_CONSTANTS.player.theme;
  return theme;
};

export const getMaxFileSize = () => {
  return VIDEO_ENV_CONFIG.performance.maxUploadSize;
};

export const getAllowedFormats = () => {
  return VIDEO_CONSTANTS.upload.allowedFormats;
};

export const getQualityOptions = () => {
  return VIDEO_CONSTANTS.qualities;
};

export const getPlaybackRates = () => {
  return VIDEO_CONSTANTS.playbackRates;
};

export const isFeatureEnabled = (
  feature: keyof typeof VIDEO_ENV_CONFIG.features
) => {
  return VIDEO_ENV_CONFIG.features[feature];
};

export const getAnalyticsConfig = () => {
  return {
    ...VIDEO_ENV_CONFIG.analytics,
    ...VIDEO_CONSTANTS.analytics,
  };
};

export const getCacheConfig = () => {
  return VIDEO_ENV_CONFIG.cache;
};

export const getSecurityConfig = () => {
  const config = getVideoConfig();
  return config.security;
};

export const getEnvironmentInfo = () => {
  const config = getVideoConfig();
  return config.environment;
};

// Type exports for TypeScript
export type VideoConfig = ReturnType<typeof getVideoConfig>;
export type VideoQuality = (typeof VIDEO_CONSTANTS.qualities)[number];
export type VideoFormat =
  (typeof VIDEO_CONSTANTS.upload.allowedFormats)[number];
export type PlaybackRate = (typeof VIDEO_CONSTANTS.playbackRates)[number];
export type AnalyticsEvent =
  (typeof VIDEO_CONSTANTS.analytics.events)[keyof typeof VIDEO_CONSTANTS.analytics.events];
export type VideoError =
  (typeof VIDEO_CONSTANTS.errors)[keyof typeof VIDEO_CONSTANTS.errors];
export type CacheStrategy = typeof VIDEO_ENV_CONFIG.cache.strategy;
export type PreloadStrategy = "none" | "metadata" | "auto";

// Default export for convenience
export default {
  getVideoConfig,
  validateVideoConfig,
  getVideoErrorMessage,
  VIDEO_ENV_CONFIG,
  VIDEO_CONSTANTS,
};
