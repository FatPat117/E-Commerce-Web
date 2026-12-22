export function computeLineUnitPrice(productInfo) {
        if (!productInfo) return 0;
        const { price, discount } = productInfo;
        const p = Number(price) || 0;
        const d = Number(discount) || 0;
        if (d > 0) {
                return p - Math.floor((p * d) / 100);
        }
        return p;
}

export function computeSellerGroupSubtotal(group) {
        let s = 0;
        for (const line of group?.products || []) {
                const p = line?.productInfo;
                if (!p) continue;
                const qty = Math.max(1, Number(line.quantity) || 1);
                s += computeLineUnitPrice(p) * qty;
        }
        return s;
}

export function computeSubtotalFromProducts(products) {
        let total = 0;
        for (const group of products || []) {
                total += computeSellerGroupSubtotal(group);
        }
        return total;
}

/** Chia discount theo tỷ lệ subtotal từng seller; phần lẻ gán group cuối. */
export function splitDiscountAcrossSellerGroups(products, totalDiscount, overallSubtotal) {
        const groups = products || [];
        if (!groups.length || totalDiscount <= 0 || overallSubtotal <= 0) {
                return groups.map(() => 0);
        }
        const subs = groups.map((g) => computeSellerGroupSubtotal(g));
        let allocated = 0;
        const td = Math.floor(totalDiscount);
        return subs.map((st, i) => {
                if (i === subs.length - 1) {
                        return td - allocated;
                }
                const share = Math.floor((td * st) / overallSubtotal);
                allocated += share;
                return share;
        });
}
