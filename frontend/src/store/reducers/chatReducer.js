import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

const moveFriendToTop = (friends = [], friendId) => {
        if (!friendId) return friends;
        const targetId = friendId.toString();
        const index = friends.findIndex((friend) => friend.friendId?.toString() === targetId);
        if (index <= 0) return friends;

        const next = [...friends];
        const [picked] = next.splice(index, 1);
        next.unshift(picked);
        return next;
};

// add friend
export const add_friend = createAsyncThunk("chat/add_friend", async (info, { fulfillWithValue, rejectWithValue }) => {
        try {
                const response = await api.post("/chat/customer/add-friend", info, {
                        withCredentials: true,
                });
                // console.log(response.data);

                return fulfillWithValue(response.data);
        } catch (error) {
                return rejectWithValue(error.response.data.message);
        }
});

// send message
export const send_message = createAsyncThunk(
        "chat/send_message",
        async (info, { fulfillWithValue, rejectWithValue }) => {
                try {
                        const response = await api.post("/chat/customer/send-message-to-seller", info, {
                                withCredentials: true,
                        });
                        console.log(response.data);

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
                currentFriend: null,
                errorMessage: "",
                successMessage: "",
                friendUnreadById: {},
                friendLastMessageById: {},
                highlightedFriendId: null,
        },
        reducers: {
                messageClear(state) {
                        state.errorMessage = "";
                        state.successMessage = "";
                },
                updateMessage(state, action) {
                        state.friendMessages = [...(state.friendMessages ?? []), action.payload];
                        const senderId = action.payload?.senderId?.toString();
                        const receiverId = action.payload?.receiverId?.toString();
                        const currentFriendId = state.currentFriend?.friendId?.toString();
                        const friendId = senderId === currentFriendId ? senderId : receiverId;

                        if (friendId) {
                                state.friendLastMessageById[friendId] = {
                                        text: action.payload?.message || "",
                                        senderName: action.payload?.senderName || "",
                                };
                                state.myFriends = moveFriendToTop(state.myFriends, friendId);
                                state.highlightedFriendId = friendId;
                        }
                },
                registerIncomingMessage(state, action) {
                        const message = action.payload;
                        const senderId = message?.senderId?.toString();
                        if (!senderId) return;

                        state.friendUnreadById[senderId] = (state.friendUnreadById[senderId] || 0) + 1;
                        state.friendLastMessageById[senderId] = {
                                text: message?.message || "",
                                senderName: message?.senderName || "Seller",
                        };
                        state.myFriends = moveFriendToTop(state.myFriends, senderId);
                        state.highlightedFriendId = senderId;
                },
                clearFriendUnread(state, action) {
                        const friendId = action.payload?.toString();
                        if (!friendId) return;
                        delete state.friendUnreadById[friendId];
                },
                clearHighlightedFriend(state) {
                        state.highlightedFriendId = null;
                },
        },
        // Customer register
        extraReducers: (builder) => {
                builder.addCase(add_friend.fulfilled, (state, action) => {
                        const data = action.payload.data || {};
                        state.myFriends = data.myFriends ?? [];
                        state.friendMessages = data.messages ?? [];
                        state.currentFriend = data.currentFriend ?? null;
                        const currentFriendId = action.payload.data.currentFriend?.friendId?.toString();
                        if (currentFriendId) {
                                delete state.friendUnreadById[currentFriendId];
                        }
                });
                builder.addCase(send_message.fulfilled, (state, action) => {
                        const receiverId = action.payload.data.message.receiverId?.toString();
                        state.myFriends = moveFriendToTop(state.myFriends, receiverId);

                        state.friendMessages = [...(state.friendMessages ?? []), action.payload.data.message];
                        if (receiverId) {
                                state.friendLastMessageById[receiverId] = {
                                        text: action.payload.data.message?.message || "",
                                        senderName: action.payload.data.message?.senderName || "",
                                };
                                state.highlightedFriendId = receiverId;
                        }
                        state.successMessage = action.payload.message;
                });
        },
});

export default chatReducer.reducer;

export const {
        messageClear,
        updateMessage,
        registerIncomingMessage,
        clearFriendUnread,
        clearHighlightedFriend,
} = chatReducer.actions;
