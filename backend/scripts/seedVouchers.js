/**
 * Tạo mã thử nghiệm: WELCOME10 (giảm 10%), SAVE15 (giảm $15).
 * Chạy: node scripts/seedVouchers.js
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import Voucher from "../models/voucherModel.js";

dotenv.config();

async function connectDB() {
        const url = process.env.MODE === "pro" ? process.env.DB_PRO_URL : process.env.DB_LOCAL_URL;
        if (!url) {
                throw new Error("Thiếu DB_LOCAL_URL hoặc DB_PRO_URL trong .env");
        }
        await mongoose.connect(url);
        console.log("Đã kết nối MongoDB.");
}

async function main() {
        await connectDB();

        await Voucher.findOneAndUpdate(
                { code: "WELCOME10" },
                {
                        $set: {
                                discountType: "percent",
                                value: 10,
                                active: true,
                                minSubtotal: 0,
                                maxRedemptions: null,
                                expiresAt: null,
                        },
                },
                { upsert: true }
        );

        await Voucher.findOneAndUpdate(
                { code: "SAVE15" },
                {
                        $set: {
                                discountType: "fixed",
                                value: 15,
                                active: true,
                                minSubtotal: 50,
                                maxRedemptions: null,
                                expiresAt: null,
                        },
                },
                { upsert: true }
        );

        console.log("Đã seed voucher: WELCOME10 (10%), SAVE15 ($15, đơn tối thiểu $50).");
        await mongoose.disconnect();
}

main().catch((e) => {
        console.error(e);
        process.exit(1);
});
