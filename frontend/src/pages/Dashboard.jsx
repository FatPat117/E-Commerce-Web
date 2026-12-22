import React, { useEffect, useState } from "react";
import { FaBell, FaBorderAll, FaHeart, FaKey, FaList, FaSignOutAlt } from "react-icons/fa";
import { IoIosHome, IoMdChatbubbles } from "react-icons/io";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import orderSocket from "../utils/orderSocket";
import { customer_logout, userReset } from "../store/reducers/authReducer";
import { cartReset } from "../store/reducers/cartReducer";
import { registerIncomingMessage } from "../store/reducers/chatReducer";
import { pushNotification } from "../store/reducers/notificationReducer";
import { translateOrderStatus } from "../utils/translateApiMessage";
const Dashboard = () => {
        const { t } = useTranslation();
        const navigate = useNavigate();
        const { pathname } = useLocation();
        const [filterShow, setFilterShow] = useState(false);
        const dispatch = useDispatch();
        const { userInfo } = useSelector((state) => state.auth);
        const { unreadCount } = useSelector((state) => state.notification);
        const { friendUnreadById } = useSelector((state) => state.chat);
        const unreadChatCount = Object.values(friendUnreadById).reduce((sum, count) => sum + count, 0);

        useEffect(() => {
                if (!userInfo?.id) return;

                const registerPresence = () => {
                        orderSocket.emit("add_user", userInfo.id, userInfo);
                };

                registerPresence();
                orderSocket.on("connect", registerPresence);
                const handleOrderStatusUpdated = ({ deliveryStatus }) => {
                        const statusLabel = translateOrderStatus(deliveryStatus, t);
                        toast.success(t("api.order.statusChangedToast", { status: statusLabel }));
                        dispatch(
                                pushNotification({
                                        type: "order",
                                        title: t("api.order.socketTitle"),
                                        message: t("api.order.socketMessage", { status: statusLabel }),
                                        link: "/dashboard/my-orders",
                                })
                        );
                };

                const handleSellerMessage = (message) => {
                        const onChatRoute = pathname.startsWith("/dashboard/chat");
                        const selectedSellerId = pathname.split("/dashboard/chat/")[1] || "";
                        const sameConversation =
                                selectedSellerId && selectedSellerId.toString() === message?.senderId?.toString();
                        const isVisibleTab = typeof document !== "undefined" ? document.visibilityState === "visible" : true;

                        if (onChatRoute && sameConversation && isVisibleTab) return;

                        dispatch(registerIncomingMessage(message));
                        const sender = message?.senderName || t("api.chat.seller");
                        dispatch(
                                pushNotification({
                                        type: "chat",
                                        title: t("api.chat.newMessageFrom", { name: sender }),
                                        message: message?.message || t("api.chat.sentAMessage"),
                                        link: `/dashboard/chat/${message?.senderId || ""}`,
                                })
                        );
                        toast(
                                t("api.chat.toast", {
                                        name: sender,
                                        text: message?.message || t("api.chat.sentAMessage"),
                                }),
                                {
                                        icon: "💬",
                                }
                        );
                };

                orderSocket.on("seller_message", handleSellerMessage);
                orderSocket.on("order_status_updated", handleOrderStatusUpdated);
                return () => {
                        orderSocket.off("connect", registerPresence);
                        orderSocket.off("order_status_updated", handleOrderStatusUpdated);
                        orderSocket.off("seller_message", handleSellerMessage);
                };
        }, [userInfo, pathname, dispatch, t]);

        const logOut = async () => {
                dispatch(customer_logout());
                dispatch(userReset());
                dispatch(cartReset());
                navigate("/");
        };
        return (
                <div>
                        <div className="customer-account mt-5">
                                <div className="w-[90%] mx-auto block md-lg:hidden ">
                                        <button
                                                onClick={() => setFilterShow(!filterShow)}
                                                aria-label="Account menu" aria-expanded={filterShow} className="text-center p-3 bg-[var(--ink)] text-white"
                                        >
                                                <FaList />
                                        </button>
                                </div>

                                {/* SideBar*/}
                                <div className="h-full mx-auto ">
                                        <div className="py-5 flex md-lg:w-[90%] mx-auto relative">
                                                <div
                                                        className={`rounded-sm z-50 absolute md-lg:relative md-lg:left-0 ${
                                                                filterShow ? "left-2" : "-left-[360px]"
                                                        } w-[270px] ml-4 bg-white`}
                                                >
                                                        <ul className="py-2 text-slate-600 px-4 flex flex-col gap-3">
                                                                <li className="cursor-pointer flex justify-start items-center gap-2 py-2">
                                                                        <span className="text-xl">
                                                                                <IoIosHome />
                                                                        </span>
                                                                        <Link to="/dashboard" className="block ">
                                                                                Dashboard
                                                                        </Link>
                                                                </li>

                                                                <li className="cursor-pointer flex justify-start items-center gap-2 py-2">
                                                                        <span className="text-xl">
                                                                                <FaBorderAll />
                                                                        </span>
                                                                        <Link to="my-orders" className="block ">
                                                                                My Orders
                                                                        </Link>
                                                                </li>

                                                                <li className="cursor-pointer flex justify-start items-center gap-2 py-2">
                                                                        <span className="text-xl">
                                                                                <FaHeart />
                                                                        </span>
                                                                        <Link to="my-wishlist" className="block ">
                                                                                My Wishlist
                                                                        </Link>
                                                                </li>

                                                                <li className="cursor-pointer flex justify-start items-center gap-2 py-2">
                                                                        <span className="text-xl relative">
                                                                                <FaBell />
                                                                                {unreadCount > 0 ? (
                                                                                        <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                                                                                                {unreadCount > 99 ? "99+" : unreadCount}
                                                                                        </span>
                                                                                ) : null}
                                                                        </span>
                                                                        <Link to="/dashboard/notifications" className="block ">
                                                                                Notifications
                                                                        </Link>
                                                                </li>

                                                                <li className="cursor-pointer flex justify-start items-center gap-2 py-2">
                                                                        <span className="text-xl relative">
                                                                                <IoMdChatbubbles />
                                                                                {unreadChatCount > 0 ? (
                                                                                        <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                                                                                                {unreadChatCount > 99 ? "99+" : unreadChatCount}
                                                                                        </span>
                                                                                ) : null}
                                                                        </span>
                                                                        <Link to="/dashboard/chat" className="block ">
                                                                                Chat
                                                                        </Link>
                                                                </li>

                                                                <li className="cursor-pointer flex justify-start items-center gap-2 py-2">
                                                                        <span className="text-xl">
                                                                                <FaKey />
                                                                        </span>
                                                                        <Link to="change-password" className="block ">
                                                                                Change Password
                                                                        </Link>
                                                                </li>

                                                                <li
                                                                        onClick={logOut}
                                                                        className="cursor-pointer flex justify-start items-center gap-2 py-2"
                                                                >
                                                                        <span className="text-xl">
                                                                                <FaSignOutAlt />
                                                                        </span>
                                                                        <Link to="#" className="block ">
                                                                                Logout
                                                                        </Link>
                                                                </li>
                                                        </ul>
                                                </div>

                                                <div className="min-w-0 w-full md-lg:w-[calc(100%-270px)]">
                                                        <div className="mx-0 md-lg:mx-4">
                                                                <Outlet />
                                                        </div>
                                                </div>
                                        </div>
                                </div>
                        </div>
                </div>
        );
};

export default Dashboard;
