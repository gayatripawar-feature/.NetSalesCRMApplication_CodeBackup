import { createAsyncThunk, createSlice, createSelector } from "@reduxjs/toolkit";
import { getFinancedBankListAPI, getFinancedBankerListAPI, addBankAPI, updateBankAPI, deleteBankAPI, addBankerAPI, updateBankerAPI, deleteBankerAPI, uploadAPFLetter} from "../BaseCommunication/action";

// --- thunks ---
export const fetchBanks = createAsyncThunk(
  "banks/fetchBanks",
  async ({ page = 0, pageSize = 10, search = "" }, { rejectWithValue }) => {
    try {  
      const apiPage = page + 1;
      const result = await getFinancedBankListAPI(apiPage, pageSize, search);
      
      //backend returns array and total count
      const items = result?.data?.data ?? [];
      const totalCount = result?.data?.count ?? 0;
            
      return { items, page, pageSize, search, totalCount };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch banks");
    }
  }
);

export const fetchBankers = createAsyncThunk(
  "banks/fetchBankers",
  async ({bankId, page = 0, pageSize = 10}, { rejectWithValue }) => {
    try {  
      const apiPage = page + 1;    
      const result = await getFinancedBankerListAPI(bankId, apiPage, pageSize);
      const items = result ? result?.data : [];
      const totalCount = items.length ? items.length : 0;
      return { items, bankId, page, pageSize , totalCount };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to fetch bankers");
    }
  }
);

export const createBank = createAsyncThunk(
  "banks/createBank",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await addBankAPI(payload);
      // if (!res.ok) throw new Error(await res.text());
      return res;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to create bank");
    }
  }
);

export const updateBank = createAsyncThunk(
  "banks/updateBank",
  async ({ bankId, payload }, { rejectWithValue }) => {
    try {
      const res = await updateBankAPI(bankId, payload);
      // if (!res.ok) throw new Error(await res.text());
      return { bankId, payload };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to update bank");
    }
  }
);


export const deleteBank = createAsyncThunk(
  "banks/deleteBank",
  async ({ bankId }, { rejectWithValue }) => {
    try {
      const res = await deleteBankAPI(bankId);
      //if (!res.ok) throw new Error(await res.text());
      return { bankId };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to delete bank");
    }
  }
);

export const uploadAPFDocument = createAsyncThunk(
  "banks/uploadAPF",
  async (formData, { rejectWithValue }) => {
    try {        
      const result = await uploadAPFLetter(formData);    
      return result;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to upload apf letter");
    }
  }
);

export const createBanker = createAsyncThunk(
  "banks/createBanker",
  async ({ bankId, payload }, { rejectWithValue }) => {
    try {
      const res = await addBankerAPI(bankId, payload);
      //if (!res.ok) throw new Error(await res.text());
      return res;
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to create banker");
    }
  }
);

export const updateBanker = createAsyncThunk(
  "banks/updateBanker",
  async ({ bankId, bankerId, payload }, { rejectWithValue }) => {
    try {
      const res = await updateBankerAPI(bankId, bankerId, payload);
      //if (!res.ok) throw new Error(await res.text());
      return { bankerId, payload };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to update banker");
    }
  }
);

export const deleteBanker = createAsyncThunk(
  "banks/deleteBanker",
  async ({ bankId, bankerId }, { rejectWithValue }) => {
    try {
      const res = await deleteBankerAPI(bankId, bankerId);
      //if (!res.ok) throw new Error(await res.text());
      return { bankId, bankerId };
    } catch (e) {
      return rejectWithValue(e?.message || "Failed to delete banker");
    }
  }
);

const banksSlice = createSlice({
  name: "banks",
  initialState: {
    entities: {},     // { [id]: bank }
    ids: [],          // current list order (page)
    loading: false,
    error: null,

    // list controls
    page: 0,
    pageSize: 10,
    search: "",
    totalCount: 0
  },
  reducers: {
    setPage(state, action) {
      state.page = action.payload ?? 0;
    },
    setPageSize(state, action) {
      state.pageSize = action.payload ?? 10;
      state.page = 0; // reset when page size changes
    },
    setSearch(state, action) {
      state.search = action.payload ?? "";
      state.page = 0; // reset when searching
    },
    // optional helper if you want to clear selection etc
    clearBanksError(state) {
      state.error = null;
    },  
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBanks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBanks.fulfilled, (state, action) => {
        state.loading = false;
        const { items, totalCount } = action.payload;
        state.totalCount = totalCount;
        // normalize
        state.ids = items?.map((b) => b.id);
        items.forEach((bank) => {
          state.entities[bank.id] = bank;
        });
      })
      .addCase(fetchBanks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Fetch failed";
        state.ids = [];
      })

      // create/update don't mutate cache directly; simplest: caller refetches list
      .addCase(createBank.pending, (state) => {
        state.error = null;
      })
      .addCase(createBank.rejected, (state, action) => {
        state.error = action.payload || "Create failed";
      })
      .addCase(createBank.fulfilled, (state, action) => {
        state.error = null;
      })
      .addCase(updateBank.pending, (state) => {
        state.error = null;
      })
      .addCase(updateBank.rejected, (state, action) => {
        state.error = action.payload || "Update failed";
      })
      .addCase(updateBank.fulfilled, (state, action) => {        
        const { bankId, payload } = action.payload;
        if (state.entities[bankId]) {
          state.entities[bankId] = { ...state.entities[bankId], ...payload };
        }
      })
  
  },
});


// --- Banker slice ---
const bankerInitialState = {
  byBankId: {},
  ids: [],
  entities: {},
  loading: false,
  error: null,
  page: 0,
  pageSize: 10,
  totalCount: 0
};

const bankerSlice = createSlice({
  name: "bankers",
  initialState: bankerInitialState,
  reducers: {
    setPage(state, action) {
      state.page = action.payload ?? 0;
    },
    setPageSize(state, action) {
      state.pageSize = action.payload ?? 10;
      state.page = 0; // reset when page size changes
    },
    // optional helper if you want to clear selection etc
    clearBankersError(state) {
      state.error = null;
    },  
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBankers.fulfilled, (state, action) => {
    const { items, bankId, totalCount } = action.payload;
    
    state.byBankId[bankId] = {
      ids: items.map(b => b.id),
      entities: items.reduce((acc, b) => {
        acc[b.id] = b;
        return acc;
      }, {})
    };

    state.totalCount = totalCount;
  })
  .addCase(fetchBankers.pending, (state, action) => { 
    state.currentBankId = action.meta.arg.bankId;
    state.error = null;
    state.ids = [];        // ✅ clear old data
    state.entities = {};
    state.loading = true;
  })
  .addCase(fetchBankers.rejected, (state, action) => { 
    state.error = action.payload || "Failed to fetch bankers"; 
    state.ids = []; 
  })

  .addCase(createBanker.pending, (state) => { state.error = null; })
  .addCase(createBanker.fulfilled, (state, action) => {
    const id = action.payload.data; // 33
    const payload = action.meta.arg.payload;

    const newBanker = {
      ...payload,
      id
    };

    state.ids.unshift(id);
    state.entities[id] = newBanker;
  })
  .addCase(createBanker.rejected, (state, action) => { 
    state.error = action.payload || "Failed to create banker"; 
  })

  .addCase(updateBanker.pending, (state) => { state.error = null; })
  .addCase(updateBanker.fulfilled, (state, action) => {
    const { bankerId, payload } = action.payload;
        if (state.entities[bankerId]) 
          state.entities[bankerId] = { ...state.entities[bankerId], ...payload };    
  })
  .addCase(updateBanker.rejected, (state, action) => {
    state.error = action.payload || "Failed to update banker"; 
  })

  .addCase(deleteBanker.pending, (state) => { state.error = null; })
  .addCase(deleteBanker.fulfilled, (state, action) => {
    const {bankId, bankerId } = action.payload;
        state.ids = state.ids.filter(id => id !== bankerId);
        state.totalCount = state.ids.length;   
        // Remove from entities
        delete state.entities[bankerId];  
  })
  .addCase(deleteBanker.rejected, (state, action) => { state.error = action.payload || "Failed to delete banker"; })
  },
});

export default banksSlice.reducer;
export const bankerReducer = bankerSlice.reducer;

export const { setPage, setPageSize, setSearch, clearBanksError } = banksSlice.actions;
export const { setPage: setBankerPage, setPageSize: setBankerPageSize, setSearch: setBankerSearch, clearBankersError } = bankerSlice.actions;

// --- selectors ---
export const selectBanksState = (state) => state.banks;

export const selectBankEntities = (state) => selectBanksState(state).entities;
export const selectBankById = (bankId) => (state) => selectBankEntities(state)?.[bankId];

export const selectBankList = createSelector(
  [selectBanksState],
  (banks) => banks.ids.map((id) => banks.entities[id]).filter(Boolean)
);

export const selectBankersState = (state) => state.bankers;
export const selectBankerEntities = (state) => selectBankersState(state).entities;
export const selectBankerList = createSelector(
  [selectBankersState],
  (bankers) => bankers.ids.map(id => bankers.entities[id]).filter(Boolean)
);
// export const selectBankerById = (bankerId) => (state) => selectBankerEntities(state)?.[bankerId];

export const selectBankersByBankId = (bankId) => (state) => {
  const bankData = state.bankers.byBankId[bankId];

  if (!bankData) return [];

  return bankData.ids.map(id => bankData.entities[id]);
};