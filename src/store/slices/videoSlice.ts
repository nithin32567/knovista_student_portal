// slices/videoSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface VideoState {
  currentVideoId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLoading: boolean;
  error: string | null;
  playbackRate: number;
  quality: string;
  isFullscreen: boolean;
  isMuted: boolean;
}

const initialState: VideoState = {
  currentVideoId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 80,
  isLoading: false,
  error: null,
  playbackRate: 1,
  quality: "720p",
  isFullscreen: false,
  isMuted: false,
};

const videoSlice = createSlice({
  name: "video",
  initialState,
  reducers: {
    setCurrentVideo: (state, action: PayloadAction<string>) => {
      state.currentVideoId = action.payload;
      state.currentTime = 0;
      state.isPlaying = false;
      state.error = null;
    },
    togglePlayPause: (state) => {
      state.isPlaying = !state.isPlaying;
    },
    setPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload;
    },
    setDuration: (state, action: PayloadAction<number>) => {
      state.duration = action.payload;
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = action.payload;
      state.isMuted = action.payload === 0;
    },
    toggleMute: (state) => {
      state.isMuted = !state.isMuted;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setPlaybackRate: (state, action: PayloadAction<number>) => {
      state.playbackRate = action.payload;
    },
    setQuality: (state, action: PayloadAction<string>) => {
      state.quality = action.payload;
    },
    setFullscreen: (state, action: PayloadAction<boolean>) => {
      state.isFullscreen = action.payload;
    },
    resetVideoState: (state) => {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setCurrentVideo,
  togglePlayPause,
  setPlaying,
  setCurrentTime,
  setDuration,
  setVolume,
  toggleMute,
  setLoading,
  setError,
  setPlaybackRate,
  setQuality,
  setFullscreen,
  resetVideoState,
} = videoSlice.actions;

export default videoSlice.reducer;
