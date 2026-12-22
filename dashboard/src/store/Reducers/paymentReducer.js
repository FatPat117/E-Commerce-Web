import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const sellerPaymentSeenSuccessIdsKey = (sellerId) => `sellerPaymentSeenSuccessIds_${sellerId}`;

// Get seller payment details — arg: sellerId string hoặc { sellerId, silent?: true } (silent = không bật loader)
export const get_seller_payment_details = createAsyncThunk(
        "payment/get_seller_payment_detail",
        async (arg, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const sellerId = typeof arg === "object" && arg !== null ? arg.sellerId : arg;
                        if (!sellerId) {
                                return rejectWithValue("Seller not found");
                        }
                        const response = await api.get(`/payment/seller-payment-details/${sellerId}`, {
                                withCredentials: true,
                        });
                        const body = response.data;
                        const data = body?.data || {};
                        const successWithdraws = data.successWithdraws || [];

                        let unseenCompletedCount = 0;
                        let latestUnseenCompleted = null;

                        if (typeof window !== "undefined") {
                                const key = sellerPaymentSeenSuccessIdsKey(sellerId);
                                const raw = window.localStorage.getItem(key);
                                if (raw == null || raw === "") {
                                        const baselineIds = successWithdraws
                                                .map((w) => w._id?.toString())
                                                .filter(Boolean);
                                        window.localStorage.setItem(key, JSON.stringify(baselineIds));
                                } else {
                                        try {
                                                const seenArr = JSON.parse(raw);
                                                const seen = new Set(Array.isArray(seenArr) ? seenArr : []);
                                                const unseen = successWithdraws.filter(
                                                        (w) => w._id && !seen.has(w._id.toString())
                                                );
                                                unseenCompletedCount = unseen.length;
                                                if (unseen.length > 0) {
                                                        const sorted = [...unseen].sort(
                                                                (a, b) =>
                                                                        new Date(b.updatedAt || b.createdAt || 0) -
                                                                        new Date(a.updatedAt || a.createdAt || 0)
                                                        );
                                                        const latest = sorted[0];
                                                        latestUnseenCompleted = {
                                                                _id: latest._id,
                                                                amount: latest.amount,
                                                        };
                                                }
                                        } catch {
                                                unseenCompletedCount = 0;
                                        }
                                }
                        }

                        return fulfillWithValue({
                                ...body,
                                unseenCompletedCount,
                                latestUnseenCompleted,
                        });
                } catch (error) {
                        return rejectWithValue(error?.response?.data?.message || "Failed to fetch payment details");
                }
        }
);

// Seller Send payment requests
export const send_withdraw_request = createAsyncThunk(
        "payment/send_withdraw_request",
        async (data, { fulfillWithValue, rejectWithValue }) => {
                try {
                        if (!data?.sellerId) {
                                return rejectWithValue("Seller not found");
                        }
                        const response = await api.post(`/payment/withdraw-request`, data, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error?.response?.data?.message || "Failed to send withdraw request");
                }
        }
);

// Get admin_request_payment
export const get_admin_request_payment = createAsyncThunk(
        "payment/get_admin_request_payment",
        async (_, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.get(`/payment/admin-request-payment`, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// Confirm payment request
export const confirm_payment_request = createAsyncThunk(
        "payment/confirm_payment_request",
        async (paymentId, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post(
                                `/payment/confirm-payment-request`,
                                { paymentId },
                                {
                                        withCredentials: true,
                                }
                        );

                        if (response.data?.data?.onboardingUrl) {
                                window.location.href = response.data.data.onboardingUrl;
                        }
                        return fulfillWithValue(response.data);
                } catch (error) {
                        console.log(error);
                        return rejectWithValue(error.response.data.message);
                }
        }
);

const paymentReducer = createSlice({
        name: "payment",
        initialState: {
                successMessage: "",
                errorMessage: "",
                loader: false,
                pendingWithdraws: [],
                successWithdraws: [],
                totalAmount: 0,
                withdrawAmount: 0,
                pendingAmount: 0,
                availableAmount: 0,
                unseenCompletedWithdrawCount: 0,
                latestUnseenCompleted: null,
        },
        reducers: {
                messageClear: (state) => {
                        state.successMessage = "";
                        state.errorMessage = "";
                },
                clearUnseenPaymentCompletions: (state) => {
                        state.unseenCompletedWithdrawCount = 0;
                        state.latestUnseenCompleted = null;
                },
        },
        extraReducers: (builder) => {
                // Get seller requests
                builder.addCase(get_seller_payment_details.pending, (state, action) => {
                        const silent =
                                typeof action.meta.arg === "object" &&
                                action.meta.arg !== null &&
                                action.meta.arg.silent;
                        if (!silent) state.loader = true;
                });
                builder.addCase(get_seller_payment_details.fulfilled, (state, action) => {
                        state.loader = false;
                        state.pendingWithdraws = action.payload.data.pendingWithdraws;
                        state.successWithdraws = action.payload.data.successWithdraws;
                        state.availableAmount = action.payload.data.availableAmount;
                        state.pendingAmount = action.payload.data.pendingAmount;
                        state.withdrawAmount = action.payload.data.withdrawAmount;
                        state.totalAmount = action.payload.data.totalAmount;
                        state.unseenCompletedWithdrawCount = action.payload.unseenCompletedCount ?? 0;
                        state.latestUnseenCompleted = action.payload.latestUnseenCompleted ?? null;
                });
                builder.addCase(get_seller_payment_details.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Send withdraw Request
                builder.addCase(send_withdraw_request.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(send_withdraw_request.fulfilled, (state, action) => {
                        state.loader = false;
                        state.successMessage = action.payload.message;
                        state.pendingWithdraws = [...state.pendingWithdraws, action.payload.data.withdraw];
                        state.availableAmount = state.availableAmount - action.payload.data.withdraw.amount;
                        state.pendingAmount = action.payload.data.withdraw.amount;
                });
                builder.addCase(send_withdraw_request.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Get admin request withdraw
                builder.addCase(get_admin_request_payment.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(get_admin_request_payment.fulfilled, (state, action) => {
                        state.loader = false;
                        state.pendingWithdraws = action.payload.data.withdrawRequest;
                });
                builder.addCase(get_admin_request_payment.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });

                // Confirm payment requested
                builder.addCase(confirm_payment_request.pending, (state) => {
                        state.loader = true;
                });
                builder.addCase(confirm_payment_request.fulfilled, (state, action) => {
                        state.loader = false;
                        state.successMessage = action.payload.message;
                        const temp = state.pendingWithdraws.filter(
                                (data) => data._id.toString() != action.payload.data.payment?._id.toString()
                        );
                        state.pendingWithdraws = temp;
                });
                builder.addCase(confirm_payment_request.rejected, (state, action) => {
                        state.loader = false;
                        state.errorMessage = action.payload;
                });
        },
});

export const { messageClear, clearUnseenPaymentCompletions } = paymentReducer.actions;

/** Gọi khi seller rời trang Payments: gộp mọi success hiện có vào tập đã xem (không ghi đè khi danh sách rỗng do lỗi fetch) */
export const markSellerPaymentCompletionsSeen = (sellerId) => (dispatch, getState) => {
        if (!sellerId || typeof window === "undefined") return;
        const newIds = getState().payment.successWithdraws.map((w) => w._id?.toString()).filter(Boolean);
        const key = sellerPaymentSeenSuccessIdsKey(sellerId);
        try {
                let prev = [];
                const raw = window.localStorage.getItem(key);
                if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) prev = parsed;
                }
                const merged = [...new Set([...prev, ...newIds])];
                window.localStorage.setItem(key, JSON.stringify(merged));
        } catch {
                /* ignore */
        }
        dispatch(clearUnseenPaymentCompletions());
};

export default paymentReducer.reducer;
