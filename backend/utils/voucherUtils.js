export function computeDiscountAmount(voucher, subtotal) {
        if (!voucher || subtotal <= 0) return 0;
        const sub = Math.floor(Number(subtotal));
        if (voucher.discountType === "percent") {
                const pct = Math.min(100, Math.max(0, Number(voucher.value)));
                return Math.min(sub, Math.floor((sub * pct) / 100));
        }
        const fixed = Math.max(0, Math.floor(Number(voucher.value)));
        return Math.min(sub, fixed);
}

export function evaluateVoucher(voucher, subtotal) {
        const sub = Math.max(0, Math.floor(Number(subtotal) || 0));

        if (!voucher || !voucher.active) {
                return { ok: false, message: "Mã giảm giá không hợp lệ" };
        }
        if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) {
                return { ok: false, message: "Mã giảm giá đã hết hạn" };
        }
        const minSub = Math.max(0, Number(voucher.minSubtotal) || 0);
        if (sub < minSub) {
                return { ok: false, message: `Đơn tối thiểu $${minSub} để dùng mã này` };
        }
        if (
                voucher.maxRedemptions != null &&
                Number(voucher.redemptionCount) >= Number(voucher.maxRedemptions)
        ) {
                return { ok: false, message: "Mã giảm giá đã hết lượt" };
        }

        const discountAmount = computeDiscountAmount(voucher, sub);
        if (discountAmount <= 0) {
                return { ok: false, message: "Không thể áp dụng mã cho đơn này" };
        }

        return {
                ok: true,
                message: "Áp dụng thành công",
                discountAmount,
                code: voucher.code,
                discountType: voucher.discountType,
                value: voucher.value,
        };
}
