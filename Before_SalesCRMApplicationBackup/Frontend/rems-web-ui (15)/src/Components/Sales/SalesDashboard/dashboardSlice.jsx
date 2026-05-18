import { createAsyncThunk, createSlice, createSelector } from "@reduxjs/toolkit";
import { getDashboardSummary } from "../../BaseCommunication/action";

const initialState = {
  loading: false,
  error: null,  
  data: {}
};

export const fetchDashboardSummary = createAsyncThunk(
  "dashboard/fetchDashboardSummary",
  async ({ startDate = "", endDate = "", assignedTo = "", source = "", trendType = "" }, { rejectWithValue }) => {
    try {  
      const result = await getDashboardSummary(startDate, endDate, assignedTo, source, trendType);
    
      //backend returns array and total count
      const data = result?.data ?? {};            
      return data;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch dashboard");
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
      },
});

export const dashboardLoading = (state) => state.dashboard.loading;

export default dashboardSlice.reducer;