import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

// Updated User interface to match your API response
interface Student {
  id: number;
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  mobile_no: string;
  alternate_mobile_no: string | null;
  parent_mobile_no: string | null;
  parent_name: string | null;
  address: string | null;
  location: string | null;
  pincode: string | null;
  state: string | null;
  email: string;
  username: string;
  profile_pic: string | null;
  qualification: string | null;
  last_login_on: string;
  status: string;
  forgot_pass_expiry: string | null;
  created_at: string;
  created_by: number;
  updated_at: string;
  updated_by: number;
}

// Login success response type
interface Poster {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  image: string;
  status: string;
}

interface LoginSuccessResponse {
  success: true;
  message: string;
  data: {
    student: Student;
    token: string;
    token_type: string;
    expires_in: number;
    posters: Poster[];
    intern_type?: string;
  };
}


// Forgot password response type
interface ForgotPasswordResponse {
  success: boolean;
  message: string;
  data?: any;
}

// Reset password response type
interface ResetPasswordResponse {
  success: boolean;
  message: string;
  data?: any;
}

interface StudentSection {
  section_code: string;
  section_name: string;
  section_duration: number;
  section_amount: string;
  section_status: string;
  cover_image: string;
  expected_start_date: string;
  expected_end_date: string;
  actual_start_date: string | null;
  actual_end_date: string | null;
  student_section_status: string;
  section_id: number;
  batch: {
    id: number;
    section_id: number;
    program_id: number;
    name: string;
    no_of_interns: number;
    batch_type: string;
    tutor_id: number;
    quality_analyst_id: number;
    placement_officer_id: number;
    batch_start_date: string;
    batch_end_date: string;
    status: string;
    created_by: number;
    updated_by: number;
    created_at: string;
    updated_at: string;
  };
}

interface StudentSectionsResponse {
  success: boolean;
  data: StudentSection[];
}

interface AddonCourseVideo {
  id: number;
  addon_course_id: number;
  title: string;
  description: string | null;
  dyntube_video_id: string;
  video_url?: string;
  thumbnail: string | null;
  thumbnail_url?: string | null;
  duration: number | null;
  priority: number;
  status?: "completed" | "not_completed";
  completed_datetime?: string | null;
  is_last_completed?: boolean;
}

interface AddonCourse {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  icon: string | null;
  cover_image: string | null;
  icon_url: string | null;
  cover_image_url: string | null;
  videos_count: number;
  videos?: AddonCourseVideo[];
}

interface AddonCourseListResponse {
  success: boolean;
  data: AddonCourse[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
}

interface StudentAddonCourseProgress {
  id: number;
  student_id?: number;
  addon_course_id?: number;
  start_datetime: string;
  last_updated: string;
  end_datetime: string | null;
  status: "in_progress" | "completed";
}

interface StudentAddonCourseDetailsResponse {
  success: boolean;
  data: {
    course: Pick<AddonCourse, "id" | "name" | "description">;
    progress: StudentAddonCourseProgress | null;
    total_videos: number;
    completed_videos: number;
    last_completed_video_id: number | null;
    videos: AddonCourseVideo[];
  };
}

interface StudentAddonCourseStartResponse {
  success: boolean;
  message: string;
  data: StudentAddonCourseProgress;
}

interface CompleteAddonCourseVideoResponse {
  success: boolean;
  message: string;
  data: {
    student_addon_course: StudentAddonCourseProgress;
    total_videos: number;
    completed_videos: number;
    completed_video_ids: number[];
  };
}

// Assessment interface for MCQ questions
interface Assessment {
  id: number;
  question: string;
  options: string; // JSON string containing options like {"Option1": "AA", "Option2": "BB", ...}
  answer: string; // JSON string containing correct answer like {"Answer1": "DD"}
  priority: number;
  status: number;
}

// Assessment submission interface
interface AssessmentAnswer {
  student_id: number;
  student_topic_id: number;
  topic_id: number;
  assessment_id: number;
  answer: string;
  marks: boolean;
}

interface AssessmentSubmission {
  answers: AssessmentAnswer[];
}

// Unlock module request interface
interface UnlockModuleRequest {
  student_id: number;
  program_id: number;
  section_id: number;
  next_module_id: number;
}

interface UnlockModuleResponse {
  success: boolean;
  message: string;
  data?: any;
}

// Updated Topic interface to include assessments
interface Topic {
  student_topic_id: number;
  topic_id: number;
  name: string;
  type: string; // Now includes "Video", "File", and "MCQ"
  file_url: string | null; // Can be null for MCQ types
  day_count: number;
  cover_image: string | null; // Can be null for MCQ types
  priority: number;
  status: string;
  student_topic_status: string;
  topic_started_at: string | null;
  topic_last_accessed_at: string | null;
  topic_completed_at: string | null;
  assessments?: Assessment[]; // Optional array of assessments for MCQ type topics
}

// Assessment submission response
interface AssessmentSubmissionResponse {
  success: boolean;
  message: string;
  data?: {
    score?: number;
    total_questions?: number;
    correct_answers?: number;
    results?: Array<{
      question_id: number;
      is_correct: boolean;
      user_answer: string;
      correct_answer: string;
    }>;
  };
}

interface Module {
  module_id: number;
  name: string;
  priority: number;
  status: string;
  student_module_status: string;
  unlock_requested_at: string | null;
  unlocked_at: string | null;
  topics: Topic[];
}

interface Batch {
  id: number;
  section_id: number;
  program_id: number;
  name: string;
  no_of_interns: number;
  batch_type: string;
  tutor_id: number;
  quality_analyst_id: number;
  batch_start_date: string;
  batch_end_date: string;
  status: string;
  created_by: number;
  updated_by: number;
  created_at: string | null;
  updated_at: string | null;
}

interface CourseSection {
  code: string;
  name: string;
  duration: number;
  amount: string;
  status: string;
  expected_start_date: string;
  expected_end_date: string;
  actual_start_date: string | null;
  actual_end_date: string | null;
  student_section_status: string;
  batch: Batch;
}

interface StudentSectionDetailsResponse {
  success: boolean;
  data: {
    section: CourseSection;
    modules: Module[];
  };
}

interface DyntubeVideoImage {
  xsUrl: string;
  smUrl: string;
  mdUrl: string;
  lgUrl: string;
}

interface DyntubeVideoOptions {
  autoplay: boolean;
  playerColor: string;
  playerSkin: string;
  controlsColor: string;
  seekButtons: boolean;
  volumeControl: boolean;
  preload: string;
  fullscreenControl: boolean;
  controls: boolean;
  stickyControls: boolean;
  defaultQuality: string;
  qualityControl: boolean;
  speedControl: boolean;
  fastForward: boolean;
  bigPlayControl: boolean;
  playControl: boolean;
  volume: number;
  loop: boolean;
  muted: boolean;
  linkSharing: boolean;
  modal: boolean;
  resumePlayback: boolean;
}

interface DyntubeVideoData {
  id: string;
  duration: string;
  projectId: string;
  accountKey: string;
  region: string;
  image: DyntubeVideoImage;
  captions: any[];
  smartCaptions: any[];
  aiCahpters: any[];
  key: string;
  channelKey: string;
  privateLink: string;
  iframeLink: string;
  hlsLink: string;
  planType: number;
  mp4Url: string;
  mp4Urls: string[];
  formats: {
    hls: boolean;
    mp4: boolean;
    options: {
      secureMp4: boolean;
    };
  };
  hlsUrl: string;
  hlsUrlWeb: string;
  title: string;
  description: string;
  options: DyntubeVideoOptions;
  tags: any[];
  version: number;
  sizeBytes: number;
  original: {
    height: number;
    width: number;
  };
  status: number;
  created: string;
}

interface DyntubeVideoResponse {
  success: boolean;
  data: DyntubeVideoData;
  timestamp: string;
}

// Mentors response interface
interface Mentor {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_no: string;
  profile_pic: string | null;
}

interface SectionBatch {
  student_section_id: number;
  batch_id: number;
  batch_name: string;
  expected_start_date: string;
  expected_end_date: string;
  actual_start_date: string | null;
  actual_end_date: string | null;
  status: string;
}

interface SectionMentors {
  personal_mentor: Mentor[];
  quality_analyst: Mentor[];
  placement_officer: Mentor[];
}

interface Section {
  section_id: number;
  section_name: string;
  section_code: string;
  batches: SectionBatch[];
  mentors: SectionMentors;
}

type MentorsResponse = {
  success: boolean;
  data: Section[];
};

// Student Dashboard response interface
interface LastSectionDetails {
  section_id: number;
  section_name: string;
  section_code: string;
  section_status: string;
  expected_start_date: string;
  expected_end_date: string;
  actual_start_date: string | null;
  actual_end_date: string | null;
  batch_name: string;
  program_name: string;
}

interface StudentDashboardResponse {
  success: boolean;
  data: {
    overall_progress: number;
    total_leave_taken: number;
    placement_percentage: number;
    todays_quote: string;
    information_message: string;
    last_section_details: LastSectionDetails;
  };
}

// Notifications response interface
interface Notification {
  id: number;
  student_id: number;
  message: string;
  status: "new" | "read";
  created_at: string;
  updated_at: string | null;
}

interface NotificationsResponse {
  success: boolean;
  data: {
    notifications: Notification[];
    new_count: number;
  };
}

interface MarkNotificationsViewedResponse {
  success: boolean;
  message: string;
  updated_count: number;
}

// Change password response interface
interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

// Ticket interfaces
interface Ticket {
  id: number;
  student_id: number;
  title: string;
  description: string;
  attachments: string[];
  assigned_to: number | null;
  assigned_by: number | null;
  status: string;
  replied_comment: string | null;
  replied_by: number | null;
  replied_on: string | null;
  reply_attachments: string[];
  created_at: string;
  updated_at: string;
}

interface CreateTicketResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    student_id: string;
    title: string;
    description: string;
    status: string;
    attachments: string[];
    created_at: string;
  };
}

interface TicketListResponse {
  success: boolean;
  data: Ticket[];
}

// Suggestion interfaces
interface SuggestionStudent {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_no: string;
}

interface Suggestion {
  id: number;
  student_id: number;
  student?: SuggestionStudent | null;
  suggesstion: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface CreateSuggestionResponse {
  success: boolean;
  message: string;
  data: Suggestion;
}

interface SuggestionListResponse {
  success: boolean;
  data: Suggestion[];
}

// Program extension interfaces
interface ProgramExtensionStudent {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_no: string;
}

interface ProgramExtensionBatch {
  id: number;
  name: string;
}

interface ProgramExtension {
  id: number;
  student: ProgramExtensionStudent;
  batch: ProgramExtensionBatch;
  status: string;
  created_at: string;
  updated_at: string;
}

interface CreateProgramExtensionResponse {
  success: boolean;
  message: string;
  data: ProgramExtension;
}

interface ProgramExtensionListResponse {
  success: boolean;
  data: ProgramExtension[];
}

// Daily quotes interfaces
interface DailyQuote {
  id: number;
  quote: string;
  status: string;
  created_at: string | null;
  updated_at: string | null;
}

interface DailyQuotesResponse {
  success: boolean;
  data: DailyQuote[];
}

// Leave interfaces
interface LeaveStudent {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  mobile_no: string;
}

interface Leave {
  id: number;
  student: LeaveStudent;
  start_date: string;
  end_date: string;
  no_of_days: number;
  reason: string;
  description: string;
  proof: string | null;
  status: "pending" | "approved" | "rejected" | "deleted";
  authorized_by: number | null;
  authorization_remark: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

interface LeaveListResponse {
  success: boolean;
  data: Leave[];
}

interface LeaveReason {
  id: number;
  name: string;
  status: string;
  created_by: number;
  updated_by: number;
  created_at: string | null;
  updated_at: string | null;
}

interface LeaveReasonsResponse {
  success: boolean;
  data: LeaveReason[];
}

interface CreateLeaveResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    student_id: string;
    start_date: string;
    end_date: string;
    no_of_days: number;
    reason_id: string;
    description: string;
    proof: string | null;
    status: string;
    created_by: number | null;
    updated_by: number | null;
    updated_at: string;
    created_at: string;
  };
}

interface CompleteCourseRequest {
  student_id: number;
  section_id: number;
}

interface CompleteCourseResponse {
  success: boolean;
  message: string;
  data: {
    student_id: number;
    section_id: number;
    student_section_id: number;
    completed_modules: number;
    completed_topics: number;
    actual_end_date: string | null;
  };
}

// Complete Topic interfaces
interface CompleteTopicRequest {
  student_topic_id: number;
}

interface CompleteTopicResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    student_id: number;
    student_section_module_id: number;
    topic_id: number;
    status: string;
    created_by: number;
    created_at: string;
    topic_started_by: number | null;
    topic_started_at: string | null;
    topic_last_accessed_at: string | null;
    topic_completed_at: string;
  };
}

export type ModulePerformanceStatus = "completed" | "active" | "new";

export interface ModulePerformance {
  student_section_module_id: number;
  student_section_id: number;
  status: ModulePerformanceStatus;
  performance: string | null;
  performance_description: string | null;
  performance_created_by: number | null;
  performance_created_at: string | null; // or Date if you parse it
}

export interface ModulePerformanceItem {
  module_id: number;
  module_name: string;
  module_priority: number;
  module_status: string; // or "Active" | "Inactive" if you have enum
  performance: ModulePerformance | null;
}

export interface ModulePerformanceResponse {
  success: boolean;
  data: ModulePerformanceItem[];
}

export interface StudentLiveClass {
  id: number;
  topic: string;
  section_name: string;
  start_datetime: string;
  end_datetime: string;
  duration: number;
  status: string;
  zoom_meeting?: { meeting_number: string; password: string } | null;
}

interface StudentLiveClassesResponse { success: boolean; data: StudentLiveClass[]; }
interface ZoomSignatureResponse { signature: string; userName?: string; userEmail?: string; }
interface ChatTokenResponse {
  accessToken: string;
  [key: string]: unknown;
}


// Get API base URL from environment variables with fallback
const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  // Remove trailing slash if present and add /v1 if not already included

  return envUrl;
};

// Base query with authentication
const baseQuery = fetchBaseQuery({
  baseUrl: getApiBaseUrl(),
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000,
  prepareHeaders: (headers, { getState, endpoint }) => {
    // Get token from auth state
    const token = (getState() as RootState).auth.token;

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    // Don't set content-type for FormData (browser will set it with boundary)
    if (endpoint !== "createTicket" && endpoint !== "createLeaveRequest") {
      headers.set("content-type", "application/json");
    }
    return headers;
  },
});

// Enhanced base query with error handling
const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  let result = await baseQuery(args, api, extraOptions);

  // Handle 401 errors (unauthorized)
  if (result.error && result.error.status === 401) {
    // Logout user if token is invalid
    api.dispatch({ type: "auth/logout" });
  }

  // Add debugging in development
  if (import.meta.env.VITE_ENABLE_DEBUG && import.meta.env.DEV) {
    console.log("API Request:", args);
    console.log("API Response:", result);
  }

  return result;
};

// API endpoints
export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "User",
    "Enrollment",
    "Progress",
    "Course",
    "Video",
    "Assessment",
    "Mentors",
    "Dashboard",
    "Notifications",
    "Tickets",
    "Suggestions",
    "ProgramExtensions",
    "DailyQuotes",
    "Leaves",
    "LeaveReasons",
    "ModulePerformance",
    "LiveClasses",
    "AddonCourses",
  ],
  endpoints: (builder) => ({
    getStudentLiveClasses: builder.query<StudentLiveClassesResponse, { month: number; year: number }>({
      // The API determines the student's assigned classes from the bearer token.
      // Do not send a student ID from the browser.
      query: ({ month, year }) => ({ url: `/student/live-classes?type=month&month=${String(month).padStart(2, "0")}&year=${year}`, method: "GET" }),
      providesTags: ["LiveClasses"],
    }),
    getZoomMeetingSignature: builder.mutation<ZoomSignatureResponse, { meetingNumber: string; role: 0 }>({
      query: (body) => ({ url: "/student/zoom/meeting-signature", method: "POST", body }),
    }),
    getChatToken: builder.mutation<ChatTokenResponse, void>({
      query: () => ({
        url: "/chat/token",
        method: "POST",
      }),
    }),
    // Authentication endpoints
    // Updated login endpoint in your apiSlice.ts
    login: builder.mutation<
      LoginSuccessResponse,
      { login: string; password: string; rememberMe?: boolean }
    >({
      query: (credentials) => ({
        url: "/student/login", // Updated based on your API structure
        method: "POST",
        body: credentials,
      }),
      transformErrorResponse: (response: any) => {
        // Transform error response to extract message
        return {
          status: response.status,
          data: response.data as unknown,
          message: response.data?.message || "Login failed",
        };
      },
    }),

    loginStatus: builder.mutation<
      { success: boolean; message?: string }, // Adjust response type as per your API
      { student_id: string; login_type: "login" | "logout" }
    >({
      query: (payload) => ({
        url: "/students/login-status",
        method: "POST",
        body: payload,
      }),
      transformErrorResponse: (response: any) => {
        return {
          status: response.status,
          data: response.data as unknown,
          message: response.data?.message || "Action failed",
        };
      },
    }),


    // Updated forgot password endpoint
    forgotPassword: builder.mutation<ForgotPasswordResponse, { email: string }>(
      {
        query: (data) => ({
          url: "/student/forgot-password", // Updated based on your API structure
          method: "POST",
          body: data,
        }),
        transformErrorResponse: (response: any) => {
          return {
            status: response.status,
            data: response.data as unknown,
            message: response.data?.message || "Failed to send OTP",
          };
        },
      }
    ),

    // New reset password endpoint
    resetPassword: builder.mutation<
      ResetPasswordResponse,
      {
        otp: string;
        email: string;
        password: string;
        password_confirmation: string;
      }
    >({
      query: (data) => ({
        url: "/student/reset-password", // Based on your API structure from the images
        method: "POST",
        body: data,
      }),
      transformErrorResponse: (response: any) => {
        return {
          status: response.status,
          data: response.data as unknown,
          message: response.data?.message || "Failed to reset password",
        };
      },
    }),

    // Student change password endpoint
    studentChangePassword: builder.mutation<
      ChangePasswordResponse,
      {
        student_id: number;
        current_password: string;
        new_password: string;
        new_password_confirmation: string;
      }
    >({
      query: (data) => ({
        url: "/student/change-password",
        method: "POST",
        body: data,
      }),
      transformErrorResponse: (response: any) => {
        return {
          status: response.status,
          data: response.data as unknown,
          message: response.data?.message || "Failed to change password",
        };
      },
    }),

    // Course

    getStudentSections: builder.query<
      StudentSectionsResponse,
      { student_id: number }
    >({
      query: ({ student_id }) => ({
        url: "/student/getStudentSections",
        method: "POST",
        body: { student_id },
      }),
      providesTags: ["Enrollment"],
    }),

    getStudentAddonCourses: builder.query<
      AddonCourseListResponse,
      { name?: string; page?: number; per_page?: number } | void
    >({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters?.name) params.set("name", filters.name);
        if (filters?.page) params.set("page", String(filters.page));
        if (filters?.per_page) params.set("per_page", String(filters.per_page));
        const query = params.toString();

        return {
          url: `/student/addon-courses${query ? `?${query}` : ""}`,
          method: "GET",
        };
      },
      providesTags: (result) => [
        { type: "AddonCourses", id: "LIST" },
        ...(result?.data.map((course) => ({ type: "AddonCourses" as const, id: course.id })) ?? []),
      ],
    }),

    getStudentAddonCourseDetails: builder.query<
      StudentAddonCourseDetailsResponse,
      { id: number }
    >({
      query: ({ id }) => ({
        url: `/student/addon-courses/${id}/videos`,
        method: "GET",
      }),
      providesTags: (_result, _error, { id }) => [{ type: "AddonCourses", id }],
    }),

    startStudentAddonCourse: builder.mutation<
      StudentAddonCourseStartResponse,
      { id: number }
    >({
      query: ({ id }) => ({
        url: `/student/addon-courses/${id}/start`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "AddonCourses", id }],
    }),

    completeStudentAddonCourseVideo: builder.mutation<
      CompleteAddonCourseVideoResponse,
      { student_id: number; addon_course_id: number; addon_course_video_id: number }
    >({
      query: (body) => ({
        url: "/addon-courses/videos/complete",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { addon_course_id }) => [
        { type: "AddonCourses", id: addon_course_id },
        { type: "AddonCourses", id: "LIST" },
      ],
    }),

    // Course Details
    getStudentSectionDetails: builder.query<
      StudentSectionDetailsResponse,
      { student_id: number; section_id: number }
    >({
      query: (data) => ({
        url: "/student/getStudentSectionDetails",
        method: "POST",
        body: data,
      }),
      providesTags: (_result, _error, { section_id }) => [
        { type: "Course", id: section_id },
        "Progress",
      ],
    }),

    // Assesment submission for MCQ topics
    // New endpoint for submitting MCQ assessments
    submitAssessment: builder.mutation<
      AssessmentSubmissionResponse,
      AssessmentSubmission
    >({
      query: (data) => ({
        url: "/student-sections/assessment-answers",
        method: "POST",
        body: data,
      }),
      // Invalidate related cache tags to refresh data after submission
      invalidatesTags: ["Progress", "Course"],
    }),

    getAssessmentResults: builder.query<
      {
        success: boolean;
        data: {
          topic_id: number;
          score: number;
          total_questions: number;
          correct_answers: number;
          submission_date: string;
          results: Array<{
            question_id: number;
            question: string;
            user_answer: string;
            correct_answer: string;
            is_correct: boolean;
          }>;
        };
      },
      { student_id: number; topic_id: number }
    >({
      query: (data) => ({
        url: "/student/getAssessmentResults", // Adjust URL based on your API
        method: "POST",
        body: data,
      }),
      providesTags: (_result, _error, { topic_id }) => [
        { type: "Assessment", id: topic_id },
      ],
    }),

    // Get assessment answers for completed assessments
    getAssessmentAnswers: builder.query<
      {
        success: boolean;
        data: Array<{
          correct_answer: string;
          assessment_id: number;
          question: string;
          options: string; // JSON string
          answer: string; // Student's answer
          marks: number; // 0 or 1
        }>;
      },
      { student_id: number; topic_id: number }
    >({
      query: ({ student_id, topic_id }) => ({
        url: `/student/assessment-answers?student_id=${student_id}&topic_id=${topic_id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, { topic_id }) => [
        { type: "Assessment", id: topic_id },
      ],
    }),

    // Unlock next module
    requestUnlockNextModule: builder.mutation<
      UnlockModuleResponse,
      UnlockModuleRequest
    >({
      query: (data) => ({
        url: "/student-sections/request-unlock-next-module",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Progress", "Course"],
    }),

    // Complete Topic - NEW ENDPOINT
    completeStudentTopic: builder.mutation<
      CompleteTopicResponse,
      CompleteTopicRequest
    >({
      query: ({ student_topic_id }) => ({
        url: "/student-section-topics/complete",
        method: "POST",
        body: { student_topic_id },
      }),
      invalidatesTags: ["Progress", "Course"],
    }),

    // Dyn Tube

    getDyntubeVideo: builder.query<DyntubeVideoResponse, { video_id: string }>({
      query: ({ video_id }) => ({
        url: "https://api.knovistatech.in/dyntube.php", // Your Dyntube API endpoint
        method: "POST",
        body: { video_id },
      }),
      providesTags: (_result, _error, { video_id }) => [
        { type: "Video", id: video_id },
      ],
    }),

    // Statistics endpoints
    getDashboardStats: builder.query<
      {
        totalStudents: number;
        totalCourses: number;
        totalEnrollments: number;
        revenue: number;
        recentActivities: Array<{
          id: string;
          type: string;
          description: string;
          timestamp: string;
          user: string;
        }>;
      },
      void
    >({
      query: () => "/admin/dashboard/stats",
    }),

    getStudentStats: builder.query<
      {
        enrolledCourses: number;
        completedCourses: number;
        hoursLearned: number;
        certificates: number;
        streakDays: number;
        recentActivity: Array<{
          id: string;
          type: string;
          description: string;
          timestamp: string;
        }>;
      },
      void
    >({
      query: () => "/student/dashboard/stats",
    }),

    // Get student mentors
    getStudentMentors: builder.query<MentorsResponse, { student_id: number }>({
      query: (data) => ({
        url: "/student-sections/mentors",
        method: "POST",
        body: data,
      }),
      providesTags: ["Mentors"],
    }),

    // Get student dashboard
    getStudentDashboard: builder.query<
      StudentDashboardResponse,
      { student_id: number }
    >({
      query: ({ student_id }) => ({
        url: `/student/dashboard?student_id=${student_id}`,
        method: "GET",
      }),
      providesTags: ["Dashboard"],
    }),

    // Get student notifications
    getStudentNotifications: builder.query<
      NotificationsResponse,
      { student_id: number }
    >({
      query: ({ student_id }) => ({
        url: `/student/notifications?student_id=${student_id}`,
        method: "GET",
      }),
      providesTags: ["Notifications"],
    }),

    // Mark all notifications as viewed
    markNotificationsViewed: builder.mutation<
      MarkNotificationsViewedResponse,
      { student_id: number }
    >({
      query: ({ student_id }) => ({
        url: `/student/notifications/mark-viewed`,
        method: "POST",
        body: { student_id },
      }),
      invalidatesTags: ["Notifications"],
    }),

    // Create ticket
    createTicket: builder.mutation<CreateTicketResponse, FormData>({
      query: (formData) => ({
        url: "/student/tickets",
        method: "POST",
        body: formData,
        // Remove content-type header to let browser set it with boundary for FormData
        headers: {},
      }),
      invalidatesTags: ["Tickets"],
    }),

    // Get ticket list
    getTicketList: builder.query<TicketListResponse, { student_id: number }>({
      query: ({ student_id }) => ({
        url: `/student/tickets/list?student_id=${student_id}`,
        method: "GET",
      }),
      providesTags: ["Tickets"],
    }),

    // Create suggestion
    createSuggestion: builder.mutation<
      CreateSuggestionResponse,
      { student_id: number; suggesstion: string }
    >({
      query: (data) => ({
        url: "/suggestions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Suggestions"],
    }),

    // Get suggestions
    getSuggestions: builder.query<
      SuggestionListResponse,
      { student_id: number; keyword?: string }
    >({
      query: ({ student_id, keyword }) => {
        const params = new URLSearchParams();
        params.append("student_id", student_id.toString());
        if (keyword) params.append("keyword", keyword);

        return {
          url: `/suggestions?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Suggestions"],
    }),

    // Create program extension
    createProgramExtension: builder.mutation<
      CreateProgramExtensionResponse,
      { batch_id: number }
    >({
      query: (data) => ({
        url: "/program-extensions",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["ProgramExtensions"],
    }),

    // Get program extensions
    getProgramExtensions: builder.query<
      ProgramExtensionListResponse,
      { student_id: number }
    >({
      query: ({ student_id }) => {
        const params = new URLSearchParams();
        params.append("student_id", student_id.toString());

        return {
          url: `/student/program-extensions?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["ProgramExtensions"],
    }),

    // Get daily quotes
    getDailyQuotes: builder.query<DailyQuotesResponse, void>({
      query: () => ({
        url: "/daily-quotes",
        method: "GET",
      }),
      providesTags: ["DailyQuotes"],
    }),

    // Get student leaves
    getStudentLeaves: builder.query<
      LeaveListResponse,
      {
        student_id: number;
        reason_id?: number;
        date_from?: string;
        date_to?: string;
        status?: string;
      }
    >({
      query: ({ student_id, reason_id, date_from, date_to, status }) => {
        const params = new URLSearchParams();
        params.append("student_id", student_id.toString());
        if (reason_id) params.append("reason_id", reason_id.toString());
        if (date_from) params.append("date_from", date_from);
        if (date_to) params.append("date_to", date_to);
        if (status) params.append("status", status);

        return {
          url: `/student-leaves?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: ["Leaves"],
    }),

    // Get leave reasons
    getLeaveReasons: builder.query<LeaveReasonsResponse, void>({
      query: () => ({
        url: "/leave-reasons",
        method: "GET",
      }),
      providesTags: ["LeaveReasons"],
    }),

    // Create leave request
    createLeaveRequest: builder.mutation<CreateLeaveResponse, FormData>({
      query: (formData) => ({
        url: "/student-leaves",
        method: "POST",
        body: formData,
        headers: {},
      }),
      invalidatesTags: ["Leaves"],
    }),

    // Get program extensions
  getModulePerformance: builder.query<ModulePerformanceResponse, { student_id: number }>({
  query: ({ student_id }) => ({
    url: `/students/${student_id}/module-performance`,
    method: "GET",
  }),
  providesTags: ["ModulePerformance"],
}),

  completeSection: builder.mutation<
    CompleteCourseResponse,
    CompleteCourseRequest
  >({
    query: ({ student_id, section_id }) => ({
      url: "/student-sections/complete-course",
      method: "POST",
      body: { student_id, section_id },
    }),
    // Invalidate related cache tags to refresh data after completion
    invalidatesTags: ["Progress", "Course", "Enrollment"],
  }),

  }),
});

// Export hooks for usage in components
export const {
  // Auth hooks
  useLoginMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation, // New hook for reset password

  // User hooks
  useStudentChangePasswordMutation,

  // Get students section query
  useGetStudentSectionsQuery,
  useGetStudentAddonCoursesQuery,
  useGetStudentAddonCourseDetailsQuery,
  useStartStudentAddonCourseMutation,
  useCompleteStudentAddonCourseVideoMutation,

  // Get Section Details
  useGetStudentSectionDetailsQuery,

  // Assessment hooks
  useSubmitAssessmentMutation,
  useGetAssessmentResultsQuery,
  useGetAssessmentAnswersQuery,

  // Module unlock hooks
  useRequestUnlockNextModuleMutation,
  useCompleteSectionMutation,

  // Topic completion hook - NEW HOOK
  useCompleteStudentTopicMutation,

  // Get video
  useGetDyntubeVideoQuery,

  // Stats hooks
  useGetDashboardStatsQuery,
  useGetStudentStatsQuery,

  // Mentors hooks
  useGetStudentMentorsQuery,

  // Dashboard hooks
  useGetStudentDashboardQuery,

  // Notifications hooks
  useGetStudentNotificationsQuery,
  useMarkNotificationsViewedMutation,

  // Tickets hooks
  useCreateTicketMutation,
  useGetTicketListQuery,

  // Suggestions hooks
  useCreateSuggestionMutation,
  useGetSuggestionsQuery,

  // Program extension hooks
  useCreateProgramExtensionMutation,
  useGetProgramExtensionsQuery,

  // Daily quotes hooks
  useGetDailyQuotesQuery,

  // Leaves hooks
  useGetStudentLeavesQuery,
  useGetLeaveReasonsQuery,
  useCreateLeaveRequestMutation,

  // Module performance
  useGetModulePerformanceQuery,

  useGetStudentLiveClassesQuery,
  useGetZoomMeetingSignatureMutation,
  useGetChatTokenMutation,

  // Login Status
  useLoginStatusMutation,
} = apiSlice;
