// App Configuration
export const APP_NAME = "Knovista";
export const APP_VERSION = "1.0.0";
export const APP_DESCRIPTION = "Your gateway to unlimited learning";

// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "/api/v1";
export const API_TIMEOUT = 30000; // 30 seconds

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: "knovista-token",
  USER_DATA: "knovista-user",
  THEME_PREFERENCE: "knovista-theme-preference",
  SIDEBAR_STATE: "knovista-sidebar-state",
  LANGUAGE: "knovista-language",
  REMEMBER_ME: "knovista-remember-me",
  LAST_VISITED: "knovista-last-visited",
  COURSE_PROGRESS: "knovista-course-progress",
  NOTIFICATION_SETTINGS: "knovista-notification-settings",
} as const;

// Theme Configuration
export const THEME = {
  COLORS: {
    PRIMARY: "#2E04C4",
    SECONDARY: "#FFA01C",
    SUCCESS: "#10B981",
    WARNING: "#F59E0B",
    ERROR: "#EF4444",
    INFO: "#3B82F6",
  },
  BREAKPOINTS: {
    SM: "640px",
    MD: "768px",
    LG: "1024px",
    XL: "1280px",
    "2XL": "1536px",
  },
} as const;

// User Roles
export const USER_ROLES = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
  ADMIN: "admin",
} as const;

// Course Levels
export const COURSE_LEVELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
} as const;

// Course Categories
export const COURSE_CATEGORIES = {
  FRONTEND: "frontend",
  BACKEND: "backend",
  MOBILE: "mobile",
  DATA_SCIENCE: "data",
  DESIGN: "design",
  MARKETING: "marketing",
  BUSINESS: "business",
  DEVOPS: "devops",
  CYBERSECURITY: "cybersecurity",
  AI_ML: "ai-ml",
} as const;

// Course Status
export const COURSE_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  ARCHIVED: "archived",
  PENDING_REVIEW: "pending_review",
} as const;

// Enrollment Status
export const ENROLLMENT_STATUS = {
  ENROLLED: "enrolled",
  COMPLETED: "completed",
  DROPPED: "dropped",
  SUSPENDED: "suspended",
} as const;

// Lesson Types
export const LESSON_TYPES = {
  VIDEO: "video",
  TEXT: "text",
  QUIZ: "quiz",
  ASSIGNMENT: "assignment",
  LIVE: "live",
} as const;

// Notification Types
export const NOTIFICATION_TYPES = {
  COURSE_ENROLLMENT: "course_enrollment",
  LESSON_COMPLETED: "lesson_completed",
  COURSE_COMPLETED: "course_completed",
  ASSIGNMENT_DUE: "assignment_due",
  NEW_ANNOUNCEMENT: "new_announcement",
  PAYMENT_SUCCESS: "payment_success",
  CERTIFICATE_ISSUED: "certificate_issued",
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MAX_PAGE_SIZE: 100,
  DEFAULT_PAGE: 1,
} as const;

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  ALLOWED_VIDEO_TYPES: ["video/mp4", "video/webm", "video/ogg"],
  ALLOWED_DOCUMENT_TYPES: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
} as const;

// Form Validation
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
  PHONE_REGEX: /^\+?[\d\s\-\(\)]+$/,
} as const;

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: "MMM dd, yyyy",
  FULL: "MMMM dd, yyyy",
  TIME: "HH:mm",
  DATETIME: "MMM dd, yyyy HH:mm",
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
} as const;

// Time Durations (in milliseconds)
export const DURATIONS = {
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
  MONTH: 30 * 24 * 60 * 60 * 1000,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  GENERIC: "An unexpected error occurred. Please try again.",
  NETWORK: "Network error. Please check your connection.",
  UNAUTHORIZED: "You are not authorized to perform this action.",
  FORBIDDEN: "Access denied.",
  NOT_FOUND: "The requested resource was not found.",
  SERVER_ERROR: "Server error. Please try again later.",
  VALIDATION_FAILED: "Please check your input and try again.",
  SESSION_EXPIRED: "Your session has expired. Please log in again.",
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN: "Successfully logged in!",
  LOGOUT: "Successfully logged out!",
  REGISTER: "Account created successfully!",
  PROFILE_UPDATED: "Profile updated successfully!",
  PASSWORD_CHANGED: "Password changed successfully!",
  ENROLLMENT: "Successfully enrolled in course!",
  COURSE_COMPLETED: "Congratulations! Course completed!",
  LESSON_COMPLETED: "Lesson completed!",
  SETTINGS_SAVED: "Settings saved successfully!",
} as const;

// Loading Messages
export const LOADING_MESSAGES = {
  LOGGING_IN: "Logging in...",
  REGISTERING: "Creating account...",
  LOADING: "Loading...",
  SAVING: "Saving...",
  UPLOADING: "Uploading...",
  PROCESSING: "Processing...",
  ENROLLING: "Enrolling...",
} as const;

// Routes
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
  COURSES: "/courses",
  COURSE_DETAIL: "/courses/:id",
  PROFILE: "/profile",
  SETTINGS: "/settings",
  ADMIN: "/admin",
  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_USERS: "/admin/users",
  ADMIN_COURSES: "/admin/courses",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  VERIFY_EMAIL: "/verify-email",
  NOT_FOUND: "/404",
} as const;

// Query Keys (for React Query)
export const QUERY_KEYS = {
  COURSES: "courses",
  COURSE: "course",
  ENROLLED_COURSES: "enrolled-courses",
  USER_PROFILE: "user-profile",
  COURSE_PROGRESS: "course-progress",
  NOTIFICATIONS: "notifications",
  DASHBOARD_STATS: "dashboard-stats",
  COURSE_SECTIONS: "course-sections",
  LESSON_CONTENT: "lesson-content",
} as const;

// Local Storage Limits
export const STORAGE_LIMITS = {
  MAX_CACHE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_ITEMS: 1000,
  CACHE_EXPIRY: 24 * 60 * 60 * 1000, // 24 hours
} as const;

// Animation Durations (in milliseconds)
export const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 1000,
} as const;

// Z-Index Levels
export const Z_INDEX = {
  DROPDOWN: 1000,
  STICKY: 1020,
  MODAL_BACKDROP: 1040,
  MODAL: 1050,
  POPOVER: 1060,
  TOOLTIP: 1070,
  TOAST: 1080,
} as const;

// Feature Flags
export const FEATURES = {
  DARK_MODE: true,
  SOCIAL_LOGIN: false,
  LIVE_CHAT: false,
  PUSH_NOTIFICATIONS: true,
  OFFLINE_MODE: false,
  ANALYTICS: true,
  A_B_TESTING: false,
} as const;

// External Links
export const EXTERNAL_LINKS = {
  SUPPORT: "https://support.knovista.com",
  DOCUMENTATION: "https://docs.knovista.com",
  PRIVACY_POLICY: "https://knovista.com/privacy",
  TERMS_OF_SERVICE: "https://knovista.com/terms",
  SOCIAL: {
    TWITTER: "https://twitter.com/knovista",
    FACEBOOK: "https://facebook.com/knovista",
    LINKEDIN: "https://linkedin.com/company/knovista",
    YOUTUBE: "https://youtube.com/c/knovista",
  },
} as const;

// Environment
export const ENVIRONMENT = {
  DEVELOPMENT: "development",
  STAGING: "staging",
  PRODUCTION: "production",
} as const;

export const IS_DEVELOPMENT = process.env.NODE_ENV === ENVIRONMENT.DEVELOPMENT;
export const IS_PRODUCTION = process.env.NODE_ENV === ENVIRONMENT.PRODUCTION;
