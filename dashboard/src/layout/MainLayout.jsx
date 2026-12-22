import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
        clearAdminSellerUnread,
        clearUnreadCustomer,
        clearUnreadSupport,
        registerAdminSellerNotification,
        registerCustomerNotification,
        registerSupportNotification,
        updateCustomer,
        updateSellers,
} from "../store/Reducers/chatReducer";
import { fetchAdminBadgeCounts } from "../store/Reducers/adminBadgeReducer";
import { registerOrderNotification } from "../store/Reducers/orderNotificationReducer";
import { get_seller_payment_details } from "../store/Reducers/paymentReducer";
import api from "../api/api";
import { socket } from "../utils/utils";
import Header from "./Header";
import Sidebar from "./Sidebar";

const SELLER_ORDER_NOTIF_SINCE_PREFIX = "sellerOrderNotifSince_";
const ADMIN_SELLER_CHAT_SINCE_PREFIX = "adminSellerChatNotifSince_";

const syncAdminSellerChatFromApi = async (adminId, dispatch) => {
        if (!adminId) return;
        const key = `${ADMIN_SELLER_CHAT_SINCE_PREFIX}${adminId}`;
        let sinceMs = typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
        if (sinceMs == null || sinceMs === "") {
                sinceMs = Date.now() - 24 * 60 * 60 * 1000;
        } else {
                const parsed = parseInt(sinceMs, 10);
                sinceMs = Number.isFinite(parsed) ? parsed : Date.now() - 24 * 60 * 60 * 1000;
        }
        const sinceIso = new Date(sinceMs).toISOString();
        const { data } = await api.get(`/chat/admin/new-seller-messages?since=${encodeURIComponent(sinceIso)}`, {
                withCredentials: true,
        });
        const list = data?.data?.messages ?? [];
        for (const m of list) {
                dispatch(registerAdminSellerNotification(m));
        }
        if (typeof window !== "undefined") {
                window.localStorage.setItem(key, String(Date.now() - 2000));
        }
};

const syncSellerOrderNotificationsFromApi = async (sellerId, dispatch) => {
        if (!sellerId) return;
        const key = `${SELLER_ORDER_NOTIF_SINCE_PREFIX}${sellerId}`;
        let sinceMs = typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
        if (sinceMs == null || sinceMs === "") {
                sinceMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
        } else {
                const parsed = parseInt(sinceMs, 10);
                sinceMs = Number.isFinite(parsed) ? parsed : Date.now() - 7 * 24 * 60 * 60 * 1000;
        }
        const sinceIso = new Date(sinceMs).toISOString();
        const { data } = await api.get(`/order/seller/order-notifications?since=${encodeURIComponent(sinceIso)}`, {
                withCredentials: true,
        });
        const list = data?.data?.notifications ?? [];
        for (const n of list) {
                dispatch(registerOrderNotification(n));
        }
        if (typeof window !== "undefined") {
                window.localStorage.setItem(key, String(Date.now() - 2000));
        }
};
const MainLayout = () => {
        const dispatch = useDispatch();
        const navigate = useNavigate();
        const { pathname } = useLocation();
        const { userInfo } = useSelector((state) => state.auth);
        const [showSidebar, setShowSidebar] = useState(false);

        useEffect(() => {
                if (userInfo?.role !== "admin") return;
                dispatch(fetchAdminBadgeCounts());
                const intervalId = setInterval(() => dispatch(fetchAdminBadgeCounts()), 45000);
                const onVisible = () => {
                        if (document.visibilityState === "visible") dispatch(fetchAdminBadgeCounts());
                };
                document.addEventListener("visibilitychange", onVisible);
                return () => {
                        clearInterval(intervalId);
                        document.removeEventListener("visibilitychange", onVisible);
                };
        }, [dispatch, userInfo?.role]);

        useEffect(() => {
                if (userInfo?.role !== "admin" || !userInfo?._id) return;

                const run = () => {
                        syncAdminSellerChatFromApi(userInfo._id, dispatch).catch(() => {});
                };

                run();
                socket.on("connect", run);
                const intervalId = setInterval(run, 60000);
                const onVisible = () => {
                        if (document.visibilityState === "visible") run();
                };
                document.addEventListener("visibilitychange", onVisible);

                return () => {
                        socket.off("connect", run);
                        clearInterval(intervalId);
                        document.removeEventListener("visibilitychange", onVisible);
                };
        }, [dispatch, userInfo?._id, userInfo?.role]);

        useEffect(() => {
                if (userInfo?.role !== "seller" || !userInfo?._id) return;

                const run = () => {
                        dispatch(get_seller_payment_details({ sellerId: userInfo._id, silent: true }));
                };

                run();
                socket.on("connect", run);
                const intervalId = setInterval(run, 60000);
                const onVisible = () => {
                        if (document.visibilityState === "visible") run();
                };
                document.addEventListener("visibilitychange", onVisible);

                return () => {
                        socket.off("connect", run);
                        clearInterval(intervalId);
                        document.removeEventListener("visibilitychange", onVisible);
                };
        }, [dispatch, userInfo?._id, userInfo?.role]);

        useEffect(() => {
                if (!userInfo) return;

                const registerPresence = () => {
                        if (userInfo?.role == "seller") {
                                socket.emit("add_seller", userInfo?._id, userInfo);
                        } else {
                                socket.emit("add_admin", userInfo);
                        }
                };

                // Register immediately and again after reconnect.
                registerPresence();
                socket.on("connect", registerPresence);

                return () => {
                        socket.off("connect", registerPresence);
                };
        }, [userInfo]);

        useEffect(() => {
                const handleActiveSeller = (allSeller) => {
                        dispatch(updateSellers(allSeller));
                };

                const handleActiveCustomer = (admin) => {
                        dispatch(updateCustomer(admin));
                };

                socket.on("activeSeller", handleActiveSeller);
                socket.on("activeCustomer", handleActiveCustomer);

                return () => {
                        socket.off("activeSeller", handleActiveSeller);
                        socket.off("activeCustomer", handleActiveCustomer);
                };
        }, [dispatch]);

        useEffect(() => {
                if (userInfo?.role !== "seller" || !userInfo?._id) return;

                const run = () => {
                        syncSellerOrderNotificationsFromApi(userInfo._id, dispatch).catch(() => {});
                };

                run();
                socket.on("connect", run);
                const intervalId = setInterval(run, 60000);
                const onVisible = () => {
                        if (document.visibilityState === "visible") run();
                };
                document.addEventListener("visibilitychange", onVisible);

                return () => {
                        socket.off("connect", run);
                        clearInterval(intervalId);
                        document.removeEventListener("visibilitychange", onVisible);
                };
        }, [dispatch, userInfo?._id, userInfo?.role]);

        useEffect(() => {
                if (userInfo?.role !== "seller") return;

                const handleCustomerMessage = (message) => {
                        const onCustomerChat = pathname.startsWith("/seller/dashboard/chat-customer");
                        const selectedCustomerId = pathname.split("/seller/dashboard/chat-customer/")[1] || "";
                        const sameConversation =
                                selectedCustomerId &&
                                selectedCustomerId.toString() === message?.senderId?.toString();
                        const isVisibleTab = typeof document !== "undefined" ? document.visibilityState === "visible" : true;

                        if (onCustomerChat && sameConversation && isVisibleTab) return;

                        dispatch(registerCustomerNotification(message));
                        toast(
                                (t) => (
                                        <button
                                                onClick={() => {
                                                        toast.dismiss(t.id);
                                                        if (message?.senderId) {
                                                                navigate(
                                                                        `/seller/dashboard/chat-customer/${message.senderId}`
                                                                );
                                                        }
                                                }}
                                                className="text-left"
                                        >
                                                {`${message?.senderName || "Customer"}: ${message?.message || "sent a message"}`}
                                        </button>
                                ),
                                { icon: "💬" }
                        );
                };

                const handleAdminMessage = (message) => {
                        const onSupportChat = pathname.startsWith("/seller/dashboard/chat-support");
                        const isVisibleTab = typeof document !== "undefined" ? document.visibilityState === "visible" : true;

                        if (onSupportChat && isVisibleTab) return;

                        dispatch(registerSupportNotification(message));
                        toast(
                                (t) => (
                                        <button
                                                onClick={() => {
                                                        toast.dismiss(t.id);
                                                        navigate("/seller/dashboard/chat-support");
                                                }}
                                                className="text-left"
                                        >
                                                {`${message?.senderName || "Admin"}: ${message?.message || "sent a message"}`}
                                        </button>
                                ),
                                { icon: "📩" }
                        );
                };

                const handleSellerNewOrder = (payload) => {
                        dispatch(registerOrderNotification(payload));
                        toast(
                                (t) => (
                                        <button
                                                onClick={() => {
                                                        toast.dismiss(t.id);
                                                        navigate("/seller/dashboard/orders");
                                                }}
                                                className="text-left"
                                        >
                                                {payload?.message || "You have a new order"}
                                        </button>
                                ),
                                { icon: "🛒" }
                        );
                };

                const handleWithdrawApproved = (payload) => {
                        if (!userInfo?._id) return;
                        if (payload?.sellerId && payload.sellerId.toString() !== userInfo._id.toString()) return;

                        dispatch(get_seller_payment_details({ sellerId: userInfo._id, silent: true }));

                        const msg = payload?.message || "Yêu cầu rút tiền đã được admin chấp nhận.";
                        const onPayments = pathname.startsWith("/seller/dashboard/payments");
                        const isVisibleTab = typeof document !== "undefined" ? document.visibilityState === "visible" : true;

                        if (onPayments && isVisibleTab) {
                                toast.success(msg);
                                return;
                        }

                        toast(
                                (t) => (
                                        <button
                                                type="button"
                                                onClick={() => {
                                                        toast.dismiss(t.id);
                                                        navigate("/seller/dashboard/payments");
                                                }}
                                                className="text-left"
                                        >
                                                {msg}
                                        </button>
                                ),
                                { icon: "💰" }
                        );
                };

                socket.on("customer_message", handleCustomerMessage);
                socket.on("received_admin_message", handleAdminMessage);
                socket.on("seller_new_order", handleSellerNewOrder);
                socket.on("withdraw_request_approved", handleWithdrawApproved);

                return () => {
                        socket.off("customer_message", handleCustomerMessage);
                        socket.off("received_admin_message", handleAdminMessage);
                        socket.off("seller_new_order", handleSellerNewOrder);
                        socket.off("withdraw_request_approved", handleWithdrawApproved);
                };
        }, [userInfo?.role, userInfo?._id, pathname, dispatch, navigate]);

        useEffect(() => {
                if (userInfo?.role !== "admin") return;

                const handleSellerMessage = (message) => {
                        const onAdminChat = pathname.startsWith("/admin/dashboard/chat-seller");
                        const selectedSellerId = pathname.split("/admin/dashboard/chat-seller/")[1] || "";
                        const sameConversation =
                                selectedSellerId && selectedSellerId.toString() === message?.senderId?.toString();
                        const isVisibleTab = typeof document !== "undefined" ? document.visibilityState === "visible" : true;

                        if (onAdminChat && sameConversation && isVisibleTab) return;

                        dispatch(registerAdminSellerNotification(message));
                        toast(
                                (t) => (
                                        <button
                                                onClick={() => {
                                                        toast.dismiss(t.id);
                                                        if (message?.senderId) {
                                                                navigate(`/admin/dashboard/chat-seller/${message.senderId}`);
                                                        }
                                                }}
                                                className="text-left"
                                        >
                                                {`${message?.senderName || "Seller"}: ${message?.message || "sent a message"}`}
                                        </button>
                                ),
                                { icon: "💬" }
                        );
                };

                socket.on("received_seller_message", handleSellerMessage);

                return () => {
                        socket.off("received_seller_message", handleSellerMessage);
                };
        }, [userInfo?.role, pathname, dispatch, navigate]);

        useEffect(() => {
                if (userInfo?.role === "seller") {
                        if (pathname.startsWith("/seller/dashboard/chat-customer")) {
                                const selectedCustomerId = pathname.split("/seller/dashboard/chat-customer/")[1] || "";
                                if (selectedCustomerId) {
                                        dispatch(clearUnreadCustomer({ customerId: selectedCustomerId }));
                                }
                        }
                        if (pathname.startsWith("/seller/dashboard/chat-support")) {
                                dispatch(clearUnreadSupport());
                        }
                }

                if (userInfo?.role === "admin") {
                        if (pathname.startsWith("/admin/dashboard/chat-seller")) {
                                const selectedSellerId = pathname.split("/admin/dashboard/chat-seller/")[1] || "";
                                if (selectedSellerId) {
                                        dispatch(clearAdminSellerUnread({ sellerId: selectedSellerId }));
                                }
                        }
                }
        }, [pathname, userInfo?.role, dispatch]);
        return (
                <div className="workspace w-full min-h-screen">
                        <Header showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
                        <Sidebar showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
                        <div className="workspace-body ml-0 lg:ml-[260px] pt-[78px] transition-all">
                                <Outlet />
                        </div>
                </div>
        );
};

export default MainLayout;
