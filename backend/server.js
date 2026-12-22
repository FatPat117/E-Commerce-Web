import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import http from "http";
import { Server } from "socket.io";

import globalErrorHandler, { notFound } from "./middlewares/error.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import categoryRoutes from "./routes/dashboard/categoryRoutes.js";
import dashboardRoutes from "./routes/dashboard/dashboardRoutes.js";
import productRoutes from "./routes/dashboard/productRoutes.js";
import sellerRoutes from "./routes/dashboard/sellerRoutes.js";
import cartRoutes from "./routes/home/cartRoutes.js";
import customerRoutes from "./routes/home/customerRoutes.js";
import homeRoutes from "./routes/home/homeRoutes.js";
import orderRoutes from "./routes/order/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import connectDB from "./utils/db.js";
dotenv.config();

const app = express();
const server = http.createServer(app);

// Connect DB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
const allowedOrigins =
        process.env.MODE === "pro"
                ? [
                          process.env.CLIENT_CUSTOMER_PRODUCTION_URL?.trim().replace(/\/$/, ""),
                          process.env.CLIENT_ADMIN_PRODUCTION_URL?.trim().replace(/\/$/, ""),
                  ]
                : ["http://localhost:3000", "http://localhost:3001"];

app.use(
        cors({
                origin: function (origin, callback) {
                        if (!origin || allowedOrigins.includes(origin)) {
                                callback(null, true);
                        } else {
                                callback(new Error("Not allowed by CORS"));
                        }
                },
                credentials: true,
        })
);

// Routes
app.use("/api", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/product", productRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
	res.send("Server is running smoothly!");
});

app.use(notFound);
app.use(globalErrorHandler);

// 🔥 Socket.IO init
const io = new Server(server, {
        cors: {
                origin: function (origin, callback) {
                        if (!origin || allowedOrigins.includes(origin)) {
                                callback(null, true);
                        } else {
                                callback(new Error("Not allowed by CORS"));
                        }
                },
                credentials: true,
        },
});
app.set("io", io);

let allCustomer = [];
let allSeller = [];
let admin = {};

const addUser = (customerId, userInfo, socketId) => {
        const existingUserIndex = allCustomer.findIndex(
                (user) => user.customerId.toString() == customerId.toString()
        );

        if (existingUserIndex !== -1) {
                allCustomer[existingUserIndex] = {
                        ...allCustomer[existingUserIndex],
                        userInfo,
                        socketId,
                };
        } else {
                allCustomer.push({ customerId, userInfo, socketId });
        }
        return allCustomer;
};

const addSeller = (sellerId, sellerInfo, socketId) => {
        const existingSellerIndex = allSeller.findIndex(
                (seller) => seller.sellerId.toString() == sellerId.toString()
        );

        if (existingSellerIndex !== -1) {
                allSeller[existingSellerIndex] = {
                        ...allSeller[existingSellerIndex],
                        sellerInfo,
                        socketId,
                };
        } else {
                allSeller.push({ sellerId, sellerInfo, socketId });
        }
        return allSeller;
};

const findCustomer = (customerId) => {
        return allCustomer.find((customer) => customer.customerId.toString() == customerId.toString());
};

const findSeller = (sellerId) => {
        return allSeller.find((seller) => seller.sellerId.toString() == sellerId.toString());
};

const remove = (socketId) => {
        allCustomer = allCustomer.filter((customer) => customer.socketId != socketId);
        allSeller = allSeller.filter((seller) => seller.socketId != socketId);
};

io.on("connection", (socket) => {
        console.log("Client connected:", socket.id);
        socket.on("add_user", (customerId, userInfo) => {
                addUser(customerId, userInfo, socket.id);
                socket.join(`customer:${customerId}`);
                socket.emit("activeSeller", allSeller);
                io.emit("activeCustomer", allCustomer);
        });

        socket.on("add_seller", (sellerId, sellerInfo) => {
                addSeller(sellerId, sellerInfo, socket.id);
                socket.join(`seller:${sellerId}`);
                socket.emit("activeCustomer", allCustomer);
                io.emit("activeSeller", allSeller);
        });

        socket.on("add_admin", (adminInfo) => {
                if (adminInfo) {
                        delete adminInfo["email"];
                        admin = adminInfo;
                        admin["socketId"] = socket.id;
                        socket.emit("activeCustomer", allCustomer);
                        socket.emit("activeSeller", allSeller);
                        io.emit("activeCustomer", allCustomer);
                        io.emit("activeSeller", allSeller);
                }
        });

        // seller send to customer
        socket.on("send_seller_message", (message) => {
                const customer = findCustomer(message.receiverId);

                if (customer) {
                        io.to(customer.socketId).emit("seller_message", message);
                }
        });

        // customer send to seller
        socket.on("send_customer_message", (message) => {
                const seller = findSeller(message.receiverId);

                if (seller) {
                        io.to(seller.socketId).emit("customer_message", message);
                }
        });

        // admin send to seller
        socket.on("send_message_admin_to_seller", (message) => {
                const seller = findSeller(message.receiverId);

                if (seller) {
                        io.to(seller.socketId).emit("received_admin_message", message);
                }
        });

        // seller to admin — dùng io.to(socketId) để admin luôn nhận được (socket.to từ socket seller không ổn định)
        socket.on("send_message_seller_to_admin", (message) => {
                if (admin?.socketId) {
                        io.to(admin.socketId).emit("received_seller_message", message);
                }
        });

        socket.on("disconnect", () => {
                console.log("❌ Client disconnected:", socket.id);
                if (admin?.socketId === socket.id) {
                        admin = {};
                }
                remove(socket.id);
                io.emit("activeSeller", allSeller);
                io.emit("activeCustomer", allCustomer);
        });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, process.env.API_BIND_HOST, () => {
        console.log(`🚀 Server is running on port ${PORT}`);
});
