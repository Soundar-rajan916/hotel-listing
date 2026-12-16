import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ITEMS_PER_PAGE } from "../../constants";
import {
  createHotelApi,
  deleteHotelApi,
  fetchHotelByIdApi,
  fetchHotelsApi,
  updateHotelApi,
} from "../../services/hotelApi";

const extractErrorMessage = (error, fallbackMessage) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (typeof error.response?.data === "string" && error.response.data.trim()) {
    if (error.response.data.includes("File too large")) {
      return "Image file size must be 5 MB or less.";
    }
    if (error.response.data.includes("Only JPG, PNG and WEBP")) {
      return "Only JPG, PNG, and WEBP images are allowed.";
    }
  }
  if (error.code === "ERR_NETWORK" || !error.response) {
    return "Unable to connect to the server. Please verify the backend is running.";
  }
  return error.message || fallbackMessage;
};

export const fetchHotels = createAsyncThunk(
  "hotels/fetchHotels",
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await fetchHotelsApi(params);
      return data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Failed to fetch hotels."));
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  "hotels/fetchHotelById",
  async (id, { rejectWithValue }) => {
    try {
      const data = await fetchHotelByIdApi(id);
      return data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Failed to fetch hotel details."));
    }
  }
);

export const createHotel = createAsyncThunk(
  "hotels/createHotel",
  async (formData, { rejectWithValue }) => {
    try {
      const data = await createHotelApi(formData);
      return data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Failed to create hotel."));
    }
  }
);

export const updateHotel = createAsyncThunk(
  "hotels/updateHotel",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const data = await updateHotelApi(id, formData);
      return data;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Failed to update hotel."));
    }
  }
);

export const deleteHotel = createAsyncThunk(
  "hotels/deleteHotel",
  async (id, { rejectWithValue }) => {
    try {
      const data = await deleteHotelApi(id);
      return { id, ...data };
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Failed to delete hotel."));
    }
  }
);

const initialState = {
  hotels: [],
  selectedHotel: null,
  loading: false,
  submitting: false,
  deletingId: null,
  error: null,
  successMessage: null,
  total: 0,
  page: 1,
  limit: ITEMS_PER_PAGE,
  totalPages: 0,
};

const hotelSlice = createSlice({
  name: "hotels",
  initialState,
  reducers: {
    clearSelectedHotel: (state) => {
      state.selectedHotel = null;
    },
    clearHotelError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all hotels
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.hotels = action.payload.hotels || [];
        state.total = action.payload.total ?? 0;
        state.page = action.payload.page ?? 1;
        state.limit = action.payload.limit ?? state.limit;
        state.totalPages = action.payload.totalPages ?? 0;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch hotels.";
      })

      // Fetch hotel by ID
      .addCase(fetchHotelById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedHotel = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedHotel = action.payload.data || null;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch hotel details.";
        state.selectedHotel = null;
      })

      // Create hotel
      .addCase(createHotel.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.submitting = false;
        if (action.payload.data) {
          state.hotels = [action.payload.data, ...state.hotels];
          state.total += 1;
        }
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to create hotel.";
      })

      // Update hotel
      .addCase(updateHotel.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload.data;
        if (updated) {
          state.selectedHotel = updated;
          state.hotels = state.hotels.map((hotel) =>
            String(hotel.id) === String(updated.id) ? updated : hotel
          );
        }
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload || "Failed to update hotel.";
      })

      // Delete hotel
      .addCase(deleteHotel.pending, (state, action) => {
        state.deletingId = action.meta.arg;
        state.error = null;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.deletingId = null;
        state.successMessage =
          action.payload.message || "Hotel deleted successfully.";
        const deletedId = action.payload.id;
        state.hotels = state.hotels.filter(
          (hotel) => String(hotel.id) !== String(deletedId)
        );
        state.total = Math.max(0, state.total - 1);
        if (
          state.selectedHotel &&
          String(state.selectedHotel.id) === String(deletedId)
        ) {
          state.selectedHotel = null;
        }
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.deletingId = null;
        state.error = action.payload || "Failed to delete hotel.";
      });
  },
});

export const {
  clearSelectedHotel,
  clearHotelError,
  clearSuccessMessage,
} = hotelSlice.actions;
export default hotelSlice.reducer;
