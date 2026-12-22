import dotenv from "dotenv";
import moment from "moment/moment.js";
import mongoose from "mongoose";
import Stripe from "stripe";
import AuthOrder from "../../models/authOrder.js";
import Cart from "../../models/cartModel.js";
import Customer from "../../models/customerModel.js";
import CustomerOrder from "../../models/customerOrder.js";
import Voucher from "../../models/voucherModel.js";
import MyShopWallet from "../../models/myShopWallet.js";
import SellerWallet from "../../models/sellerWallet.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {
        computeSellerGroupSubtotal,
        computeSubtotalFromProducts,
        splitDiscountAcrossSellerGroups,
} from "../../utils/orderPricing.js";
import { evaluateVoucher } from "../../utils/voucherUtils.js";
dotenv.config();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const toObjectId = (value, fieldName) => {
        if (!mongoose.isValidObjectId(value)) {
                throw new ApiError(400, `Invalid ${fieldName}`);
        }
        return new mongoose.Types.ObjectId(value);
};

const resolveCustomerDeliveryStatus = (statuses) => {
        if (!statuses?.length) return "pending";
        if (statuses.every((status) => status === "cancelled")) return "cancelled";
        if (statuses.every((status) => status === "delivered")) return "delivered";
        if (statuses.some((status) => status === "warehouse")) return "warehouse";
        if (statuses.some((status) => status === "pending")) return "pending";
        return "pending";
};

const syncCustomerOrderStatusFromAuthOrders = async (orderId) => {
        const orderObjectId = toObjectId(orderId, "orderId");
        const authOrders = await AuthOrder.find({ orderId: orderObjectId }).select("deliveryStatus");
        if (!authOrders.length) return;

        const statuses = authOrders.map((item) => item.deliveryStatus);
        const customerDeliveryStatus = resolveCustomerDeliveryStatus(statuses);
        return CustomerOrder.findByIdAndUpdate(orderObjectId, { deliveryStatus: customerDeliveryStatus }, { new: true });
};

const paymentCheck = async (id) => {
        const order = await CustomerOrder.findById(id);

        if (!order) throw new ApiError(404, "Order not found");

        if (order.paymentStatus === "unpaid") {
                await CustomerOrder.findByIdAndUpdate(id, {
                        deliveryStatus: "cancelled",
                });

                await AuthOrder.updateMany({ orderId: id }, { $set: { deliveryStatus: "cancelled" } });
        }
        return true;
};

const place_order = asyncHandler(async (req, res, next) => {
        const { price, products, shippingFee, items, shippingInfo, navigate, voucherCode } = req.body;
        const userId = req._id || req.body.userInfo.id;
        let authorOrderData = [];
        let cartId = [];
        const tempDate = moment(Date.now()).format("LLL");
        let customerOrderProduct = [];

        if (!products || !Array.isArray(products)) {
                return next(new ApiError(400, "Invalid products data"));
        }

        const serverSubtotal = computeSubtotalFromProducts(products);
        const clientSubtotal = parseInt(price, 10);
        if (
                Number.isFinite(clientSubtotal) &&
                Math.abs(serverSubtotal - clientSubtotal) > Math.max(1, Math.floor(serverSubtotal * 0.03))
        ) {
                return next(new ApiError(400, "Order total mismatch. Please refresh your cart."));
        }

        let voucherDiscount = 0;
        let appliedVoucherCode = "";
        if (voucherCode) {
                const normalized = String(voucherCode).trim().toUpperCase();
                const vDoc = await Voucher.findOne({ code: normalized });
                const evalResult = evaluateVoucher(vDoc, serverSubtotal);
                if (!evalResult.ok) {
                        return next(new ApiError(400, evalResult.message));
                }
                voucherDiscount = evalResult.discountAmount;
                appliedVoucherCode = evalResult.code;
        }

        const discountedSubtotal = Math.max(0, serverSubtotal - voucherDiscount);
        const shipping = parseInt(shippingFee || 0, 10) || 0;
        const orderGrandTotal = discountedSubtotal + shipping;
        const discountShares = splitDiscountAcrossSellerGroups(products, voucherDiscount, serverSubtotal);

        // customerOrderProduct

        for (let i = 0; i < products.length; i++) {
                const pros = products[i]?.products || [];

                for (let j = 0; j < pros.length; j++) {
                        const tempProduct = pros[j].productInfo;
                        tempProduct.quantity = pros[j].quantity;
                        customerOrderProduct.push(tempProduct);
                        if (pros[j]._id) {
                                cartId.push(pros[j]._id);
                        }
                }
        }

        const order = await CustomerOrder.create({
                customerId: userId,
                products: customerOrderProduct,
                price: orderGrandTotal,
                shippingInfo: shippingInfo,
                paymentStatus: "unpaid",
                deliveryStatus: "pending",
                date: tempDate,
                voucherCode: appliedVoucherCode || "",
                voucherDiscount,
                voucherRedeemed: false,
        });

        for (let i = 0; i < products.length; i++) {
                const pros = products[i]?.products || [];
                const sellerId = products[i]?.sellerId;
                const groupSubtotal = computeSellerGroupSubtotal(products[i]);
                const share = discountShares[i] || 0;
                const pri = Math.max(0, groupSubtotal - share);
                let storePros = [];

                for (let j = 0; j < pros.length; j++) {
                        const tempProduct = pros[j].productInfo;
                        tempProduct.quantity = pros[j].quantity;
                        storePros.push(tempProduct);
                }
                authorOrderData.push({
                        orderId: order._id,
                        sellerId: sellerId,
                        price: pri,
                        products: storePros,
                        paymentStatus: "unpaid",
                        deliveryStatus: "pending",
                        shippingInfo: "Easy Main WareHouse",
                        date: tempDate,
                });
        }

        const createdAuthOrders = await AuthOrder.insertMany(authorOrderData);

        const io = req.app.get("io");
        const notifiedSellerIds = new Set();
        for (const authOrder of createdAuthOrders) {
                const sellerId = authOrder?.sellerId?.toString?.();
                if (!sellerId || notifiedSellerIds.has(sellerId)) continue;
                notifiedSellerIds.add(sellerId);

                io?.to(`seller:${sellerId}`).emit("seller_new_order", {
                        orderId: authOrder._id.toString(),
                        itemCount: authOrder?.products?.length || 0,
                        totalPrice: authOrder?.price || 0,
                        createdAt: Date.now(),
                        message: `New order #${authOrder._id.toString().slice(-6)} has arrived`,
                });
        }

        for (let i = 0; i < cartId.length; i++) {
                await Cart.findByIdAndDelete(cartId[i]);
        }

        setTimeout(() => {
                paymentCheck(order._id).catch((err) => console.error("paymentCheck error:", err));
        }, 10000);

        res.status(200).json(
                new ApiResponse(200, "Order placed successfully", {
                        orderId: order._id,
                        totalPrice: orderGrandTotal,
                        subtotal: serverSubtotal,
                        voucherDiscount,
                        voucherCode: appliedVoucherCode || null,
                        shippingFee: shipping,
                })
        );
});

const get_dashboard_data = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        const customerObjectId = toObjectId(userId, "customerId");

        // Find if customer is existed
        const existedCustomer = await Customer.findOne({ _id: userId });

        if (!existedCustomer) {
                return next(new ApiError(404, "Customer not found"));
        }

        // Find all Recent orders
        const customerRecentOrders = await CustomerOrder.find({
                customerId: customerObjectId,
        }).limit(5);

        if (customerRecentOrders.length === 0) {
                return next(new ApiError(404, "No orders found"));
        }

        // Find all Pending orders
        const customerPendingOrders = await CustomerOrder.find({
                customerId: customerObjectId,
                deliveryStatus: "pending",
        }).countDocuments();

        // Find all Cancelled orders
        const customerCancelledOrders = await CustomerOrder.find({
                customerId: customerObjectId,
                deliveryStatus: "cancelled",
        }).countDocuments();

        // Find all Total orders
        const customerTotalOrders = await CustomerOrder.find({
                customerId: customerObjectId,
        }).countDocuments();

        res.status(200).json(
                new ApiResponse(200, "", {
                        customerRecentOrders,
                        customerPendingOrders,
                        customerCancelledOrders,
                        customerTotalOrders,
                })
        );
});

const get_order = asyncHandler(async (req, res, next) => {
        const { customerId, status } = req.params;
        const customerObjectId = toObjectId(customerId, "customerId");
        // Find if Customer is existed
        const existedCustomer = await Customer.findOne({ _id: customerId });

        if (!existedCustomer) {
                return next(new ApiError(404, "Customer not found"));
        }

        // Find all orders (newest first)
        const sortNewest = { createdAt: -1 };
        let orders;
        if (status != "all")
                orders = await CustomerOrder.find({
                        customerId: customerObjectId,
                        deliveryStatus: status,
                }).sort(sortNewest);
        else {
                orders = await CustomerOrder.find({
                        customerId: customerObjectId,
                }).sort(sortNewest);
        }
        res.status(200).json(new ApiResponse(200, "", { orders }));
});

const get_order_details = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;

        const order = await CustomerOrder.findById(orderId);

        if (!order) {
                return next(new ApiError(404, "Order not found"));
        }

        res.status(200).json(new ApiResponse(200, "", { order }));
});

const get_admin_orders = asyncHandler(async (req, res, next) => {
        let { perPage, page, searchValue } = req.query;
        perPage = parseInt(perPage, 10);
        page = parseInt(page, 10);
        searchValue = searchValue || "";
        const skipPage = perPage * (page - 1);
        let orders;
        let totalOrder;

        // Find all orders
        orders = await CustomerOrder.aggregate([
                {
                        $lookup: {
                                from: "authorders",
                                localField: "_id",
                                foreignField: "orderId",
                                as: "order",
                        },
                },
        ])
                .skip(skipPage)
                .limit(perPage)
                .sort({ createdAt: -1 });

        totalOrder = await CustomerOrder.aggregate([
                {
                        $lookup: {
                                from: "authorders",
                                localField: "_id",
                                foreignField: "orderId",
                                as: "order",
                        },
                },
        ]);

        res.status(200).json(new ApiResponse(200, "", { orders, totalOrder: totalOrder.length }));
});

const get_admin_order_details = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;
        const orderObjectId = toObjectId(orderId, "orderId");

        const order = await CustomerOrder.aggregate([
                { $match: { _id: orderObjectId } },
                {
                        $lookup: {
                                from: "authorders",
                                localField: "_id",
                                foreignField: "orderId",
                                as: "order",
                        },
                },
        ]);
        res.status(200).json(new ApiResponse(200, "", { order: order[0] }));
});

const admin_order_status_update = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;
        const { deliveryStatus } = req.body;
        const orderObjectId = toObjectId(orderId, "orderId");

        const order = await CustomerOrder.findByIdAndUpdate(orderObjectId, {
                deliveryStatus: deliveryStatus,
        });
        if (!order) {
                return next(new ApiError(404, "Order not updated"));
        }
        await AuthOrder.updateMany({ orderId: orderObjectId }, { deliveryStatus: deliveryStatus });
        req.app
                .get("io")
                ?.to(`customer:${order.customerId?.toString?.() || ""}`)
                .emit("order_status_updated", {
                        orderId: orderObjectId.toString(),
                        deliveryStatus,
                });
        res.status(200).json(
                new ApiResponse(200, "Order status updated successfully", {
                        message: "Order status updated successfully",
                })
        );
});

/** Pending seller line-items created after `since` — for dashboard sync when socket was missed (seller offline). */
const get_seller_order_notifications = asyncHandler(async (req, res, next) => {
        if (req.role !== "seller") {
                return next(new ApiError(403, "Only sellers can access this resource"));
        }
        const sellerObjectId = toObjectId(req._id, "sellerId");
        let sinceDate = req.query.since ? new Date(String(req.query.since)) : null;
        if (!sinceDate || Number.isNaN(sinceDate.getTime())) {
                sinceDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        }

        const orders = await AuthOrder.find({
                sellerId: sellerObjectId,
                deliveryStatus: "pending",
                createdAt: { $gt: sinceDate },
        })
                .sort({ createdAt: -1 })
                .limit(100)
                .select("price products createdAt");

        const notifications = orders.map((o) => ({
                orderId: o._id.toString(),
                itemCount: o.products?.length || 0,
                totalPrice: o.price ?? 0,
                createdAt: o.createdAt?.getTime?.() ?? Date.now(),
                message: `New order #${o._id.toString().slice(-6)} has arrived`,
        }));

        res.status(200).json(new ApiResponse(200, "", { notifications }));
});

const get_seller_orders = asyncHandler(async (req, res, next) => {
        const { sellerId } = req.params;
        const sellerObjectId = toObjectId(sellerId, "sellerId");
        let { perPage, page, searchValue } = req.query;
        perPage = parseInt(perPage, 10);
        page = parseInt(page, 10);
        searchValue = searchValue || "";
        let skipPage = perPage * (page - 1);

        const orders = await AuthOrder.find({ sellerId: sellerObjectId })
                .skip(skipPage)
                .limit(perPage)
                .sort({ createdAt: -1 });

        if (!orders) {
                return next(new ApiError(404, "No orders found"));
        }
        const totalOrder = await AuthOrder.find({ sellerId: sellerObjectId }).countDocuments();
        res.status(200).json(new ApiResponse(200, "", { orders, totalOrder }));
});

const get_seller_order_details = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;

        const order = await AuthOrder.findById(orderId);
        if (!order) {
                return next(new ApiError(404, "Order not found"));
        }
        res.status(200).json(new ApiResponse(200, "", { order }));
});

const seller_order_status_update = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;
        const { deliveryStatus } = req.body;
        const order = await AuthOrder.findByIdAndUpdate(orderId, {
                deliveryStatus: deliveryStatus,
        }, {
                new: true,
        });
        if (!order) {
                return next(new ApiError(404, "Order not updated"));
        }

        const customerOrder = await syncCustomerOrderStatusFromAuthOrders(order.orderId);
        if (customerOrder) {
                req.app
                        .get("io")
                        ?.to(`customer:${customerOrder.customerId?.toString?.() || ""}`)
                        .emit("order_status_updated", {
                                orderId: customerOrder._id.toString(),
                                deliveryStatus: customerOrder.deliveryStatus,
                        });
        }

        res.status(200).json(
                new ApiResponse(200, "Order status updated successfully", {
                        message: "Order status updated successfully",
                })
        );
});

const create_payment_intent = asyncHandler(async (req, res, next) => {
        const { orderId, price } = req.body;
        const payment = await stripe.paymentIntents.create({
                amount: price * 100,
                currency: "usd",
                automatic_payment_methods: {
                        enabled: true,
                },
        });

        if (!payment) return next(new ApiError(400, "Payment intent not created"));
        res.status(200).json(
                new ApiResponse(200, "Payment intent created successfully", { clientSecret: payment.client_secret })
        );
});

const redeemVoucherIfNeeded = async (orderId) => {
        const customerOrder = await CustomerOrder.findById(orderId);
        if (
                customerOrder?.voucherCode &&
                !customerOrder.voucherRedeemed &&
                customerOrder.voucherDiscount > 0
        ) {
                await Voucher.updateOne({ code: customerOrder.voucherCode }, { $inc: { redemptionCount: 1 } });
                await CustomerOrder.findByIdAndUpdate(orderId, { voucherRedeemed: true });
        }
};

const confirm_payment = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;
        const orderObjectId = toObjectId(orderId, "orderId");
        const order = await CustomerOrder.findByIdAndUpdate(orderId, { paymentStatus: "paid" });
        const authOrder = await AuthOrder.updateMany(
                { orderId: orderObjectId },
                { paymentStatus: "paid", deliveryStatus: "pending" }
        );
        await redeemVoucherIfNeeded(orderId);
        const customerOrder = await CustomerOrder.findById(orderId);
        const authOrders = await AuthOrder.find({ orderId: orderObjectId });
        const time = moment(Date.now()).format("l");
        const splitTime = time.split("/");

        await MyShopWallet.create({
                amount: customerOrder.price,
                month: splitTime[0],
                year: splitTime[2],
        });

        for (let i = 0; i < authOrders.length; i++) {
                await SellerWallet.create({
                        sellerId: new mongoose.Types.ObjectId(authOrders[i].sellerId),
                        amount: authOrders[i].price,
                        month: splitTime[0],
                        year: splitTime[2],
                });
        }

        res.status(200).json(new ApiResponse(200, "Payment confirmed successfully", { order }));
});

const confirm_cod_payment = asyncHandler(async (req, res, next) => {
        const { orderId } = req.params;
        const orderObjectId = toObjectId(orderId, "orderId");

        const order = await CustomerOrder.findByIdAndUpdate(orderId, { paymentStatus: "cod" }, { new: true });
        if (!order) {
                return next(new ApiError(404, "Order not found"));
        }

        await AuthOrder.updateMany(
                { orderId: orderObjectId },
                { paymentStatus: "cod", deliveryStatus: "pending" }
        );

        await redeemVoucherIfNeeded(orderId);

        res.status(200).json(new ApiResponse(200, "Cash on delivery confirmed", { order }));
});
export default {
        place_order,
        get_dashboard_data,
        get_order,
        get_order_details,
        get_admin_orders,
        get_admin_order_details,
        admin_order_status_update,
        get_seller_order_notifications,
        get_seller_orders,
        get_seller_order_details,
        seller_order_status_update,
        create_payment_intent,
        confirm_payment,
        confirm_cod_payment,
};
