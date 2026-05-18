import { createAsyncThunk, createSlice, createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { getBookingListAPI, addBookingAPI, addHLApplicabilityAPI, editHLApplicabilityAPI, getHLApplicabilityAPI, deleteBookingAPI } from "../BaseCommunication/action";

//Adapter
const homeLoanAdapter = createEntityAdapter({
  selectId: (booking) => booking.id, // change if your id key is different
  sortComparer: (a, b) => b.id - a.id, // optional (latest first)
});

const initialState = homeLoanAdapter.getInitialState({
  loading: false,
  error: null,

  // pagination + filters
  pageNo: 0,
  pageSize: 10,
  totalCount: 0,

  searchText: "",
  fromDate: "",
  toDate: "",
});

export const fetchBookings = createAsyncThunk(
  "bookings/fetchBookings",
  async ({ searchText = "", fromDate = "", toDate = "", pageNo = 0, pageSize = 10 }, { rejectWithValue }) => {
    try {  
      const apiPage = pageNo + 1;
      const result = await getBookingListAPI(searchText, fromDate, toDate, apiPage, pageSize);
      
      const data = result?.data?.pagedRecords ?? [];
      const totalCount = result?.data?.totalRecords ?? 0;
            
      return { searchText, fromDate, toDate, pageNo, pageSize, data, totalCount};
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch bookings");
    }
  }
);

export const updateFundingType  = createAsyncThunk(
  "bookings/updateFundingType ",
  async ( {payload, fundingType}, { rejectWithValue }) => {
    try {  
      const result = await addBookingAPI(payload);
      
      const bookingId = result?.data?.bookingId ?? [];
      const message = result?.message ?? "";
            
      return { bookingId, fundingType, message };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to edit booking");
    }
  }
);

export const addHomeLoanApplication = createAsyncThunk(
  "homeLoan/addHomeLoanApplication",
  async (payload, { rejectWithValue }) => {
    try {  
      const result = await addHLApplicabilityAPI(payload);
      const message = result?.message || "Home loan details added successfully";
      const data = result?.data || {};
      return { data, message };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to add home loan details");
    } 
  }  
);

export const editHomeLoanApplication = createAsyncThunk(
  "homeLoan/editHomeLoanApplication",
  async (payload, { rejectWithValue }) => {
    try {  
      const result = await editHLApplicabilityAPI(payload);
      const message = result?.message || "Home loan details updated successfully";
      const data = result?.data || {};
      return { data, message };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to update home loan details");
    } 
  }  
);

export const getHomeLoanApplication = createAsyncThunk(
  "homeLoan/getHomeLoanApplication",
  async ({ unitId }, { rejectWithValue }) => {
    try {  
      const result = await getHLApplicabilityAPI(unitId);      
      const data = result?.data || {};
      return { data };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to get home loan details");
    } 
  }  
);

export const deleteBooking = createAsyncThunk(
  "homeLoan/deleteBooking",
  async (payload, { rejectWithValue }) => {
    try {  
      const result = await deleteBookingAPI(payload); 
      return { result };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to delete booking");
    } 
  }  
);

const homeLoanSlice = createSlice({
  name: "homeLoan",
  initialState,
  reducers: {
    clearBookings: (state) => {
      homeLoanAdapter.removeAll(state);
      state.totalCount = 0;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;

        const { data, totalCount, pageNo, pageSize, searchText, fromDate, toDate } =
          action.payload;

        // This replaces manual entities/ids
        homeLoanAdapter.setAll(state, data);

        // store metadata
        state.totalCount = totalCount;
        state.pageNo = pageNo;
        state.pageSize = pageSize;
        state.searchText = searchText;
        state.fromDate = fromDate;
        state.toDate = toDate;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateFundingType.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateFundingType.fulfilled, (state, action) => {
        state.loading = false;
        const { bookingId, fundingType } = action.payload;

        const existing = state.entities[bookingId];
        if (existing) {
            existing.fundingType = fundingType;           
        }
      })
      .addCase(updateFundingType.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to edit funding type";
      })
      .addCase(addHomeLoanApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addHomeLoanApplication.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message; // Store success message
        state.data = action.payload.data; // Store created home loan id
      })
      .addCase(addHomeLoanApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to add home loan details";
      })
      .addCase(editHomeLoanApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editHomeLoanApplication.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload.message; 
        state.data = action.payload.data;
      })
      .addCase(editHomeLoanApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to update home loan details";      
      })
      .addCase(getHomeLoanApplication.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getHomeLoanApplication.fulfilled, (state, action) => {
        state.loading = false;        
        state.data = action.payload.data; // Store fetched home loan details
      })
      .addCase(getHomeLoanApplication.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to get home loan details";      
       })
      .addCase(deleteBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })  
      .addCase(deleteBooking.fulfilled, (state, action) => {
        state.loading = false;        
         state.data = action.payload?.result;  
      })
      .addCase(deleteBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to delete booking";      
       });
  },
});

export const { clearBookings } = homeLoanSlice.actions;
export default homeLoanSlice.reducer;

// Adapter selectors
export const {
  selectAll: selectAllBookings,
  selectById: selectBookingById,
  selectIds: selectBookingIds,
} = homeLoanAdapter.getSelectors((state) => state.homeLoan);

// Custom selectors
export const selectBookingsLoading = (state) => state.homeLoan.loading;
export const selectTotalCount = (state) => state.homeLoan.totalCount;
export const selectPageNo = (state) => state.homeLoan.pageNo;