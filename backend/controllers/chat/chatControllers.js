import mongoose from "mongoose";
import AdminSellerMessage from "../../models/chat/adminSellerMessage.js";
import SellerCustomerMessage from "../../models/chat/sellerCustomerMessageModel.js";
import SellerCustomer from "../../models/chat/sellerCustomerModel.js";
import Customer from "../../models/customerModel.js";
import Seller from "../../models/sellerModel.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";

const add_customer_friend = asyncHandler(async (req, res, next) => {
        const { userId, sellerId } = req.body;

        // Lấy thông tin user
        const user = await Customer.findById(userId);
        if (!user) {
                return next(new ApiError(404, "User not found"));
        }

        // Nếu không có sellerId thì chỉ trả về danh sách bạn bè
        if (!sellerId) {
                const allFriends = await SellerCustomer.findOne({ myId: new mongoose.Types.ObjectId(userId) });
                return res.status(200).json(
                        new ApiResponse(200, "Friends fetched successfully", {
                                myFriends: allFriends ? allFriends.myFriends : [],
                        })
                );
        }

        // Có sellerId → lấy thông tin seller
        const seller = await Seller.findById(sellerId);
        if (!seller) {
                return next(new ApiError(404, "Seller not found"));
        }

        // Check nếu chưa có thì add seller vào bạn bè user
        const checkSellerWithUser = await SellerCustomer.findOne({
                myId: new mongoose.Types.ObjectId(userId),
                "myFriends.friendId": new mongoose.Types.ObjectId(sellerId),
        });

        if (!checkSellerWithUser) {
                await SellerCustomer.updateOne(
                        { myId: new mongoose.Types.ObjectId(userId) },
                        {
                                $push: {
                                        myFriends: {
                                                friendId: new mongoose.Types.ObjectId(sellerId),
                                                shopName: seller.shopInfo.shopName,
                                                image: seller.image,
                                        },
                                },
                        },
                        { upsert: true } // đảm bảo có document
                );
        }

        // Check nếu chưa có thì add user vào bạn bè seller
        const checkUserWithSeller = await SellerCustomer.findOne({
                myId: new mongoose.Types.ObjectId(sellerId),
                "myFriends.friendId": new mongoose.Types.ObjectId(userId),
        });

        if (!checkUserWithSeller) {
                await SellerCustomer.updateOne(
                        { myId: new mongoose.Types.ObjectId(sellerId) },
                        {
                                $push: {
                                        myFriends: {
                                                friendId: new mongoose.Types.ObjectId(userId),
                                                shopName: user.name,
                                                image: "",
                                        },
                                },
                        },
                        { upsert: true }
                );
        }

        // Lấy messages giữa user & seller
        const messages = await SellerCustomerMessage.find({
                $or: [
                        { senderId: userId, receiverId: sellerId },
                        { senderId: sellerId, receiverId: userId },
                ],
        });

        // Lấy danh sách bạn bè user
        const allFriends = await SellerCustomer.findOne({ myId: new mongoose.Types.ObjectId(userId) });

        // Lấy bạn bè hiện tại
        const currentFriend = allFriends?.myFriends.find(
                (friend) => friend.friendId.toString() === sellerId.toString()
        );

        return res.status(200).json(
                new ApiResponse(200, "Messages fetched successfully", {
                        messages,
                        myFriends: allFriends ? allFriends.myFriends : [],
                        currentFriend: currentFriend || null,
                })
        );
});

const send_message_to_seller = asyncHandler(async (req, res, next) => {
        const { userId, sellerId, text, name } = req.body;

        // Create message
        const message = await SellerCustomerMessage.create({
                senderId: userId,
                receiverId: sellerId,
                message: text,
                senderName: name,
        });

        // Make the top position seller for recent message (User)
        const data = await SellerCustomer.findOne({
                myId: new mongoose.Types.ObjectId(userId),
        });

        let myFriends = data.myFriends;
        let index = myFriends?.findIndex((friend) => friend.friendId.toString() === sellerId.toString());

        while (index > 0) {
                let temp = myFriends[index];
                myFriends[index] = myFriends[index - 1];
                myFriends[index - 1] = temp;
                index--;
        }
        await SellerCustomer.updateOne(
                { myId: new mongoose.Types.ObjectId(userId) },
                { $set: { myFriends: myFriends } }
        );

        // Make the top position user for recent message (Seller)
        const data2 = await SellerCustomer.findOne({
                myId: new mongoose.Types.ObjectId(sellerId),
        });

        let myFriends2 = data2.myFriends;
        let index2 = myFriends2?.findIndex((friend) => friend.friendId.toString() === userId.toString());

        while (index2 > 0) {
                let temp = myFriends2[index2];
                myFriends2[index2] = myFriends2[index2 - 1];
                myFriends2[index2 - 1] = temp;
                index2--;
        }
        await SellerCustomer.updateOne(
                { myId: new mongoose.Types.ObjectId(sellerId) },
                { $set: { myFriends: myFriends2 } }
        );

        return res.status(200).json(new ApiResponse(200, "Message sent successfully", { message }));
});

const get_customers = asyncHandler(async (req, res, next) => {
        const { sellerId } = req.params;

        const data = await SellerCustomer.findOne({ myId: new mongoose.Types.ObjectId(sellerId) });

        if (!data) {
                return next(new ApiError(404, "Seller not found"));
        }

        return res.status(200).json(new ApiResponse(200, "", { customers: data.myFriends }));
});

const get_customer_messages = asyncHandler(async (req, res, next) => {
        const { customerId } = req.params;
        const id = req._id;

        // Lấy messages giữa user & seller
        const messages = await SellerCustomerMessage.find({
                $or: [
                        { senderId: customerId, receiverId: id },
                        { senderId: id, receiverId: customerId },
                ],
        });

        const currentCustomer = await Customer.findById(customerId);
        return res
                .status(200)
                .json(new ApiResponse(200, "Messages fetched successfully", { messages, currentCustomer }));
});

const send_message_to_customer = asyncHandler(async (req, res, next) => {
        const { senderId, receiverId, text, name } = req.body;

        // Create message
        const message = await SellerCustomerMessage.create({
                senderId: senderId,
                receiverId: receiverId,
                message: text,
                senderName: name,
        });

        // Make the top position seller for recent message (User)
        const data = await SellerCustomer.findOne({
                myId: new mongoose.Types.ObjectId(senderId),
        });

        let myFriends = data.myFriends;
        let index = myFriends?.findIndex((friend) => friend.friendId.toString() === receiverId.toString());

        while (index > 0) {
                let temp = myFriends[index];
                myFriends[index] = myFriends[index - 1];
                myFriends[index - 1] = temp;
                index--;
        }
        await SellerCustomer.updateOne(
                { myId: new mongoose.Types.ObjectId(senderId) },
                { $set: { myFriends: myFriends } }
        );

        // Make the top position user for recent message (Seller)
        const data2 = await SellerCustomer.findOne({
                myId: new mongoose.Types.ObjectId(receiverId),
        });

        let myFriends2 = data2.myFriends;
        let index2 = myFriends2?.findIndex((friend) => friend.friendId.toString() === senderId.toString());

        while (index2 > 0) {
                let temp = myFriends2[index2];
                myFriends2[index2] = myFriends2[index2 - 1];
                myFriends2[index2 - 1] = temp;
                index2--;
        }
        await SellerCustomer.updateOne(
                { myId: new mongoose.Types.ObjectId(receiverId) },
                { $set: { myFriends: myFriends2 } }
        );

        return res.status(200).json(new ApiResponse(200, "Message sent successfully", { message }));
});

const get_sellers = asyncHandler(async (req, res, next) => {
        const sellers = await Seller.find();

        if (sellers.length == 0) {
                return next(new ApiError(404, "Sellers not found"));
        }
        return res.status(200).json(new ApiResponse(200, "Sellers fetched successfully", { sellers }));
});

const send_message_admin_to_seller = asyncHandler(async (req, res, next) => {
        const { senderId, receiverId, text, name } = req.body;

        const message = await AdminSellerMessage.create({ senderId, receiverId, message: text, senderName: name });

        return res.status(200).json(new ApiResponse(200, "Message sent successfully", { message }));
});

const get_admin_messages = asyncHandler(async (req, res, next) => {
        const { sellerId } = req.params;
        const adminId = req?._id;

        const messages = await AdminSellerMessage.find({
                $or: [
                        { senderId: adminId, $or: [{ receiverId: sellerId }, { receiverId: "" }] },
                        { senderId: sellerId, $or: [{ receiverId: adminId }, { receiverId: "" }] },
                ],
        });
        const seller = await Seller.findById(sellerId);
        if (!seller) {
                return next(new ApiError(404, "Seller not found"));
        }

        return res.status(200).json(new ApiResponse(200, "Messages fetched successfully", { messages, seller }));
});

const get_seller_messages = asyncHandler(async (req, res, next) => {
        const receiverId = "";
        const adminId = req?._id;
        const messages = await AdminSellerMessage.find({
                $or: [{ senderId: adminId }, { receiverId: adminId }],
        });

        return res.status(200).json(new ApiResponse(200, "Messages fetched successfully", { messages }));
});

/** Tin nhắn từ seller (senderId khác admin) tạo sau mốc since — dùng đồng bộ badge khi admin offline / reconnect */
const get_admin_new_seller_messages = asyncHandler(async (req, res, next) => {
        if (req.role !== "admin") {
                return next(new ApiError(403, "Forbidden"));
        }
        const adminId = req._id.toString();
        const sinceParam = req.query.since;
        const since = sinceParam ? new Date(sinceParam) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        if (Number.isNaN(since.getTime())) {
                return next(new ApiError(400, "Invalid since"));
        }

        const messages = await AdminSellerMessage.find({
                senderId: { $ne: adminId },
                createdAt: { $gte: since },
        }).sort({ createdAt: 1 });

        return res.status(200).json(new ApiResponse(200, "ok", { messages }));
});

export default {
        add_customer_friend,
        send_message_to_seller,
        get_customers,
        get_customer_messages,
        send_message_to_customer,
        get_sellers,
        send_message_admin_to_seller,
        get_admin_messages,
        get_seller_messages,
        get_admin_new_seller_messages,
};
