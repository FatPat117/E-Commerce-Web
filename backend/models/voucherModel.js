import mongoose from "mongoose";

const voucherSchema = new mongoose.Schema(
        {
                code: {
                        type: String,
                        required: true,
                        unique: true,
                        uppercase: true,
                        trim: true,
                },
                discountType: {
                        type: String,
                        enum: ["percent", "fixed"],
                        required: true,
                },
                value: {
                        type: Number,
                        required: true,
                },
                active: {
                        type: Boolean,
                        default: true,
                },
                expiresAt: {
                        type: Date,
                        default: null,
                },
                minSubtotal: {
                        type: Number,
                        default: 0,
                },
                maxRedemptions: {
                        type: Number,
                        default: null,
                },
                redemptionCount: {
                        type: Number,
                        default: 0,
                },
        },
        { timestamps: true }
);

const Voucher = mongoose.model("Voucher", voucherSchema);

export default Voucher;
