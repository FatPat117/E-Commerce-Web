import React, { useEffect, useRef, useState } from "react";
import { FaList } from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import {
        clearAllAdminSellerUnread,
        clearAdminSellerUnread,
        clearHighlightedAdminSeller,
        get_admin_messages,
        get_sellers,
        messageClear,
        send_message_admin_to_seller,
        updateSellerMessage,
} from "../../store/Reducers/chatReducer";
import { socket } from "../../utils/utils";
const ChatSeller = () => {
        const scrollRef = useRef(null);
        const { userInfo } = useSelector((state) => state.auth);
        const { sellerId } = useParams();
        const dispatch = useDispatch();
        const {
                sellers,
                activeSeller,
                sellerAdminMessage,
                currentSeller,
                successMessage,
                adminSellerUnreadById,
                adminSellerLastMessageById,
                highlightedAdminSellerId,
                unreadAdminChatCount,
        } = useSelector((state) => state.chat);
        const [show, setShow] = useState(false);
        const [text, setText] = useState("");
        const [receiverMessage, setReceiverMessage] = useState(null);

        useEffect(() => {
                dispatch(get_sellers());
        }, []);

        const sendMessage = (e) => {
                e.preventDefault();
                if (!text || !sellerId) return;
                dispatch(
                        send_message_admin_to_seller({
                                senderId: userInfo?._id || "",
                                receiverId: sellerId,
                                text,
                                name: "Admin Support",
                        })
                );
                setText("");
        };

        useEffect(() => {
                if (sellerId) {
                        dispatch(clearAdminSellerUnread({ sellerId }));
                        dispatch(get_admin_messages(sellerId));
                }
        }, [sellerId, dispatch]);

        useEffect(() => {
                if (successMessage) {
                        socket.emit("send_message_admin_to_seller", sellerAdminMessage[sellerAdminMessage.length - 1]);
                        dispatch(messageClear());
                }
        }, [successMessage, sellerAdminMessage, dispatch]);

        useEffect(() => {
                const handleCustomerMessage = (message) => {
                        setReceiverMessage(message);
                };

                socket.on("received_seller_message", handleCustomerMessage);

                return () => {
                        socket.off("received_seller_message", handleCustomerMessage);
                };
        }, []);

        useEffect(() => {
                if (receiverMessage) {
                        if (
                                sellerId == receiverMessage.senderId &&
                                (userInfo?._id == receiverMessage.receiverId || receiverMessage.receiverId == "")
                        ) {
                                dispatch(updateSellerMessage(receiverMessage));
                                dispatch(clearAdminSellerUnread({ sellerId }));
                        }
                }
        }, [receiverMessage, sellerId, userInfo?._id, dispatch]);

        useEffect(() => {
                if (!highlightedAdminSellerId) return;
                const timeoutId = setTimeout(() => {
                        dispatch(clearHighlightedAdminSeller());
                }, 2500);
                return () => clearTimeout(timeoutId);
        }, [highlightedAdminSellerId, dispatch]);

        // Scroll
        useEffect(() => {
                scrollRef.current?.scrollIntoView({ behavior: "smooth" });
        }, [receiverMessage, sellerAdminMessage]);
        return (
                <div className="px-2 lg:px-7 pt-5">
                        <div className="w-full p-4 bg-[#6a5fdf] rounded-md  h-[calc(100vh-140px)]">
                                <div className="flex w-full h-full relative">
                                        {/* Sidebar */}
                                        <div
                                                className={`w-[280px] h-full absolute z-10 ${
                                                        show ? "-left-[16px]" : "-left-[336px]"
                                                } md:left-0 md:relative transition-all duration-300`}
                                        >
                                                <div className="w-full h-[calc(100vh-177px)] bg-[#9e99e9] md:bg-transparent overflow-y-auto transition-all duration-300">
                                                        <div className="flex text-xl justify-between items-center p-4 md:p-0 md:px-3 md:pb-3 text-white">
                                                                <div className="flex items-center gap-2">
                                                                        <h2>Seller</h2>
                                                                        {unreadAdminChatCount > 0 ? (
                                                                                <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                                                                        {unreadAdminChatCount > 99
                                                                                                ? "99+"
                                                                                                : unreadAdminChatCount}
                                                                                </span>
                                                                        ) : null}
                                                                </div>
                                                                <button
                                                                        type="button"
                                                                        onClick={() => dispatch(clearAllAdminSellerUnread())}
                                                                        className="text-[11px] px-2 py-1 rounded-md bg-white/20 hover:bg-white/30 transition-colors"
                                                                >
                                                                        Mark all read
                                                                </button>
                                                                <span
                                                                        className="block cursor-pointer md:hidden"
                                                                        onClick={() => setShow(!show)}
                                                                >
                                                                        <IoMdClose />
                                                                </span>
                                                        </div>

                                                        {/* Chat list */}
                                                        {sellers?.map((seller, idx) => {
                                                                const sellerIdKey = seller?._id?.toString();
                                                                const unreadCount = adminSellerUnreadById[sellerIdKey] || 0;
                                                                const lastMessagePreview =
                                                                        adminSellerLastMessageById[sellerIdKey];
                                                                return (
                                                                <Link
                                                                        to={`/admin/dashboard/chat-seller/${seller._id}`}
                                                                        key={idx}
                                                                        className={`min-h-[60px] flex items-center justify-start gap-3 text-white p-2 rounded-md cursor-pointer transition-all duration-300 ${
                                                                                currentSeller?._id.toString() ==
                                                                                seller?._id.toString()
                                                                                        ? "bg-[#8288ed]"
                                                                                        : highlightedAdminSellerId ===
                                                                                          sellerIdKey
                                                                                        ? "bg-yellow-500/60 ring-2 ring-yellow-300"
                                                                                        : "bg-transparent"
                                                                        }`}
                                                                >
                                                                        <div className="relative">
                                                                                <img
                                                                                        src={
                                                                                                seller.image ||
                                                                                                "/images/admin.jpg"
                                                                                        }
                                                                                        alt="avatar"
                                                                                        className="w-[38px] h-[38px] rounded-full border-white border-2 max-w-[38px] p-[2px] "
                                                                                />
                                                                                {activeSeller?.some(
                                                                                        (sel) =>
                                                                                                sel?.sellerId.toString() ==
                                                                                                seller?._id.toString()
                                                                                ) && (
                                                                                        <div className="w-[10px] h-[10px] bg-green-500 rounded-full absolute right-0 bottom-0"></div>
                                                                                )}
                                                                        </div>

                                                                        <div className="flex justify-center items-start flex-col w-full">
                                                                                <div className="flex justify-between items-center w-full">
                                                                                        <h2 className="text-base font-semibold">
                                                                                                {seller?.name}
                                                                                        </h2>
                                                                                        {unreadCount > 0 ? (
                                                                                                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[11px] flex items-center justify-center">
                                                                                                        {unreadCount > 99
                                                                                                                ? "99+"
                                                                                                                : unreadCount}
                                                                                                </span>
                                                                                        ) : null}
                                                                                </div>
                                                                                {lastMessagePreview?.text ? (
                                                                                        <span className="text-[12px] text-white/80 truncate max-w-[160px]">
                                                                                                {lastMessagePreview.senderName
                                                                                                        ? `${lastMessagePreview.senderName}: `
                                                                                                        : ""}
                                                                                                {lastMessagePreview.text}
                                                                                        </span>
                                                                                ) : null}
                                                                        </div>
                                                                </Link>
                                                                );
                                                        })}
                                                </div>
                                        </div>

                                        {/* Chat Box */}
                                        <div className="w-full md:w-[calc(100%-200px)] md:pl-4">
                                                {/* Top */}
                                                <div className="flex justify-between items-center">
                                                        {sellerId && currentSeller && (
                                                                <div className="flex justify-start items-center gap-3">
                                                                        <div className="relative">
                                                                                <img
                                                                                        src={
                                                                                                currentSeller?.image ||
                                                                                                "/images/admin.jpg"
                                                                                        }
                                                                                        alt="avatar"
                                                                                        className="w-[45px] h-[45px] rounded-full border-green-500 border-2 max-w-[45px] p-[2px] "
                                                                                />
                                                                                <div className="w-[10px] h-[10px] bg-green-500 rounded-full absolute right-0 bottom-0"></div>
                                                                        </div>
                                                                        <h2 className="text-base text-white font-semibold">
                                                                                {currentSeller?.name}
                                                                        </h2>
                                                                </div>
                                                        )}

                                                        <div className="w-[35px] flex md:hidden h-[35px] rounded-sm bg-blue-500 shadow-lg hover:shadow-blue-500/50 hover:shadow-md hover:bg-blue-400 transition-colors duration-300 text-white cursor-pointer justify-between items-center ">
                                                                <span
                                                                        onClick={() => setShow(!show)}
                                                                        className="flex items-center justify-center w-full h-full"
                                                                >
                                                                        <FaList />
                                                                </span>
                                                        </div>
                                                </div>

                                                {/* Message Box */}
                                                <div className="py-4 ">
                                                        <div className="bg-[#475569] h-[calc(100vh-300px)] rounded-md p-3 overflow-y-auto">
                                                                {sellerId ? (
                                                                        sellerAdminMessage?.map((data, idx) => {
                                                                                if (data.senderId == sellerId) {
                                                                                        return (
                                                                                                //     {/* Other Message   */}
                                                                                                <div
                                                                                                        ref={scrollRef}
                                                                                                        key={idx}
                                                                                                        className="w-full flex justify-start items-center"
                                                                                                >
                                                                                                        <div className="flex justify-start items-start gap-2 md:px-3 py-2 max-w-full lg:max-w-[85%]">
                                                                                                                <div>
                                                                                                                        <img
                                                                                                                                src="/images/admin.jpg"
                                                                                                                                alt="avatar"
                                                                                                                                className="w-[38px] h-[38px] rounded-full border-white border-2 max-w-[38px] p-[3px] "
                                                                                                                        />
                                                                                                                </div>
                                                                                                                <div className="flex justify-center items-start flex-col w-full bg-blue-500 shadow-md shadow-blue-500/50 text-white py-1 px-2 rounded-sm ">
                                                                                                                        <span>
                                                                                                                                {
                                                                                                                                        data?.message
                                                                                                                                }
                                                                                                                        </span>
                                                                                                                </div>
                                                                                                        </div>
                                                                                                </div>
                                                                                        );
                                                                                } else
                                                                                        return (
                                                                                                //  {/* My  Message */}
                                                                                                <div
                                                                                                        ref={scrollRef}
                                                                                                        key={idx}
                                                                                                        className="w-full flex justify-end items-center"
                                                                                                >
                                                                                                        <div className="flex justify-start items-start gap-2 md:px-3 py-2 max-w-full lg:max-w-[85%]">
                                                                                                                <div className="flex justify-center items-start flex-col w-full bg-red-500 shadow-md shadow-red-500/50 text-white py-1 px-2 rounded-sm ">
                                                                                                                        <span>
                                                                                                                                {
                                                                                                                                        data?.message
                                                                                                                                }
                                                                                                                        </span>
                                                                                                                </div>
                                                                                                                <div>
                                                                                                                        <img
                                                                                                                                src="/images/admin.jpg"
                                                                                                                                alt="avatar"
                                                                                                                                className="w-[38px] h-[38px] rounded-full border-white border-2 max-w-[38px] p-[3px] "
                                                                                                                        />
                                                                                                                </div>
                                                                                                        </div>
                                                                                                </div>
                                                                                        );
                                                                        })
                                                                ) : (
                                                                        <div className="flex justify-center items-center h-full">
                                                                                <h2 className="text-white text-2xl font-semibold">
                                                                                        Select a seller to chat
                                                                                </h2>
                                                                        </div>
                                                                )}
                                                        </div>
                                                </div>

                                                {/* Button  */}
                                                <form action="" className="flex gap-3" onSubmit={sendMessage}>
                                                        <input
                                                                value={text}
                                                                onChange={(e) => setText(e.target.value)}
                                                                readOnly={sellerId ? false : true}
                                                                type="text"
                                                                name=""
                                                                id=""
                                                                placeholder="Type your message here..."
                                                                className="w-full flex justify-between items-center px-2 py-3 border-2 border-slate-700 focus:border-white focus:outline-none rounded-md outline-none text-[#d0d2d6] bg-transparent font-medium"
                                                        />

                                                        <button
                                                                disabled={sellerId ? false : true}
                                                                className={` bg-[#06b6d4] hover:shadow-cyan-500/50 hover:bg-[#06b6d4]/90 shadow-md  py-3 rounded-md  font-semibold w-[75px] h-[45px] text-white flex justify-center items-center ${
                                                                        sellerId
                                                                                ? "cursor-pointer"
                                                                                : "cursor-not-allowed"
                                                                }`}
                                                        >
                                                                Send
                                                        </button>
                                                </form>
                                        </div>
                                </div>
                        </div>
                </div>
        );
};

export default ChatSeller;
