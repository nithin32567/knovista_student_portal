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
interface LoginSuccessResponse {
  success: true;
  message: string;
  data: {
    student: Student;
    token: string;
    token_type: string;
    expires_in: number;
  };
}

interface StudentSection {
  section_code: string;
  section_name: string;
  section_duration: number;
  section_amount: string;
  section_status: string;
  expected_start_date: string;
  expected_end_date: string;
  actual_start_date: string | null;
  actual_end_date: string | null;
  student_section_status: string;
  section_id: number;
}

interface StudentSectionsResponse {
  success: boolean;
  data: StudentSection[];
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
  tagTypes: ["User", "Enrollment", "Progress"],
  endpoints: (builder) => ({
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
  useForgotPasswordMutation,
  useResetPasswordMutation,

  // User hooks
  useChangePasswordMutation,

  // Get students section query
  useGetStudentSectionsQuery,

  // Stats hooks
  useGetDashboardStatsQuery,
  useGetStudentStatsQuery,
} = apiSlice;
