import {
  Course,
  EnrolledCourse,
  CourseSection,
} from "../store/slices/courseSlice";

// API base URL - replace with your actual API endpoint
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "/api/v1";

// Types
interface CourseFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  level?: string[];
  sortBy?: "popular" | "newest" | "rating" | "price";
  priceRange?: { min: number; max: number };
  duration?: { min: number; max: number };
  instructor?: string;
}

interface CourseResponse {
  success: boolean;
  courses?: Course[];
  totalPages?: number;
  totalCount?: number;
  error?: string;
}

interface EnrollmentResponse {
  success: boolean;
  enrollment?: EnrolledCourse;
  message?: string;
  error?: string;
}

interface ProgressData {
  courseId: string;
  lessonId: string;
  completed: boolean;
  timeSpent?: number;
  progress?: number;
}

interface CourseStats {
  totalEnrollments: number;
  avgRating: number;
  completionRate: number;
  totalStudents: number;
  recentEnrollments: Array<{
    userId: string;
    userName: string;
    enrolledAt: string;
  }>;
}

class CourseService {
  private getAuthHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    const token =
      localStorage.getItem("knovista-token") ||
      sessionStorage.getItem("knovista-token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
  }

  // Get all courses with filters
  async getCourses(filters: CourseFilters = {}): Promise<CourseResponse> {
    try {
      const queryParams = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            value.forEach((v) => queryParams.append(key, v.toString()));
          } else if (typeof value === "object") {
            queryParams.append(key, JSON.stringify(value));
          } else {
            queryParams.append(key, value.toString());
          }
        }
      });

      const response = await fetch(`${API_BASE_URL}/courses?${queryParams}`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch courses",
        };
      }

      return {
        success: true,
        courses: data.courses,
        totalPages: data.totalPages,
        totalCount: data.totalCount,
      };
    } catch (error) {
      console.error("Get courses error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get course by ID
  async getCourseById(
    courseId: string
  ): Promise<{ success: boolean; course?: Course; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch course",
        };
      }

      return {
        success: true,
        course: data.course,
      };
    } catch (error) {
      console.error("Get course error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get enrolled courses for current user
  async getEnrolledCourses(): Promise<{
    success: boolean;
    courses?: EnrolledCourse[];
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/enrolled`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch enrolled courses",
        };
      }

      return {
        success: true,
        courses: data.courses,
      };
    } catch (error) {
      console.error("Get enrolled courses error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Enroll in a course
  async enrollInCourse(courseId: string): Promise<EnrollmentResponse> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/enroll`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to enroll in course",
        };
      }

      return {
        success: true,
        enrollment: data.enrollment,
        message: data.message || "Successfully enrolled in course",
      };
    } catch (error) {
      console.error("Enroll course error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Unenroll from a course
  async unenrollFromCourse(
    courseId: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/unenroll`,
        {
          method: "POST",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to unenroll from course",
        };
      }

      return {
        success: true,
        message: data.message || "Successfully unenrolled from course",
      };
    } catch (error) {
      console.error("Unenroll course error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get course sections and lessons
  async getCourseSections(
    courseId: string
  ): Promise<{ success: boolean; sections?: CourseSection[]; error?: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/sections`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch course sections",
        };
      }

      return {
        success: true,
        sections: data.sections,
      };
    } catch (error) {
      console.error("Get course sections error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get lesson content
  async getLessonContent(
    courseId: string,
    lessonId: string
  ): Promise<{
    success: boolean;
    lesson?: {
      id: string;
      title: string;
      content: string;
      videoUrl?: string;
      attachments?: Array<{ name: string; url: string }>;
    };
    error?: string;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/lessons/${lessonId}`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch lesson content",
        };
      }

      return {
        success: true,
        lesson: data.lesson,
      };
    } catch (error) {
      console.error("Get lesson content error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Update lesson progress
  async updateLessonProgress(
    progressData: ProgressData
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${progressData.courseId}/lessons/${progressData.lessonId}/progress`,
        {
          method: "PUT",
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            completed: progressData.completed,
            timeSpent: progressData.timeSpent,
            progress: progressData.progress,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to update lesson progress",
        };
      }

      return {
        success: true,
        message: data.message || "Progress updated successfully",
      };
    } catch (error) {
      console.error("Update lesson progress error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get course progress for user
  async getCourseProgress(courseId: string): Promise<{
    success: boolean;
    progress?: {
      progress: number;
      completedLessons: string[];
      lastAccessedAt: string;
      timeSpent: number;
    };
    error?: string;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/progress`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch course progress",
        };
      }

      return {
        success: true,
        progress: data.progress,
      };
    } catch (error) {
      console.error("Get course progress error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get course categories
  async getCourseCategories(): Promise<{
    success: boolean;
    categories?: string[];
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/categories`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch categories",
        };
      }

      return {
        success: true,
        categories: data.categories,
      };
    } catch (error) {
      console.error("Get categories error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Rate and review a course
  async rateCourse(
    courseId: string,
    rating: number,
    review?: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/${courseId}/rate`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ rating, review }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to rate course",
        };
      }

      return {
        success: true,
        message: data.message || "Course rated successfully",
      };
    } catch (error) {
      console.error("Rate course error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get course reviews
  async getCourseReviews(
    courseId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    success: boolean;
    reviews?: Array<{
      id: string;
      userId: string;
      userName: string;
      rating: number;
      review: string;
      createdAt: string;
    }>;
    totalPages?: number;
    error?: string;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/reviews?page=${page}&limit=${limit}`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch reviews",
        };
      }

      return {
        success: true,
        reviews: data.reviews,
        totalPages: data.totalPages,
      };
    } catch (error) {
      console.error("Get course reviews error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get course statistics (for instructors/admins)
  async getCourseStats(
    courseId: string
  ): Promise<{ success: boolean; stats?: CourseStats; error?: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/${courseId}/stats`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch course statistics",
        };
      }

      return {
        success: true,
        stats: data.stats,
      };
    } catch (error) {
      console.error("Get course stats error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Search courses
  async searchCourses(
    query: string,
    filters: Omit<CourseFilters, "search"> = {}
  ): Promise<CourseResponse> {
    return this.getCourses({ ...filters, search: query });
  }

  // Get recommended courses
  async getRecommendedCourses(
    limit: number = 6
  ): Promise<{ success: boolean; courses?: Course[]; error?: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/recommended?limit=${limit}`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch recommended courses",
        };
      }

      return {
        success: true,
        courses: data.courses,
      };
    } catch (error) {
      console.error("Get recommended courses error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }

  // Get popular courses
  async getPopularCourses(
    limit: number = 6
  ): Promise<{ success: boolean; courses?: Course[]; error?: string }> {
    return this.getCourses({ limit, sortBy: "popular" });
  }

  // Get featured courses
  async getFeaturedCourses(
    limit: number = 6
  ): Promise<{ success: boolean; courses?: Course[]; error?: string }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/courses/featured?limit=${limit}`,
        {
          method: "GET",
          headers: this.getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || "Failed to fetch featured courses",
        };
      }

      return {
        success: true,
        courses: data.courses,
      };
    } catch (error) {
      console.error("Get featured courses error:", error);
      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  }
}

// Export singleton instance
export const courseService = new CourseService();
export default courseService;
