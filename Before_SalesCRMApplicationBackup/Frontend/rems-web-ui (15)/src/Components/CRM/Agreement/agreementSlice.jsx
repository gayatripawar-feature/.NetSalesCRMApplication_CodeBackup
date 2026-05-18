import { createAsyncThunk, createSlice, createSelector, createEntityAdapter } from "@reduxjs/toolkit";
import { 
  getAgreementAPI, 
  getAgreementPOAAPI,
  getAgreementLocationAPI,
  scheduleAgreementAPI,
  viewAgreementChecklistAPI,
  updateAgreementChecklistAPI
} from "../../BaseCommunication/action";

//Adapter
const agreementAdapter = createEntityAdapter({
  selectId: (agreement) => agreement.agreementId, // change if your id key is different
  sortComparer: (a, b) => b.agreementId - a.agreementId, // optional (latest first)
});


const initialState = agreementAdapter.getInitialState({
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

export const fetchAgreements = createAsyncThunk(
  "agreement/fetchAgreements",
  async ({ searchText = "", fromDate = "", toDate = "", pageNo = 0, pageSize = 10 }, { rejectWithValue }) => {
    try {  
      const apiPage = pageNo + 1;
      const result = await getAgreementAPI(searchText, fromDate, toDate, apiPage, pageSize);
      
      const data = result?.data?.pagedRecords ?? [];
      const totalCount = result?.data?.totalRecords ?? 0;
      return { data, totalCount};
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch agreement");
    }
  }
);

export const fetchAgreementsPOA = createAsyncThunk(
  "agreement/fetchAgreementsPOA",
  async ({ propertyId = 0 }, { rejectWithValue }) => {
    try { 
      const result = await getAgreementPOAAPI(propertyId);      
      return result?.data;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch agreement poa");
    }
  }
);

export const fetchAgreementsLocation = createAsyncThunk(
  "agreement/fetchAgreementsLocation",
  async ({ propertyId = 0 }, { rejectWithValue }) => {
    try { 
      const result = await getAgreementLocationAPI(propertyId);      
      return result?.data;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch agreement location");
    }
  }
);

export const scheduleAgreement = createAsyncThunk(
  "agreement/scheduleAgreement",
  async ({ agreementId = 0, payload }, { rejectWithValue }) => {
    try { 
      const result = await scheduleAgreementAPI(agreementId, payload);      
      return result?.data;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to schedule agreement");
    }
  }
);

export const viewAgreementChecklist = createAsyncThunk(
  "agreement/viewAgreementChecklist",
  async ({ agreementId = 0 }, { rejectWithValue }) => {
    try { 
      const result = await viewAgreementChecklistAPI(agreementId);      
      return result?.data;
    } catch (e) {
      return rejectWithValue(e?.message || "Not Found Checklist Details For given agreementId");
    }
  }
);

export const editAgreementChecklist = createAsyncThunk(
  "agreement/editAgreementChecklist",
  async ({ agreementId = 0, payload }, { rejectWithValue }) => {
    try { 
      const result = await updateAgreementChecklistAPI(agreementId, payload);      
      return result;
    } catch (e) {
      return rejectWithValue(e?.message || "Not Found Checklist Details For given agreementId");
    }
  }
);

const agreementSlice = createSlice({
  name: "agreement",
  initialState,
  reducers: {
    clearAgreements: (state) => {
      agreementAdapter.removeAll(state);
      state.totalCount = 0;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchAgreements.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAgreements.fulfilled, (state, action) => {
        state.loading = false;

        const { data, totalCount } = action.payload;

        // This replaces manual entities/ids
        agreementAdapter.setAll(state, data);

        // store metadata
        state.totalCount = totalCount;
      })
      .addCase(fetchAgreements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAgreementsPOA.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAgreementsPOA.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(fetchAgreementsPOA.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to get poa list"; 
      })
      .addCase(fetchAgreementsLocation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAgreementsLocation.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(fetchAgreementsLocation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to get poa location"; 
      })
      .addCase(scheduleAgreement.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(scheduleAgreement.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(scheduleAgreement.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to schedule agreement"; 
      })
      .addCase(viewAgreementChecklist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(viewAgreementChecklist.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data;
      })
      .addCase(viewAgreementChecklist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Not found checklist details for given agreement id"; 
      })
      .addCase(editAgreementChecklist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editAgreementChecklist.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload.data.data;
        state.message = action.payload.data.message;
      })
      .addCase(editAgreementChecklist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Not found checklist details for given agreement id"; 
      })
    },
});

export default agreementSlice.reducer;

// Adapter selectors
export const {
  selectAll: selectAllAgreements
} = agreementAdapter.getSelectors((state) => state.agreement);

// Custom selectors
export const selectAgreementsLoading = (state) => state.agreement.loading;
export const selectTotalCount = (state) => state.agreement.totalCount;
export const selectPageNo = (state) => state.agreement.pageNo;