import Voucher from "../../models/voucherModel.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { evaluateVoucher } from "../../utils/voucherUtils.js";

const validate_voucher = asyncHandler(async (req, res) => {
        const { code, subtotal } = req.body;
        const sub = Math.max(0, parseInt(subtotal, 10) || 0);
        const normalized = String(code || "")
                .trim()
                .toUpperCase();
        const voucher = normalized ? await Voucher.findOne({ code: normalized }) : null;
        const result = evaluateVoucher(voucher, sub);
        res.status(200).json(new ApiResponse(200, result.message || "", result));
});

export default { validate_voucher };
