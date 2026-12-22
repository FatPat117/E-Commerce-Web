import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

const moveCustomerToTop = (customers = [], customerId) => {
        if (!customerId) return customers;
        const targetId = customerId.toString();
        const idx = customers.findIndex((friend) => friend.friendId?.toString() === targetId);
        if (idx <= 0) return customers;

        const next = [...customers];
        const [picked] = next.splice(idx, 1);
        next.unshift(picked);
        return next;
};

const moveSellerToTop = (sellers = [], sellerId) => {
        if (!sellerId) return sellers;
        const targetId = sellerId.toString();
        const idx = sellers.findIndex((seller) => seller?._id?.toString() === targetId);
        if (idx <= 0) return sellers;

        const next = [...sellers];
        const [picked] = next.splice(idx, 1);
        next.unshift(picked);
        return next;
};

// get all customers
export const get_customers = createAsyncThunk(
        "chat/get_customers",
        async (sellerId, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.get(`/chat/seller/get-customers/${sellerId}`, {
                                withCredentials: true,
                        });
                        // console.log(response.data);

                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// get all messages
export const get_customer_messages = createAsyncThunk(
        "chat/get_customer_messages",
        async (customerId, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.get(`/chat/seller/get-customer-messages/${customerId}`, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// Send message
export const send_message = createAsyncThunk(
        "chat/send_message",
        async (data, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post(`/chat/seller/send-message-to-customer`, data, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// Get sellers
export const get_sellers = createAsyncThunk(
        "chat/get_sellers",
        async (sellerId, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.get(`/chat/admin/get-sellers`, {
                                withCredentials: true,
                        });
                        // console.log(response.data);

                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// Send message to seller
export const send_message_admin_to_seller = createAsyncThunk(
        "chat/send_message_to_seller",
        async (data, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post(`/chat/admin/send-message-to-seller`, data, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// get admin message
export const get_admin_messages = createAsyncThunk(
        "chat/get_admin_messages",
        async (sellerId, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.get(`/chat/admin/get-admin-messages/${sellerId}`, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);

// Get admin message from seller
export const get_seller_messages = createAsyncThunk(
        "chat/get_seller_messages",
        async (_, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.get(`/chat/seller/get-seller-messages`, {
                                withCredentials: true,
                        });
                        // console.log(response.data);
                        return fulfillWithValue(response.data);
                } catch (error) {
                        return rejectWithValue(error.response.data.message);
                }
        }
);
const chatReducer = createSlice({
        name: "chat",
        initialState: {
                myFriends: [],
                friendMessages: [],
                customers: [],
                messages: [],
                activeCustomer: [],
                activeSeller: [],
                activeAdmin: null,
                friends: [],
                sellerAdminMessage: [],
                currentSeller: null,
                currentCustomer: null,
                sellers: [],
                unreadCustomerCount: 0,
                unreadSupportCount: 0,
                customerUnreadById: {},
                customerLastMessageById: {},
                lastCustomerNotification: null,
                lastSupportNotification: null,
                highlightedCustomerId: null,
                unreadAdminChatCount: 0,
                adminSellerUnreadById: {},
                adminSellerLastMessageById: {},
                highlightedAdminSellerId: null,
                lastAdminChatNotification: null,
                /** Tránh đếm trùng khi vừa nhận socket vừa poll API */
                processedAdminSellerChatIds: {},
        },
        reducers: {
                messageClear(state) {
                        state.errorMessage = "";
                        state.successMessage = "";
                },
                updateMessage(state, action) {
                        state.messages = [...state.messages, action.payload];
                        const senderId = action.payload?.senderId?.toString();
                        const receiverId = action.payload?.receiverId?.toString();
                        const customerId = senderId === state.currentCustomer?._id?.toString() ? senderId : receiverId;

                        if (customerId) {
                                state.customerLastMessageById[customerId] = {
                                        text: action.payload?.message || "",
                                        senderName: action.payload?.senderName || "",
                                };
                        }
                },
                updateSellers(state, action) {
                        state.activeSeller = action.payload;
                },
                updateCustomer(state, action) {
                        state.activeCustomer = action.payload;
                },
                updateAdminMessage(state, action) {
                        state.sellerAdminMessage = [...state.sellerAdminMessage, action.payload];
                },
                updateSellerMessage(state, action) {
                        state.sellerAdminMessage = [...state.sellerAdminMessage, action.payload];
                },
                registerCustomerNotification(state, action) {
                        const message = action.payload;
                        const senderId = message?.senderId?.toString();
                        if (!senderId) return;

                        state.unreadCustomerCount += 1;
                        state.customerUnreadById[senderId] = (state.customerUnreadById[senderId] || 0) + 1;
                        state.customerLastMessageById[senderId] = {
                                text: message?.message || "",
                                senderName: message?.senderName || "Customer",
                        };
                        state.lastCustomerNotification = {
                                senderId,
                                senderName: message?.senderName || "Customer",
                                text: message?.message || "",
                        };
                        state.customers = moveCustomerToTop(state.customers, senderId);
                        state.highlightedCustomerId = senderId;
                },
                registerSupportNotification(state, action) {
                        const message = action.payload;
                        state.unreadSupportCount += 1;
                        state.lastSupportNotification = {
                                senderName: message?.senderName || "Admin",
                                text: message?.message || "",
                        };
                },
                clearUnreadCustomer(state, action) {
                        const customerId = action.payload?.customerId?.toString();
                        if (customerId) {
                                const unreadOfCustomer = state.customerUnreadById[customerId] || 0;
                                state.unreadCustomerCount = Math.max(0, state.unreadCustomerCount - unreadOfCustomer);
                                delete state.customerUnreadById[customerId];
                                return;
                        }
                        state.unreadCustomerCount = 0;
                        state.customerUnreadById = {};
                },
                clearUnreadSupport(state) {
                        state.unreadSupportCount = 0;
                },
                clearHighlightedCustomer(state) {
                        state.highlightedCustomerId = null;
                },
                registerAdminSellerNotification(state, action) {
                        const message = action.payload;
                        const mid =
                                message?._id != null
                                        ? typeof message._id === "string"
                                                ? message._id
                                                : message._id.toString?.() || String(message._id)
                                        : null;
                        if (mid) {
                                if (state.processedAdminSellerChatIds[mid]) {
                                        return;
                                }
                                state.processedAdminSellerChatIds[mid] = true;
                        }
                        const senderId = message?.senderId?.toString();
                        if (!senderId) return;

                        state.unreadAdminChatCount += 1;
                        state.adminSellerUnreadById[senderId] = (state.adminSellerUnreadById[senderId] || 0) + 1;
                        state.adminSellerLastMessageById[senderId] = {
                                text: message?.message || "",
                                senderName: message?.senderName || "Seller",
                        };
                        state.lastAdminChatNotification = {
                                senderId,
                                senderName: message?.senderName || "Seller",
                                text: message?.message || "",
                        };
                        state.sellers = moveSellerToTop(state.sellers, senderId);
                        state.highlightedAdminSellerId = senderId;
                },
                clearAdminSellerUnread(state, action) {
                        const sellerId = action.payload?.sellerId?.toString();
                        if (!sellerId) return;

                        const unreadOfSeller = state.adminSellerUnreadById[sellerId] || 0;
                        state.unreadAdminChatCount = Math.max(0, state.unreadAdminChatCount - unreadOfSeller);
                        delete state.adminSellerUnreadById[sellerId];
                },
                clearAllAdminSellerUnread(state) {
                        state.unreadAdminChatCount = 0;
                        state.adminSellerUnreadById = {};
                },
                clearHighlightedAdminSeller(state) {
                        state.highlightedAdminSellerId = null;
                },
        },
        // Customer register
        extraReducers: (builder) => {
                // get customer
                builder.addCase(get_customers.fulfilled, (state, action) => {
                        state.customers = action.payload.data.customers;
                });

                // Get customer Message
                builder.addCase(get_customer_messages.fulfilled, (state, action) => {
                        state.messages = action.payload.data.messages;
                        state.currentCustomer = action.payload.data.currentCustomer;
                });

                builder.addCase(send_message.fulfilled, (state, action) => {
                        const receiverId = action.payload.data.message.receiverId?.toString();
                        state.customers = moveCustomerToTop(state.customers, receiverId);
                        state.highlightedCustomerId = receiverId || null;

                        state.messages = [...state.messages, action.payload.data.message];
                        if (receiverId) {
                                state.customerLastMessageById[receiverId] = {
                                        text: action.payload.data.message?.message || "",
                                        senderName: action.payload.data.message?.senderName || "",
                                };
                        }
                        state.successMessage = action.payload.message;
                });

                // Get seller
                builder.addCase(get_sellers.fulfilled, (state, action) => {
                        state.sellers = action.payload.data.sellers;
                });

                // Send message from admin to seller
                builder.addCase(send_message_admin_to_seller.fulfilled, (state, action) => {
                        const receiverId = action.payload.data.message?.receiverId?.toString();
                        state.sellers = moveSellerToTop(state.sellers, receiverId);
                        state.highlightedAdminSellerId = receiverId || null;
                        if (receiverId) {
                                state.adminSellerLastMessageById[receiverId] = {
                                        text: action.payload.data.message?.message || "",
                                        senderName: action.payload.data.message?.senderName || "Admin Support",
                                };
                        }
                        state.sellerAdminMessage = [...state.sellerAdminMessage, action.payload.data.message];
                        state.successMessage = action.payload.message;
                });

                // Get admin message
                builder.addCase(get_admin_messages.fulfilled, (state, action) => {
                        state.sellerAdminMessage = action.payload.data.messages;
                        state.currentSeller = action.payload.data.seller;
                });

                // Get seller message
                builder.addCase(get_seller_messages.fulfilled, (state, action) => {
                        state.sellerAdminMessage = action.payload.data.messages;
                });
        },
});

export default chatReducer.reducer;

export const {
        messageClear,
        updateMessage,
        updateSellers,
        updateCustomer,
        updateAdminMessage,
        updateSellerMessage,
        registerCustomerNotification,
        registerSupportNotification,
        clearUnreadCustomer,
        clearUnreadSupport,
        clearHighlightedCustomer,
        registerAdminSellerNotification,
        clearAdminSellerUnread,
        clearAllAdminSellerUnread,
        clearHighlightedAdminSeller,
} = chatReducer.actions;
