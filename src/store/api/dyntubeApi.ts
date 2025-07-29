// api/dyntubeApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  VIDEO_CONSTANTS,
  VIDEO_ENV_CONFIG,
  getVideoConfig,
} from "../../config/videoConfig";
import { getVideoErrorMessage, logVideoEvent } from "../../utils/dyntubeUtils";
import type { RootState } from "../store";

// DynTube API interfaces
export interface DynTubeVideo {
  id: string;
  title: string;
  description: string;
  duration: number;
  thumbnailUrl: string;
  streamUrl: string;
  qualities: Array<{
    label: string;
    url: string;
    resolution: string;
    bandwidth?: number;
  }>;
  subtitles?: Array<{
    language: string;
    url: string;
    format: "vtt" | "srt";
  }>;
  createdAt: string;
  updatedAt: string;
  fileSize?: number;
  format?: string;
  tags?: string[];
  visibility?: "public" | "private" | "unlisted";
}

export interface DynTubePlaybackSession {
  sessionId: string;
  videoId: string;
  userId: string;
  startTime: number;
  currentTime: number;
  completed: boolean;
  watchedPercentage: number;
  deviceInfo?: {
    userAgent: string;
    screenResolution: string;
    deviceType: "mobile" | "tablet" | "desktop";
  };
  qualityChanges?: Array<{
    timestamp: number;
    from: string;
    to: string;
    reason: "manual" | "auto" | "bandwidth";
  }>;
}

export interface DynTubeUploadResponse {
  videoId: string;
  uploadUrl: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
}

export const dyntubeApi = createApi({
  reducerPath: "dyntubeApi",
  baseQuery: fetchBaseQuery({
    baseUrl: VIDEO_ENV_CONFIG.api.baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      const config = getVideoConfig();

      if (token) {
        headers.set("authorization", `Bearer ${VIDEO_ENV_CONFIG.api.apiKey}`);
      }

      headers.set("Content-Type", "application/json");
      headers.set("User-Agent", navigator.userAgent);

      // Add debug headers in development
      if (config.debug.enabled) {
        headers.set("x-debug-mode", "true");
      }

      return headers;
    },
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || "30000"),
  }),
  tagTypes: ["Video", "PlaybackSession", "Upload"],
  endpoints: (builder) => ({
    getVideo: builder.query<DynTubeVideo, string>({
      query: (videoId) => `/videos/${videoId}`,
      providesTags: ["Video"],
      transformErrorResponse: (response, meta, arg) => {
        const error = getVideoErrorMessage(response);
        logVideoEvent("API_ERROR", {
          endpoint: "getVideo",
          videoId: arg,
          error,
        });
        return error;
      },
    }),

    getVideoStream: builder.query<
      {
        streamUrl: string;
        qualities: DynTubeVideo["qualities"];
        manifest?: string;
        drm?: {
          keySystem: string;
          licenseUrl: string;
        };
      },
      { videoId: string; quality?: string }
    >({
      query: ({ videoId, quality }) => {
        const config = getVideoConfig();
        const selectedQuality = quality || config.quality.default;
        return `/videos/${videoId}/stream?quality=${selectedQuality}`;
      },
      keepUnusedDataFor: 300, // 5 minutes cache
      transformErrorResponse: (response, meta, arg) => {
        const error = getVideoErrorMessage(response);
        logVideoEvent("STREAM_ERROR", {
          videoId: arg.videoId,
          quality: arg.quality,
          error,
        });
        return error;
      },
    }),

    createPlaybackSession: builder.mutation<
      DynTubePlaybackSession,
      {
        videoId: string;
        startTime?: number;
        deviceInfo?: DynTubePlaybackSession["deviceInfo"];
      }
    >({
      query: ({ videoId, startTime = 0, deviceInfo }) => {
        const config = getVideoConfig();

        return {
          url: "/playback/sessions",
          method: "POST",
          body: {
            videoId,
            startTime,
            deviceInfo,
            sessionMetadata: {
              userAgent: navigator.userAgent,
              referrer: document.referrer,
              timestamp: new Date().toISOString(),
              playerVersion: import.meta.env.VITE_APP_VERSION,
              debugMode: config.debug.enabled,
            },
          },
        };
      },
      invalidatesTags: ["PlaybackSession"],
      transformErrorResponse: (response) => getVideoErrorMessage(response),
    }),

    updatePlaybackSession: builder.mutation<
      DynTubePlaybackSession,
      {
        sessionId: string;
        currentTime: number;
        watchedPercentage?: number;
        completed?: boolean;
        qualityChanges?: DynTubePlaybackSession["qualityChanges"];
        events?: Array<{
          type: "play" | "pause" | "seek" | "buffer" | "error";
          timestamp: number;
          data?: any;
        }>;
      }
    >({
      query: ({ sessionId, ...data }) => ({
        url: `/playback/sessions/${sessionId}`,
        method: "PUT",
        body: {
          ...data,
          lastUpdated: new Date().toISOString(),
        },
      }),
      invalidatesTags: ["PlaybackSession"],
      transformErrorResponse: (response) => getVideoErrorMessage(response),
    }),

    getPlaybackSession: builder.query<
      DynTubePlaybackSession,
      { videoId: string; userId: string }
    >({
      query: ({ videoId, userId }) =>
        `/playback/sessions?videoId=${videoId}&userId=${userId}`,
      providesTags: ["PlaybackSession"],
      transformErrorResponse: (response) => getVideoErrorMessage(response),
    }),

    getVideoAnalytics: builder.query<
      {
        totalViews: number;
        averageWatchTime: number;
        completionRate: number;
        topQualities: Array<{ quality: string; percentage: number }>;
        viewsByDate: Array<{ date: string; views: number }>;
      },
      { videoId: string; timeRange?: "7d" | "30d" | "90d" | "1y" }
    >({
      query: ({ videoId, timeRange = "30d" }) =>
        `/analytics/videos/${videoId}?timeRange=${timeRange}`,
      keepUnusedDataFor: 60, // 1 minute cache for analytics
    }),

    uploadVideo: builder.mutation<DynTubeUploadResponse, FormData>({
      query: (formData) => {
        const config = getVideoConfig();

        // Add configuration to form data
        formData.append(
          "maxChunkSize",
          String(config.performance.uploadChunkSize)
        );
        formData.append(
          "maxConcurrentUploads",
          String(VIDEO_CONSTANTS.upload.maxConcurrentUploads)
        );

        return {
          url: "/videos/upload",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Video", "Upload"],
      transformErrorResponse: (response) => getVideoErrorMessage(response),
    }),

    getUploadProgress: builder.query<
      {
        uploadId: string;
        status: DynTubeUploadResponse["status"];
        progress: number;
        processingStage?:
          | "uploading"
          | "transcoding"
          | "optimizing"
          | "complete";
        estimatedTimeRemaining?: number;
      },
      string
    >({
      query: (uploadId) => `/uploads/${uploadId}/progress`,
      providesTags: ["Upload"],
      // Poll every 2 seconds during upload
      pollingInterval: 2000,
    }),

    updateVideo: builder.mutation<
      DynTubeVideo,
      {
        videoId: string;
        data: Partial<
          Pick<DynTubeVideo, "title" | "description" | "tags" | "visibility">
        >;
      }
    >({
      query: ({ videoId, data }) => ({
        url: `/videos/${videoId}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Video"],
      transformErrorResponse: (response) => getVideoErrorMessage(response),
    }),

    deleteVideo: builder.mutation<
      { success: boolean; message: string },
      string
    >({
      query: (videoId) => ({
        url: `/videos/${videoId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Video"],
      transformErrorResponse: (response) => getVideoErrorMessage(response),
    }),

    // Batch operations for better performance
    getMultipleVideos: builder.query<DynTubeVideo[], string[]>({
      query: (videoIds) => ({
        url: "/videos/batch",
        method: "POST",
        body: { videoIds },
      }),
      providesTags: ["Video"],
    }),

    // Video recommendations
    getRecommendedVideos: builder.query<
      DynTubeVideo[],
      {
        videoId?: string;
        userId?: string;
        limit?: number;
        tags?: string[];
      }
    >({
      query: ({ videoId, userId, limit = 10, tags = [] }) => {
        const params = new URLSearchParams();
        if (videoId) params.set("videoId", videoId);
        if (userId) params.set("userId", userId);
        params.set("limit", limit.toString());
        if (tags.length > 0) params.set("tags", tags.join(","));

        return `/recommendations?${params.toString()}`;
      },
      keepUnusedDataFor: 300, // 5 minutes cache
    }),
  }),
});

// Export hooks
export const {
  useGetVideoQuery,
  useGetVideoStreamQuery,
  useCreatePlaybackSessionMutation,
  useUpdatePlaybackSessionMutation,
  useGetPlaybackSessionQuery,
  useGetVideoAnalyticsQuery,
  useUploadVideoMutation,
  useGetUploadProgressQuery,
  useUpdateVideoMutation,
  useDeleteVideoMutation,
  useGetMultipleVideosQuery,
  useGetRecommendedVideosQuery,
} = dyntubeApi;
