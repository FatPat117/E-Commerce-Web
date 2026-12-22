import { createSlice } from "@reduxjs/toolkit";

const notificationReducer = createSlice({
        name: "notification",
        initialState: {
                items: [],
                unreadCount: 0,
        },
        reducers: {
                pushNotification(state, action) {
                        const notification = {
                                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                                createdAt: Date.now(),
                                isRead: false,
                                ...action.payload,
                        };
                        state.items = [notification, ...state.items].slice(0, 100);
                        state.unreadCount += 1;
                },
                markAllNotificationsRead(state) {
                        state.items = state.items.map((item) => ({ ...item, isRead: true }));
                        state.unreadCount = 0;
                },
                markNotificationRead(state, action) {
                        const notificationId = action.payload;
                        const target = state.items.find((item) => item.id === notificationId);
                        if (!target || target.isRead) return;

                        target.isRead = true;
                        state.unreadCount = Math.max(0, state.unreadCount - 1);
                },
        },
});

export const { pushNotification, markAllNotificationsRead, markNotificationRead } = notificationReducer.actions;
export default notificationReducer.reducer;
