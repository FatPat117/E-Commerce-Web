import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { markAllNotificationsRead, markNotificationRead } from "../../store/reducers/notificationReducer";

const formatRelativeTime = (timestamp) => {
        if (!timestamp) return "";
        const diffMs = Date.now() - Number(timestamp);
        const diffSec = Math.floor(diffMs / 1000);

        if (diffSec < 10) return "vua xong";
        if (diffSec < 60) return `${diffSec} giay truoc`;

        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin} phut truoc`;

        const diffHour = Math.floor(diffMin / 60);
        if (diffHour < 24) return `${diffHour} gio truoc`;

        const diffDay = Math.floor(diffHour / 24);
        return `${diffDay} ngay truoc`;
};

const Notifications = () => {
        const dispatch = useDispatch();
        const { items } = useSelector((state) => state.notification);
        const [, setTimeTick] = useState(Date.now());

        useEffect(() => {
                const intervalId = setInterval(() => setTimeTick(Date.now()), 30000);
                return () => clearInterval(intervalId);
        }, []);

        return (
                <div className="bg-white rounded-md p-4 min-h-[400px]">
                        <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-semibold text-slate-700">Notifications</h2>
                                <button
                                        onClick={() => dispatch(markAllNotificationsRead())}
                                        className="px-3 py-1 text-sm rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
                                >
                                        Mark all as read
                                </button>
                        </div>

                        <div className="flex flex-col gap-2">
                                {items.length ? (
                                        items.map((item) => (
                                                <Link
                                                        key={item.id}
                                                        to={item.link || "/dashboard"}
                                                        onClick={() => dispatch(markNotificationRead(item.id))}
                                                        className={`border rounded-md p-3 transition-colors ${
                                                                item.isRead
                                                                        ? "bg-white border-slate-200"
                                                                        : "bg-sky-50 border-sky-200"
                                                        }`}
                                                >
                                                        <div className="flex items-center justify-between gap-2">
                                                                <p className="font-medium text-slate-700">
                                                                        {item.title}
                                                                </p>
                                                                <span className="text-[11px] text-slate-500 whitespace-nowrap">
                                                                        {formatRelativeTime(item.createdAt)}
                                                                </span>
                                                        </div>
                                                        <p className="text-sm text-slate-600">{item.message}</p>
                                                </Link>
                                        ))
                                ) : (
                                        <div className="text-slate-500 text-sm">No notifications yet.</div>
                                )}
                        </div>
                </div>
        );
};

export default Notifications;
