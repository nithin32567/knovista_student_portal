import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface Course {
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
  thumbnail?: string;
  enrolled: boolean;
  progress: number;
  lastUpdated: string;
  language: string;
  prerequisites: string[];
  whatYouWillLearn: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
  videoUrl?: string;
  content?: string;
  order: number;
}

export interface CourseSection {
  id: string;
  title: string;
  lessons: Lesson[];
  order: number;
}

export interface EnrolledCourse extends Course {
  enrolledAt: string;
  lastAccessedAt: string;
  completedLessons: number;
  totalLessons: number;
  certificate?: {
    id: string;
    issuedAt: string;
    downloadUrl: string;
  };
}

interface CourseState {
  // All courses
  allCourses: Course[];

  // Enrolled courses
  enrolledCourses: EnrolledCourse[];

  // Current course being viewed
  currentCourse: Course | null;
  currentCourseSections: CourseSection[];

  // Filters and search
  searchQuery: string;
  selectedCategory: string;
  selectedLevel: string[];
  sortBy: "popular" | "newest" | "rating" | "price";

  // Loading states
  loading: boolean;
  enrolling: boolean;

  // Error handling
  error: string | null;

  // Pagination
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

const initialState: CourseState = {
  allCourses: [],
  enrolledCourses: [],
  currentCourse: null,
  currentCourseSections: [],
  searchQuery: "",
  selectedCategory: "all",
  selectedLevel: [],
  sortBy: "popular",
  loading: false,
  enrolling: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  pageSize: 12,
};

const courseSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    // Fetch courses
    fetchCoursesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCoursesSuccess: (
      state,
      action: PayloadAction<{ courses: Course[]; totalPages: number }>
    ) => {
      state.loading = false;
      state.allCourses = action.payload.courses;
      state.totalPages = action.payload.totalPages;
      state.error = null;
    },
    fetchCoursesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Fetch enrolled courses
    fetchEnrolledCoursesSuccess: (
      state,
      action: PayloadAction<EnrolledCourse[]>
    ) => {
      state.enrolledCourses = action.payload;
    },

    // Course enrollment
    enrollCourseStart: (state) => {
      state.enrolling = true;
      state.error = null;
    },
    enrollCourseSuccess: (state, action: PayloadAction<EnrolledCourse>) => {
      state.enrolling = false;
      state.enrolledCourses.push(action.payload);

      // Update the course in allCourses if it exists
      const courseIndex = state.allCourses.findIndex(
        (c) => c.id === action.payload.id
      );
      if (courseIndex !== -1) {
        state.allCourses[courseIndex].enrolled = true;
      }

      // Update current course if it's the same
      if (state.currentCourse?.id === action.payload.id) {
        state.currentCourse.enrolled = true;
      }
    },
    enrollCourseFailure: (state, action: PayloadAction<string>) => {
      state.enrolling = false;
      state.error = action.payload;
    },

    // Course progress
    updateCourseProgress: (
      state,
      action: PayloadAction<{
        courseId: string;
        progress: number;
        completedLessons: number;
      }>
    ) => {
      const { courseId, progress, completedLessons } = action.payload;

      // Update enrolled course
      const enrolledCourseIndex = state.enrolledCourses.findIndex(
        (c) => c.id === courseId
      );
      if (enrolledCourseIndex !== -1) {
        state.enrolledCourses[enrolledCourseIndex].progress = progress;
        state.enrolledCourses[enrolledCourseIndex].completedLessons =
          completedLessons;
        state.enrolledCourses[enrolledCourseIndex].lastAccessedAt =
          new Date().toISOString();
      }

      // Update current course if it's the same
      if (state.currentCourse?.id === courseId) {
        state.currentCourse.progress = progress;
      }
    },

    // Complete lesson
    completeLesson: (
      state,
      action: PayloadAction<{ courseId: string; lessonId: string }>
    ) => {
      const { courseId, lessonId } = action.payload;

      // Update lesson in current course sections
      state.currentCourseSections.forEach((section) => {
        const lesson = section.lessons.find((l) => l.id === lessonId);
        if (lesson) {
          lesson.completed = true;
        }
      });

      // Calculate new progress
      const totalLessons = state.currentCourseSections.reduce(
        (acc, section) => acc + section.lessons.length,
        0
      );
      const completedLessons = state.currentCourseSections.reduce(
        (acc, section) =>
          acc + section.lessons.filter((l) => l.completed).length,
        0
      );
      const progress =
        totalLessons > 0
          ? Math.round((completedLessons / totalLessons) * 100)
          : 0;

      // Update course progress
      courseSlice.caseReducers.updateCourseProgress(state, {
        type: "courses/updateCourseProgress",
        payload: { courseId, progress, completedLessons },
      });
    },

    // Set current course
    setCurrentCourse: (state, action: PayloadAction<Course>) => {
      state.currentCourse = action.payload;
    },
    setCurrentCourseSections: (
      state,
      action: PayloadAction<CourseSection[]>
    ) => {
      state.currentCourseSections = action.payload;
    },
    clearCurrentCourse: (state) => {
      state.currentCourse = null;
      state.currentCourseSections = [];
    },

    // Filters and search
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.currentPage = 1; // Reset to first page when searching
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
      state.currentPage = 1;
    },
    setSelectedLevel: (state, action: PayloadAction<string[]>) => {
      state.selectedLevel = action.payload;
      state.currentPage = 1;
    },
    setSortBy: (
      state,
      action: PayloadAction<"popular" | "newest" | "rating" | "price">
    ) => {
      state.sortBy = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },

    // Clear filters
    clearFilters: (state) => {
      state.searchQuery = "";
      state.selectedCategory = "all";
      state.selectedLevel = [];
      state.sortBy = "popular";
      state.currentPage = 1;
    },

    // Error handling
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchCoursesStart,
  fetchCoursesSuccess,
  fetchCoursesFailure,
  fetchEnrolledCoursesSuccess,
  enrollCourseStart,
  enrollCourseSuccess,
  enrollCourseFailure,
  updateCourseProgress,
  completeLesson,
  setCurrentCourse,
  setCurrentCourseSections,
  clearCurrentCourse,
  setSearchQuery,
  setSelectedCategory,
  setSelectedLevel,
  setSortBy,
  setCurrentPage,
  clearFilters,
  clearError,
} = courseSlice.actions;

export default courseSlice.reducer;

// Selectors
export const selectAllCourses = (state: { courses: CourseState }) =>
  state.courses.allCourses;
export const selectEnrolledCourses = (state: { courses: CourseState }) =>
  state.courses.enrolledCourses;
export const selectCurrentCourse = (state: { courses: CourseState }) =>
  state.courses.currentCourse;
export const selectCurrentCourseSections = (state: { courses: CourseState }) =>
  state.courses.currentCourseSections;
export const selectCourseFilters = (state: { courses: CourseState }) => ({
  searchQuery: state.courses.searchQuery,
  selectedCategory: state.courses.selectedCategory,
  selectedLevel: state.courses.selectedLevel,
  sortBy: state.courses.sortBy,
});
export const selectCoursePagination = (state: { courses: CourseState }) => ({
  currentPage: state.courses.currentPage,
  totalPages: state.courses.totalPages,
  pageSize: state.courses.pageSize,
});
export const selectCourseLoading = (state: { courses: CourseState }) =>
  state.courses.loading;
export const selectCourseEnrolling = (state: { courses: CourseState }) =>
  state.courses.enrolling;
export const selectCourseError = (state: { courses: CourseState }) =>
  state.courses.error;
