import React, { useEffect, useState } from "react";
import { BiLogOutCircle } from "react-icons/bi";
import { FaTimes } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiShoppingBag } from "react-icons/fi";
import { getNav } from "../navigation";
import { logout } from "../store/Reducers/authReducer";
const Sidebar = ({ showSidebar, setShowSidebar }) => {
        const navigate = useNavigate();
        const dispatch = useDispatch();
        const { pathname } = useLocation();
        const [allNav, setAllNav] = useState([]);

        const { role } = useSelector((state) => state.auth);
        const {
                unreadCustomerCount,
                unreadSupportCount,
                lastCustomerNotification,
                lastSupportNotification,
                unreadAdminChatCount,
                lastAdminChatNotification,
        } = useSelector((state) => state.chat);
        const { unreadCount: unreadOrderCount, latestNotification } = useSelector((state) => state.orderNotification);
        const { unseenCompletedWithdrawCount, latestUnseenCompleted } = useSelector((state) => state.payment);
        const { paymentRequestCount, sellerRequestCount } = useSelector((state) => state.adminBadge);
        useEffect(() => {
                const navs = getNav(role);
                setAllNav(navs);
        }, [role]);

        const Logout = () => {
                dispatch(logout({ navigate, role }));
        };
        return (
                <>
                        {/* Overlay */}
                        <div
                                onClick={() => setShowSidebar(false)}
                                className={`${
                                        showSidebar ? "visible opacity-100" : "invisible opacity-0"
                                } fixed top-0 left-0 w-screen h-screen bg-[#8cbce780] transition-opacity duration-200 z-40 lg:hidden`}
                        ></div>

                        {/* Sidebar */}
                        <aside
                                className={`workspace-nav w-[260px] fixed z-50 top-0 h-screen shadow-[0_0_15px_0_rgb(34_41_47_/_5%)] transition-all ${
                                        showSidebar ? "left-0" : "left-[-280px] lg:left-0"
                                }`}
                        >
                                <Link className="workspace-brand" to={`/${role}/dashboard`} onClick={() => setShowSidebar(false)}>
                                        <FiShoppingBag />Easy<span>Shop</span>
                                </Link>
                                <p className="nav-caption">{role} workspace</p>
                                <div className="px-[16px] ">
                                        <button aria-label="Close navigation"
                                                onClick={() => setShowSidebar(false)}
                                                className="absolute top-2 right-0 cursor-pointer p-2 lg:hidden"
                                        >
                                                <FaTimes size={20} />
                                        </button>

                                        <ul>
                                                {allNav.map((nav, idx) => (
                                                        <li key={idx}>
                                                                <Link
                                                                        to={nav.path}
                                                                        aria-current={pathname === nav.path ? "page" : undefined}
                                                                        onClick={() => setShowSidebar(false)}
                                                                        className={`${
                                                                                pathname === nav.path
                                                                                        ? "bg-blue-600 shadow-indigo-500/50 text-white duration-400"
                                                                                        : "text-[#030811] font-bold duration-200"
                                                                        } px-[12px] py-[12px] rounded-md flex justify-start text-md md:text-lg items-center gap-3 hover:pl-6 transition-all w-full mb-1`}
                                                                >
                                                                        <span>{nav.icon}</span>
                                                                        <span className="flex items-center justify-between w-full gap-2">
                                                                                <span className="flex flex-col leading-tight">
                                                                                        <span>{nav.title}</span>
                                                                                        {nav.path ===
                                                                                                "/seller/dashboard/chat-customer" &&
                                                                                        lastCustomerNotification?.senderName ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        {
                                                                                                                lastCustomerNotification.senderName
                                                                                                        }
                                                                                                        {": "}
                                                                                                        {
                                                                                                                lastCustomerNotification.text
                                                                                                        }
                                                                                                </span>
                                                                                        ) : null}
                                                                                        {nav.path === "/seller/dashboard/chat-support" &&
                                                                                        lastSupportNotification?.senderName ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        {
                                                                                                                lastSupportNotification.senderName
                                                                                                        }
                                                                                                        {": "}
                                                                                                        {lastSupportNotification.text}
                                                                                                </span>
                                                                                        ) : null}
                                                                                        {nav.path === "/admin/dashboard/chat-seller" &&
                                                                                        lastAdminChatNotification?.senderName ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        {lastAdminChatNotification.senderName}
                                                                                                        {": "}
                                                                                                        {lastAdminChatNotification.text}
                                                                                                </span>
                                                                                        ) : null}
                                                                                        {nav.path === "/admin/dashboard/payment-request" &&
                                                                                        paymentRequestCount > 0 ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        {paymentRequestCount} yêu cầu chờ xử lý
                                                                                                </span>
                                                                                        ) : null}
                                                                                        {nav.path === "/admin/dashboard/sellers-request" &&
                                                                                        sellerRequestCount > 0 ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        {sellerRequestCount} seller chờ duyệt
                                                                                                </span>
                                                                                        ) : null}
                                                                                        {nav.path === "/seller/dashboard/orders" &&
                                                                                        latestNotification ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        {latestNotification.message}
                                                                                                </span>
                                                                                        ) : null}
                                                                                        {nav.path === "/seller/dashboard/payments" &&
                                                                                        unseenCompletedWithdrawCount > 0 &&
                                                                                        latestUnseenCompleted != null ? (
                                                                                                <span className="text-[11px] opacity-80 truncate max-w-[145px]">
                                                                                                        Rút tiền ${latestUnseenCompleted.amount}{" "}
                                                                                                        đã hoàn tất
                                                                                                </span>
                                                                                        ) : null}
                                                                                </span>
                                                                                {nav.path === "/seller/dashboard/chat-customer" &&
                                                                                unreadCustomerCount > 0 ? (
                                                                                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                                {unreadCustomerCount > 99
                                                                                                        ? "99+"
                                                                                                        : unreadCustomerCount}
                                                                                        </span>
                                                                                ) : null}
                                                                                {nav.path === "/seller/dashboard/chat-support" &&
                                                                                unreadSupportCount > 0 ? (
                                                                                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                                {unreadSupportCount > 99
                                                                                                        ? "99+"
                                                                                                        : unreadSupportCount}
                                                                                        </span>
                                                                                ) : null}
                                                                                {nav.path === "/admin/dashboard/chat-seller" &&
                                                                                unreadAdminChatCount > 0 ? (
                                                                                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                                {unreadAdminChatCount > 99
                                                                                                        ? "99+"
                                                                                                        : unreadAdminChatCount}
                                                                                        </span>
                                                                                ) : null}
                                                                                {nav.path === "/admin/dashboard/payment-request" &&
                                                                                paymentRequestCount > 0 ? (
                                                                                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                                {paymentRequestCount > 99
                                                                                                        ? "99+"
                                                                                                        : paymentRequestCount}
                                                                                        </span>
                                                                                ) : null}
                                                                                {nav.path === "/admin/dashboard/sellers-request" &&
                                                                                sellerRequestCount > 0 ? (
                                                                                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                                {sellerRequestCount > 99
                                                                                                        ? "99+"
                                                                                                        : sellerRequestCount}
                                                                                        </span>
                                                                                ) : null}
                                                                                {nav.path === "/seller/dashboard/orders" &&
                                                                                unreadOrderCount > 0 ? (
                                                                                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                                {unreadOrderCount > 99
                                                                                                        ? "99+"
                                                                                                        : unreadOrderCount}
                                                                                        </span>
                                                                                ) : null}
                                                                                {nav.path === "/seller/dashboard/payments" &&
                                                                                unseenCompletedWithdrawCount > 0 ? (
                                                                                        <span
                                                                                                className="min-w-[20px] h-[20px] px-1 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center"
                                                                                                title="Có yêu cầu rút tiền đã được xử lý"
                                                                                        >
                                                                                                {unseenCompletedWithdrawCount > 99
                                                                                                        ? "99+"
                                                                                                        : unseenCompletedWithdrawCount}
                                                                                        </span>
                                                                                ) : null}
                                                                        </span>
                                                                </Link>
                                                        </li>
                                                ))}

                                                <li>
                                                        <button
                                                                onClick={Logout}
                                                                className="cursor-pointer text-[#030811] font-bold duration-200 px-[12px] py-[12px] rounded-md flex justify-start text-md md:text-lg items-center gap-3 hover:pl-6 transition-all w-full mb-1"
                                                        >
                                                                <BiLogOutCircle />
                                                                <span>Logout</span>
                                                        </button>
                                                </li>
                                        </ul>
                                </div>
                        </aside>
                </>
        );
};

export default Sidebar;
