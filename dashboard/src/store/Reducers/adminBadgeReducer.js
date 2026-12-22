import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const fetchAdminBadgeCounts = createAsyncThunk(
        "adminBadge/fetchCounts",
        async (_, { rejectWithValue }) => {
                try {
                        const [payRes, sellRes] = await Promise.all([
                                api.get(`/payment/admin-request-payment`),
                                api.get(`/seller/request-seller?perPage=1&page=1&searchValue=`),
                        ]);
                        const withdrawRequest = payRes.data?.data?.withdrawRequest;
                        const paymentRequestCount = Array.isArray(withdrawRequest) ? withdrawRequest.length : 0;
                        const totalPending = sellRes.data?.data?.totalSeller;
                        const sellerRequestCount = typeof totalPending === "number" ? totalPending : 0;
                        return { paymentRequestCount, sellerRequestCount };
                } catch (err) {
                        return rejectWithValue(err?.response?.data?.message || "Failed to load admin alerts");
                }
        }
);

const adminBadgeReducer = createSlice({
        name: "adminBadge",
        initialState: {
                paymentRequestCount: 0,
                sellerRequestCount: 0,
                lastFetchedAt: null,
        },
        reducers: {},
        extraReducers: (builder) => {
                builder.addCase(fetchAdminBadgeCounts.fulfilled, (state, action) => {
                        state.paymentRequestCount = action.payload.paymentRequestCount;
                        state.sellerRequestCount = action.payload.sellerRequestCount;
                        state.lastFetchedAt = Date.now();
                });
        },
});

export default adminBadgeReducer.reducer;
