// slices/courseSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
  hasMaterials: boolean;
  videoId?: string; // DynTube video ID
  description?: string;
  thumbnailUrl?: string;
}

export interface CourseSection {
  id: string;
  title: string;
  progress: string;
  duration: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  sections: CourseSection[];
}

export interface CourseState {
  currentCourse: Course | null;
  currentLesson: string | null;
  expandedSections: string[];
  isLoading: boolean;
  error: string | null;
  progress: { [lessonId: string]: number }; // Progress percentage for each lesson
}

const initialState: CourseState = {
  currentCourse: null,
  currentLesson: null,
  expandedSections: [],
  isLoading: false,
  error: null,
  progress: {},
};

const courseSlice = createSlice({
  name: "course",
  initialState,
  reducers: {
    setCurrentCourse: (state, action: PayloadAction<Course>) => {
      state.currentCourse = action.payload;
      state.expandedSections =
        action.payload.sections.length > 0
          ? [action.payload.sections[0].id]
          : [];
    },
    setCurrentLesson: (state, action: PayloadAction<string>) => {
      state.currentLesson = action.payload;
    },
    toggleSection: (state, action: PayloadAction<string>) => {
      const sectionId = action.payload;
      const index = state.expandedSections.indexOf(sectionId);
      if (index > -1) {
        state.expandedSections.splice(index, 1);
      } else {
        state.expandedSections.push(sectionId);
      }
    },
    setLessonProgress: (
      state,
      action: PayloadAction<{ lessonId: string; progress: number }>
    ) => {
      state.progress[action.payload.lessonId] = action.payload.progress;
    },
    markLessonComplete: (state, action: PayloadAction<string>) => {
      const lessonId = action.payload;
      state.progress[lessonId] = 100;

      // Mark lesson as completed in course data
      if (state.currentCourse) {
        for (const section of state.currentCourse.sections) {
          const lesson = section.lessons.find((l) => l.id === lessonId);
          if (lesson) {
            lesson.completed = true;
            break;
          }
        }
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setCurrentCourse,
  setCurrentLesson,
  toggleSection,
  setLessonProgress,
  markLessonComplete,
  setLoading,
  setError,
} = courseSlice.actions;

export default courseSlice.reducer;
