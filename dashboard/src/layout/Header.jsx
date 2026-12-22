import React, { useEffect, useRef, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { getNav } from "../navigation";
import { FaList } from "react-icons/fa";
import { FaCodePullRequest } from "react-icons/fa6";
import { IoIosChatbubbles, IoMdNotificationsOutline } from "react-icons/io";
import { MdPayment } from "react-icons/md";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { IoCartOutline } from "react-icons/io5";

const AdminNotifyDropdown = () => {
        const [open, setOpen] = useState(false);
        const wrapRef = useRef(null);
        const { unreadAdminChatCount, lastAdminChatNotification } = useSelector((state) => state.chat);
        const { paymentRequestCount, sellerRequestCount } = useSelector((state) => state.adminBadge);

        const total = unreadAdminChatCount + paymentRequestCount + sellerRequestCount;

        useEffect(() => {
                const close = (e) => {
                        if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
                };
                document.addEventListener("mousedown", close);
                return () => document.removeEventListener("mousedown", close);
        }, []);

        return (
                <div className="relative" ref={wrapRef}>
                        <button
                                type="button"
                                onClick={() => setOpen((v) => !v)}
                                className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-[#2a2837]/10 text-[#2a2837] transition hover:bg-[#2a2837]/20"
                                aria-label="Thông báo admin"
                        >
                                <IoMdNotificationsOutline className="text-2xl" />
                                {total > 0 ? (
                                        <span className="absolute -right-0.5 -top-0.5 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                                                {total > 99 ? "99+" : total}
                                        </span>
                                ) : null}
                        </button>

                        {open ? (
                                <div className="absolute right-0 top-12 z-[60] w-[min(100vw-2rem,320px)] rounded-lg border border-[#2a2837]/15 bg-[#f4f3ff] py-2 shadow-xl">
                                        <p className="border-b border-[#2a2837]/10 px-3 pb-2 text-sm font-semibold text-[#2a2837]">
                                                Thông báo
                                        </p>
                                        <div className="max-h-[280px] overflow-y-auto">
                                                <Link
                                                        to="/admin/dashboard/chat-seller"
                                                        onClick={() => setOpen(false)}
                                                        className="flex items-start gap-3 px-3 py-2.5 text-left hover:bg-[#e6e7fb]"
                                                >
                                                        <span className="mt-0.5 text-[#6a5fdf]">
                                                                <IoIosChatbubbles size={20} />
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                                <span className="flex items-center justify-between gap-2 text-sm font-medium text-[#2a2837]">
                                                                        Chat từ seller
                                                                        {unreadAdminChatCount > 0 ? (
                                                                                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] text-white">
                                                                                        {unreadAdminChatCount > 99
                                                                                                ? "99+"
                                                                                                : unreadAdminChatCount}
                                                                                </span>
                                                                        ) : (
                                                                                <span className="text-xs font-normal text-[#2a2837]/50">
                                                                                        0
                                                                                </span>
                                                                        )}
                                                                </span>
                                                                {lastAdminChatNotification?.text ? (
                                                                        <span className="mt-0.5 line-clamp-2 text-xs text-[#2a2837]/70">
                                                                                {lastAdminChatNotification.senderName}:{" "}
                                                                                {lastAdminChatNotification.text}
                                                                        </span>
                                                                ) : null}
                                                        </span>
                                                </Link>

                                                <Link
                                                        to="/admin/dashboard/payment-request"
                                                        onClick={() => setOpen(false)}
                                                        className="flex items-start gap-3 px-3 py-2.5 text-left hover:bg-[#e6e7fb]"
                                                >
                                                        <span className="mt-0.5 text-[#6a5fdf]">
                                                                <MdPayment size={20} />
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                                <span className="flex items-center justify-between gap-2 text-sm font-medium text-[#2a2837]">
                                                                        Yêu cầu thanh toán
                                                                        {paymentRequestCount > 0 ? (
                                                                                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] text-white">
                                                                                        {paymentRequestCount > 99
                                                                                                ? "99+"
                                                                                                : paymentRequestCount}
                                                                                </span>
                                                                        ) : (
                                                                                <span className="text-xs font-normal text-[#2a2837]/50">
                                                                                        0
                                                                                </span>
                                                                        )}
                                                                </span>
                                                                <span className="mt-0.5 text-xs text-[#2a2837]/60">
                                                                        Rút tiền chờ xử lý
                                                                </span>
                                                        </span>
                                                </Link>

                                                <Link
                                                        to="/admin/dashboard/sellers-request"
                                                        onClick={() => setOpen(false)}
                                                        className="flex items-start gap-3 px-3 py-2.5 text-left hover:bg-[#e6e7fb]"
                                                >
                                                        <span className="mt-0.5 text-[#6a5fdf]">
                                                                <FaCodePullRequest size={18} />
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                                <span className="flex items-center justify-between gap-2 text-sm font-medium text-[#2a2837]">
                                                                        Đăng ký seller
                                                                        {sellerRequestCount > 0 ? (
                                                                                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] text-white">
                                                                                        {sellerRequestCount > 99
                                                                                                ? "99+"
                                                                                                : sellerRequestCount}
                                                                                </span>
                                                                        ) : (
                                                                                <span className="text-xs font-normal text-[#2a2837]/50">
                                                                                        0
                                                                                </span>
                                                                        )}
                                                                </span>
                                                                <span className="mt-0.5 text-xs text-[#2a2837]/60">
                                                                        Tài khoản chờ duyệt
                                                                </span>
                                                        </span>
                                                </Link>
                                        </div>
                                </div>
                        ) : null}
                </div>
        );
};

const SellerNotifyDropdown = () => {
        const [open, setOpen] = useState(false);
        const wrapRef = useRef(null);
        const { unreadCount: unreadOrderCount, latestNotification } = useSelector((state) => state.orderNotification);
        const { unseenCompletedWithdrawCount, latestUnseenCompleted } = useSelector((state) => state.payment);

        const paymentTotal = unseenCompletedWithdrawCount;
        const total = paymentTotal + unreadOrderCount;

        useEffect(() => {
                const close = (e) => {
                        if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
                };
                document.addEventListener("mousedown", close);
                return () => document.removeEventListener("mousedown", close);
        }, []);

        return (
                <div className="relative" ref={wrapRef}>
                        <button
                                type="button"
                                onClick={() => setOpen((v) => !v)}
                                className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-[#2a2837]/10 text-[#2a2837] transition hover:bg-[#2a2837]/20"
                                aria-label="Thông báo seller"
                        >
                                <IoMdNotificationsOutline className="text-2xl" />
                                {total > 0 ? (
                                        <span
                                                className={`absolute -right-0.5 -top-0.5 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-bold text-white ${
                                                        unreadOrderCount > 0 ? "bg-red-500" : "bg-emerald-600"
                                                }`}
                                        >
                                                {total > 99 ? "99+" : total}
                                        </span>
                                ) : null}
                        </button>

                        {open ? (
                                <div className="absolute right-0 top-12 z-[60] w-[min(100vw-2rem,320px)] rounded-lg border border-[#2a2837]/15 bg-[#f4f3ff] py-2 shadow-xl">
                                        <p className="border-b border-[#2a2837]/10 px-3 pb-2 text-sm font-semibold text-[#2a2837]">
                                                Thông báo
                                        </p>
                                        <div className="max-h-[280px] overflow-y-auto">
                                                <Link
                                                        to="/seller/dashboard/payments"
                                                        onClick={() => setOpen(false)}
                                                        className="flex items-start gap-3 px-3 py-2.5 text-left hover:bg-[#e6e7fb]"
                                                >
                                                        <span className="mt-0.5 text-emerald-600">
                                                                <MdPayment size={20} />
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                                <span className="flex items-center justify-between gap-2 text-sm font-medium text-[#2a2837]">
                                                                        Rút tiền đã duyệt
                                                                        {paymentTotal > 0 ? (
                                                                                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] text-white">
                                                                                        {paymentTotal > 99 ? "99+" : paymentTotal}
                                                                                </span>
                                                                        ) : (
                                                                                <span className="text-xs font-normal text-[#2a2837]/50">
                                                                                        0
                                                                                </span>
                                                                        )}
                                                                </span>
                                                                <span className="mt-0.5 line-clamp-2 text-xs text-[#2a2837]/70">
                                                                        {latestUnseenCompleted != null
                                                                                ? `Gần nhất: $${latestUnseenCompleted.amount} — admin đã chấp nhận`
                                                                                : "Không có yêu cầu rút mới được duyệt"}
                                                                </span>
                                                        </span>
                                                </Link>

                                                <Link
                                                        to="/seller/dashboard/orders"
                                                        onClick={() => setOpen(false)}
                                                        className="flex items-start gap-3 px-3 py-2.5 text-left hover:bg-[#e6e7fb]"
                                                >
                                                        <span className="mt-0.5 text-[#6a5fdf]">
                                                                <IoCartOutline size={20} />
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                                <span className="flex items-center justify-between gap-2 text-sm font-medium text-[#2a2837]">
                                                                        Đơn hàng
                                                                        {unreadOrderCount > 0 ? (
                                                                                <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] text-white">
                                                                                        {unreadOrderCount > 99
                                                                                                ? "99+"
                                                                                                : unreadOrderCount}
                                                                                </span>
                                                                        ) : (
                                                                                <span className="text-xs font-normal text-[#2a2837]/50">
                                                                                        0
                                                                                </span>
                                                                        )}
                                                                </span>
                                                                {latestNotification?.message ? (
                                                                        <span className="mt-0.5 line-clamp-2 text-xs text-[#2a2837]/70">
                                                                                {latestNotification.message}
                                                                        </span>
                                                                ) : (
                                                                        <span className="mt-0.5 text-xs text-[#2a2837]/60">
                                                                                Đơn mới từ khách
                                                                        </span>
                                                                )}
                                                        </span>
                                                </Link>
                                        </div>
                                </div>
                        ) : null}
                </div>
        );
};

const Header = ({ showSidebar, setShowSidebar }) => {
        const { userInfo } = useSelector((state) => state.auth);
        const [term, setTerm] = useState("");
        const matches = term.trim() ? getNav(userInfo?.role).filter(item =>
                item.title.toLowerCase().includes(term.trim().toLowerCase())
        ) : [];
        return (
                <header className="fixed top-0 left-0 w-full z-40">
                        <div className="ml-0 lg:ml-[260px] h-[76px] flex justify-between items-center bg-white border-b px-5 lg:px-8 transition-all ">
                                <button aria-label="Toggle navigation" aria-expanded={showSidebar}
                                        onClick={() => setShowSidebar(!showSidebar)}
                                        className="cursor-pointer w-[35px] flex lg:hidden h-[35px] rounded-md bg-emerald-100 text-emerald-900 transition-all justify-center items-center "
                                >
                                        <span>
                                                <FaList />
                                        </span>
                                </button>

                                <div className="workspace-search hidden md:flex" onBlur={e => {
                                        if (!e.currentTarget.contains(e.relatedTarget)) setTerm("");
                                }}>
                                        <FiSearch />
                                        <input type="search" aria-label="Search navigation" placeholder="Search pages…" value={term}
                                                onChange={e => setTerm(e.target.value)}
                                                onKeyDown={e => {
                                                        if (e.key === "Escape") setTerm("");
                                                        if (e.key === "Enter") e.currentTarget.parentElement.querySelector("a")?.click();
                                                }} />
                                        {term.trim() && <div>
                                                {matches.length ? matches.map(item => <Link key={item.path} to={item.path} onClick={() => setTerm("")}>{item.icon}{item.title}</Link>) : <p>No matching pages</p>}
                                        </div>}
                                </div>
                                <div className="flex items-center justify-center gap-4 md:gap-6 relative ">
                                        {userInfo?.role === "admin" ? <AdminNotifyDropdown /> : null}
                                        {userInfo?.role === "seller" ? <SellerNotifyDropdown /> : null}
                                        <div className="flex justify-center items-center">
                                                <div className="flex justify-center items-center gap-3">
                                                        <div className="flex justify-center items-center flex-col text-end">
                                                                <h2 className="text-md font-bold">{userInfo?.name}</h2>
                                                                <span className="text-[14px] w-full font-normal">
                                                                        {userInfo?.role}
                                                                </span>
                                                        </div>
                                                        {userInfo?.role == "admin" ? (
                                                                <img
                                                                        src="/images/admin.jpg"
                                                                        alt="avatar"
                                                                        className="w-[45px] h-[45px] rounded-full object-cover overflow-hidden"
                                                                />
                                                        ) : (
                                                                <img
                                                                        src={userInfo?.image}
                                                                        alt="avatar"
                                                                        className="w-[45px] h-[45px] rounded-full object-cover overflow-hidden"
                                                                />
                                                        )}
                                                </div>
                                        </div>
                                </div>
                        </div>
                </header>
        );
};

export default Header;
