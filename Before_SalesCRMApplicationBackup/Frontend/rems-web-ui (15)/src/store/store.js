import { configureStore } from "@reduxjs/toolkit";
import bookingReducer from "../Components/Sales/Bookings/redux/bookingSlice";
import banksReducer from "../Components/CRM/bankSlice";
import { bankerReducer } from "../Components/CRM/bankSlice";
import homeLoanReducer from "../Components/CRM/homeLoanSlice";
import dashboardReducer from "../Components/Sales/SalesDashboard/dashboardSlice";
import agreementReducer from "../Components/CRM/Agreement/agreementSlice";

export const store = configureStore({
    reducer: {
            booking: bookingReducer,
            banks: banksReducer,
            bankers: bankerReducer,
            homeLoan: homeLoanReducer,
            dashboard: dashboardReducer,
            agreement: agreementReducer
    }
});

