// Base Types
export type ID = string | number;

export type Status = "idle" | "loading" | "success" | "error";

export type Theme = "light" | "dark" | "system";

export type UserRole = "student" | "instructor" | "admin";

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";

export type CourseCategory =
  | "frontend"
  | "backend"
  | "mobile"
  | "data"
  | "design"
  | "marketing"
  | "business"
  | "devops"
  | "cybersecurity"
  | "ai-ml";

export type CourseStatus =
  | "draft"
  | "published"
  | "archived"
  | "pending_review";

export type EnrollmentStatus =
  | "enrolled"
  | "completed"
  | "dropped"
  | "suspended";

export type LessonType = "video" | "text" | "quiz" | "assignment" | "live";

export type NotificationType =
  | "course_enrollment"
  | "lesson_completed"
  | "course_completed"
  | "assignment_due"
  | "new_announcement"
  | "payment_success"
  | "certificate_issued";

export type SortOrder = "asc" | "desc";

export type SortBy =
  | "popular"
  | "newest"
  | "rating"
  | "price"
  | "title"
  | "duration";

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
  details?: Record<string, any>;
}

// User Types
export interface BaseUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User extends BaseUser {
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
  preferences?: UserPreferences;
  isEmailVerified: boolean;
  lastLoginAt?: string;
}

export interface UserPreferences {
  theme: Theme;
  language: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  marketingEmails: boolean;
}

export interface UserProfile extends User {
  enrolledCoursesCount: number;
  completedCoursesCount: number;
  certificatesCount: number;
  totalLearningTime: number;
}

// Course Types
export interface BaseCourse {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorId: string;
  category: CourseCategory;
  level: CourseLevel;
  duration: string;
  price: number;
  currency: string;
  thumbnail?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Course extends BaseCourse {
  students: number;
  rating: number;
  reviewsCount: number;
  status: CourseStatus;
  language: string;
  subtitles: string[];
  prerequisites: string[];
  learningObjectives: string[];
  targetAudience: string[];
  lastUpdated: string;
  isEnrolled?: boolean;
  isFeatured: boolean;
  discount?: {
    percentage: number;
    validUntil: string;
  };
}

export interface CourseDetail extends Course {
  instructor: {
    id: string;
    name: string;
    avatar?: string;
    bio?: string;
    rating: number;
    studentsCount: number;
    coursesCount: number;
  };
  sections: CourseSection[];
  reviews: CourseReview[];
  faqs: FAQ[];
  requirements: string[];
  features: string[];
  certificateIncluded: boolean;
  lifetime: boolean;
  downloadableResources: boolean;
  mobileAccess: boolean;
}

export interface EnrolledCourse extends Course {
  enrolledAt: string;
  lastAccessedAt: string;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  timeSpent: number;
  nextLessonId?: string;
  certificate?: Certificate;
  canReview: boolean;
  userRating?: number;
}

export interface CourseSection {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
  duration: string;
  isLocked: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  type: LessonType;
  duration: string;
  order: number;
  isCompleted: boolean;
  isLocked: boolean;
  videoUrl?: string;
  content?: string;
  attachments?: Attachment[];
  quiz?: Quiz;
  assignment?: Assignment;
}

export interface CourseReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
  helpful: number;
  isHelpful?: boolean;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  order: number;
}

// Learning Types
export interface LearningProgress {
  courseId: string;
  userId: string;
  progress: number;
  completedLessons: string[];
  currentLessonId?: string;
  timeSpent: number;
  lastAccessedAt: string;
  startedAt: string;
  completedAt?: string;
}

export interface Certificate {
  id: string;
  userId: string;
  courseId: string;
  courseName: string;
  instructorName: string;
  issuedAt: string;
  certificateUrl: string;
  verificationCode: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  questions: QuizQuestion[];
  timeLimit?: number;
  attempts: number;
  passingScore: number;
  userScore?: number;
  userAttempts?: number;
  isCompleted: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: "multiple_choice" | "true_false" | "short_answer";
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  points: number;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  instructions: string;
  dueDate?: string;
  maxScore: number;
  submissions: AssignmentSubmission[];
  attachments?: Attachment[];
}

export interface AssignmentSubmission {
  id: string;
  userId: string;
  content: string;
  attachments?: Attachment[];
  submittedAt: string;
  score?: number;
  feedback?: string;
  gradedAt?: string;
  gradedBy?: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedAt: string;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  courseUpdates: boolean;
  assignments: boolean;
  announcements: boolean;
  marketing: boolean;
}

// Search and Filter Types
export interface SearchFilters {
  query?: string;
  category?: CourseCategory;
  level?: CourseLevel[];
  price?: "free" | "paid" | "all";
  duration?: {
    min: number;
    max: number;
  };
  rating?: number;
  instructor?: string;
  language?: string;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
}

export interface SearchResult<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  filters: SearchFilters;
}

// Dashboard Types
export interface StudentDashboardStats {
  enrolledCourses: number;
  completedCourses: number;
  hoursLearned: number;
  certificates: number;
  streakDays: number;
  currentStreak: number;
  averageProgress: number;
  recentActivity: ActivityItem[];
}

export interface AdminDashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalInstructors: number;
  revenue: number;
  newEnrollments: number;
  activeUsers: number;
  completionRate: number;
  averageRating: number;
  recentActivity: ActivityItem[];
  topCourses: Course[];
  revenueChart: ChartData[];
  enrollmentChart: ChartData[];
}

export interface InstructorDashboardStats {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
  newEnrollments: number;
  completionRate: number;
  recentReviews: CourseReview[];
  coursePerformance: CoursePerformance[];
}

export interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  userId?: string;
  userName?: string;
  courseId?: string;
  courseName?: string;
  metadata?: Record<string, any>;
}

export interface CoursePerformance {
  courseId: string;
  courseName: string;
  enrollments: number;
  completions: number;
  revenue: number;
  rating: number;
  reviews: number;
}

export interface ChartData {
  label: string;
  value: number;
  date?: string;
  category?: string;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  agreeToTerms: boolean;
  newsletter: boolean;
}

export interface ForgotPasswordForm {
  email: string;
}

export interface ResetPasswordForm {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ProfileForm {
  firstName: string;
  lastName: string;
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
}

export interface CourseForm {
  title: string;
  description: string;
  category: CourseCategory;
  level: CourseLevel;
  price: number;
  currency: string;
  language: string;
  prerequisites: string[];
  learningObjectives: string[];
  targetAudience: string[];
  tags: string[];
  thumbnail?: File;
  isFeatured: boolean;
}

// Settings Types
export interface AppSettings {
  theme: Theme;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: "12h" | "24h";
  currency: string;
}

export interface PrivacySettings {
  profileVisibility: "public" | "private" | "friends";
  showEmail: boolean;
  showProgress: boolean;
  showCertificates: boolean;
  allowMessages: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  loginAlerts: boolean;
  sessionTimeout: number;
  trustedDevices: TrustedDevice[];
}

export interface TrustedDevice {
  id: string;
  name: string;
  type: string;
  lastUsed: string;
  location: string;
  isActive: boolean;
}

// Payment Types
export interface PaymentMethod {
  id: string;
  type: "card" | "paypal" | "bank";
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: "payment" | "refund" | "subscription";
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "cancelled";
  courseId?: string;
  courseName?: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
  completedAt?: string;
}

export interface Subscription {
  id: string;
  plan: "basic" | "premium" | "enterprise";
  status: "active" | "cancelled" | "expired" | "past_due";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  amount: number;
  currency: string;
}

// Utility Types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type ValueOf<T> = T[keyof T];

export type NonEmptyArray<T> = [T, ...T[]];

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

// Event Types
export interface AppEvent {
  type: string;
  timestamp: string;
  userId?: string;
  sessionId: string;
  data?: Record<string, any>;
}

export interface AnalyticsEvent extends AppEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
}

// Error Types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface AppError extends Error {
  code?: string;
  status?: number;
  details?: Record<string, any>;
}

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingProps {
  isLoading: boolean;
  loadingText?: string;
  size?: "sm" | "md" | "lg";
}

export interface ErrorProps {
  error: string | Error;
  onRetry?: () => void;
  showRetry?: boolean;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Navigation Types
export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon?: React.ReactNode;
  badge?: string | number;
  children?: NavItem[];
  roles?: UserRole[];
  isExternal?: boolean;
}

export interface Breadcrumb {
  label: string;
  path?: string;
  isActive?: boolean;
}

// Modal and Dialog Types
export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl";
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
}

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
}

// File Upload Types
export interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  onUpload: (files: File[]) => void;
  onError?: (error: string) => void;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedAt: string;
  progress?: number;
  error?: string;
}
