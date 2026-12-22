import { createSlice } from "@reduxjs/toolkit";

const initialState = {
        items: [],
        unreadCount: 0,
        unseenOrderIds: {},
        latestNotification: null,
};

const orderNotificationReducer = createSlice({
        name: "orderNotification",
        initialState,
        reducers: {
                registerOrderNotification(state, action) {
                        const payload = action.payload || {};
                        const orderId = payload.orderId?.toString?.() || "";
                        if (!orderId) return;
                        if (state.unseenOrderIds[orderId]) return;
                        if (state.items.some((i) => i.orderId === orderId)) return;

                        const notification = {
                                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                                orderId,
                                message: payload.message || `Order #${orderId} is new`,
                                createdAt: payload.createdAt || Date.now(),
                                totalPrice: payload.totalPrice ?? null,
                                itemCount: payload.itemCount ?? null,
                                isRead: false,
                        };

                        state.items = [notification, ...state.items].slice(0, 100);
                        state.unseenOrderIds[orderId] = true;
                        state.unreadCount = Object.keys(state.unseenOrderIds).length;
                        state.latestNotification = notification;
                },
                markOrderNotificationSeen(state, action) {
                        const orderId = action.payload?.toString?.();
                        if (!orderId) return;

                        if (state.unseenOrderIds[orderId]) {
                                delete state.unseenOrderIds[orderId];
                                state.unreadCount = Object.keys(state.unseenOrderIds).length;
                        }

                        state.items = state.items.map((item) =>
                                item.orderId === orderId ? { ...item, isRead: true } : item
                        );
                },
                markAllOrderNotificationsSeen(state) {
                        state.unseenOrderIds = {};
                        state.unreadCount = 0;
                        state.items = state.items.map((item) => ({ ...item, isRead: true }));
                },
        },
});

export const { registerOrderNotification, markOrderNotificationSeen, markAllOrderNotificationsSeen } =
        orderNotificationReducer.actions;
export default orderNotificationReducer.reducer;
