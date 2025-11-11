import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchFeed = createAsyncThunk(
  'video/fetchFeed',
  async ({ page = 1 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/videos/feed?page=${page}&limit=10`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to load feed');
    }
  }
);

export const toggleLike = createAsyncThunk(
  'video/toggleLike',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/videos/${videoId}/like`);
      return { videoId, liked: response.data.liked };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to like video');
    }
  }
);

export const trackView = createAsyncThunk(
  'video/trackView',
  async ({ videoId, watchDuration, completed }, { rejectWithValue }) => {
    try {
      await api.post(`/videos/${videoId}/view`, { watchDuration, completed });
      return videoId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error?.message || 'Failed to track view');
    }
  }
);

const videoSlice = createSlice({
  name: 'video',
  initialState: {
    feed: [],
    currentIndex: 0,
    loading: false,
    error: null,
    hasMore: true,
    page: 1,
  },
  reducers: {
    setCurrentIndex: (state, action) => {
      state.currentIndex = action.payload;
    },
    resetFeed: (state) => {
      state.feed = [];
      state.currentIndex = 0;
      state.page = 1;
      state.hasMore = true;
    },
  },
  extraReducers: (builder) => {
    // Fetch feed
    builder.addCase(fetchFeed.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchFeed.fulfilled, (state, action) => {
      state.loading = false;
      state.feed = [...state.feed, ...action.payload.videos];
      state.hasMore = action.payload.pagination.hasMore;
      state.page = action.payload.pagination.page;
    });
    builder.addCase(fetchFeed.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Toggle like
    builder.addCase(toggleLike.fulfilled, (state, action) => {
      const video = state.feed.find(v => v.id === action.payload.videoId);
      if (video && !video.isContextualContent) {
        video.isLiked = action.payload.liked;
        video.likeCount = video.likeCount + (action.payload.liked ? 1 : -1);
      }
    });
  },
});

export const { setCurrentIndex, resetFeed } = videoSlice.actions;
export default videoSlice.reducer;
