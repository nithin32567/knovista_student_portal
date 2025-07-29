import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../store";

interface User {
  id: string;
  email: string;
  name: string;
  role: "student" | "admin" | "instructor";
  firstName?: string;
  lastName?: string;
  avatar?: string;
  createdAt?: string;
  lastLogin?: string;
}

// Temporary interfaces to avoid import issues
interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorId: string;
  category: string;
  duration: string;
  students: number;
  rating: number;
  reviews: number;
  price: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  image: string;
  enrolled: boolean;
  progress: number;
  lastUpdated: string;
  language: string;
  prerequisites: string[];
  whatYouWillLearn: string[];
  createdAt: string;
  updatedAt: string;
}

interface EnrolledCourse extends Course {
  enrolledAt: string;
  lastAccessedAt: string;
  completedLessons: number;
  totalLessons: number;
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
  prepareHeaders: (headers, { getState }) => {
    // Get token from auth state
    const token = (getState() as RootState).auth.token;

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    headers.set("content-type", "application/json");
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
  tagTypes: ["User", "Course", "Enrollment", "Progress"],
  endpoints: (builder) => ({
    // Authentication endpoints
    login: builder.mutation<
      { user: User; token: string },
      { login: string; password: string; rememberMe?: boolean }
    >({
      query: (credentials) => ({
        url: "/student/login",
        method: "POST",
        body: credentials,
      }),
    }),

    register: builder.mutation<
      { user: User; token: string },
      {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        role: "student" | "instructor";
      }
    >({
      query: (userData) => ({
        url: "/auth/register",
        method: "POST",
        body: userData,
      }),
    }),

    forgotPassword: builder.mutation<{ message: string }, { email: string }>({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: data,
      }),
    }),

    resetPassword: builder.mutation<
      { message: string },
      { token: string; password: string }
    >({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: data,
      }),
    }),

    // User endpoints
    getProfile: builder.query<User, void>({
      query: () => "/user/profile",
      providesTags: ["User"],
    }),

    updateProfile: builder.mutation<User, Partial<User>>({
      query: (userData) => ({
        url: "/user/profile",
        method: "PUT",
        body: userData,
      }),
      invalidatesTags: ["User"],
    }),

    changePassword: builder.mutation<
      { message: string },
      { currentPassword: string; newPassword: string }
    >({
      query: (data) => ({
        url: "/user/change-password",
        method: "POST",
        body: data,
      }),
    }),

    // Course endpoints
    getCourses: builder.query<
      { courses: Course[]; totalPages: number; totalCount: number },
      {
        page?: number;
        limit?: number;
        search?: string;
        category?: string;
        level?: string[];
        sortBy?: string;
      }
    >({
      query: (params) => ({
        url: "/courses",
        params,
      }),
      providesTags: ["Course"],
    }),

    getCourseById: builder.query<Course, string>({
      query: (id) => `/courses/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Course", id }],
    }),

    getEnrolledCourses: builder.query<EnrolledCourse[], void>({
      query: () => "/courses/enrolled",
      providesTags: ["Enrollment"],
    }),

    enrollInCourse: builder.mutation<EnrolledCourse, { courseId: string }>({
      query: (data) => ({
        url: "/courses/enroll",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Enrollment", "Course"],
    }),

    unenrollFromCourse: builder.mutation<
      { message: string },
      { courseId: string }
    >({
      query: (data) => ({
        url: "/courses/unenroll",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Enrollment", "Course"],
    }),

    // Course progress endpoints
    getCourseProgress: builder.query<
      { progress: number; completedLessons: string[]; lastAccessedAt: string },
      { courseId: string }
    >({
      query: ({ courseId }) => `/courses/${courseId}/progress`,
      providesTags: (_result, _error, { courseId }) => [
        { type: "Progress", id: courseId },
      ],
    }),

    updateLessonProgress: builder.mutation<
      { message: string },
      {
        courseId: string;
        lessonId: string;
        completed: boolean;
        timeSpent?: number;
      }
    >({
      query: (data) => ({
        url: `/courses/${data.courseId}/lessons/${data.lessonId}/progress`,
        method: "PUT",
        body: { completed: data.completed, timeSpent: data.timeSpent },
      }),
      invalidatesTags: (_result, _error, { courseId }) => [
        { type: "Progress", id: courseId },
        "Enrollment",
      ],
    }),

    // Course content endpoints
    getCourseSections: builder.query<
      Array<{
        id: string;
        title: string;
        lessons: Array<{
          id: string;
          title: string;
          duration: string;
          completed: boolean;
          videoUrl?: string;
          order: number;
        }>;
        order: number;
      }>,
      { courseId: string }
    >({
      query: ({ courseId }) => `/courses/${courseId}/sections`,
      providesTags: (_result, _error, { courseId }) => [
        { type: "Course", id: courseId },
      ],
    }),

    getLessonContent: builder.query<
      {
        id: string;
        title: string;
        content: string;
        videoUrl?: string;
        attachments?: Array<{ name: string; url: string }>;
      },
      { courseId: string; lessonId: string }
    >({
      query: ({ courseId, lessonId }) =>
        `/courses/${courseId}/lessons/${lessonId}`,
    }),

    // Admin endpoints (if user is admin)
    createCourse: builder.mutation<
      Course,
      Omit<
        Course,
        | "id"
        | "students"
        | "rating"
        | "reviews"
        | "enrolled"
        | "progress"
        | "createdAt"
        | "updatedAt"
      >
    >({
      query: (courseData) => ({
        url: "/admin/courses",
        method: "POST",
        body: courseData,
      }),
      invalidatesTags: ["Course"],
    }),

    updateCourse: builder.mutation<
      Course,
      { id: string; data: Partial<Course> }
    >({
      query: ({ id, data }) => ({
        url: `/admin/courses/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Course", id },
        "Course",
      ],
    }),

    deleteCourse: builder.mutation<{ message: string }, { id: string }>({
      query: ({ id }) => ({
        url: `/admin/courses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Course"],
    }),

    getUsers: builder.query<
      {
        users: User[];
        totalPages: number;
        totalCount: number;
      },
      {
        page?: number;
        limit?: number;
        search?: string;
        role?: string;
      }
    >({
      query: (params) => ({
        url: "/admin/users",
        params,
      }),
      providesTags: ["User"],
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
  }),
});

// Export hooks for usage in components
export const {
  // Auth hooks
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,

  // User hooks
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,

  // Course hooks
  useGetCoursesQuery,
  useGetCourseByIdQuery,
  useGetEnrolledCoursesQuery,
  useEnrollInCourseMutation,
  useUnenrollFromCourseMutation,

  // Progress hooks
  useGetCourseProgressQuery,
  useUpdateLessonProgressMutation,

  // Content hooks
  useGetCourseSectionsQuery,
  useGetLessonContentQuery,

  // Admin hooks
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useGetUsersQuery,

  // Stats hooks
  useGetDashboardStatsQuery,
  useGetStudentStatsQuery,
} = apiSlice;
