import { createSlice } from "@reduxjs/toolkit";

const bookingSlice = createSlice({
    name: "booking",
    initialState: {
        bookingId: null,
        customerIds: []
    },
    reducers: {
        //setBookingId function to set booking id and clearBookingId to clear booking id
        setBookingData: (state, action) => {
            state.bookingId = action.payload.bookingId;
            state.customerIds = action.payload.customerIds;
        },
        clearBookingData: (state) => {
            state.bookingId = null;
            state.customerIds = [];
        }
    }
});

export const { setBookingData, clearBookingData } = bookingSlice.actions;
export default bookingSlice.reducer;
