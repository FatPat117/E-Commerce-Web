/** Giá sau giảm — cùng công thức với `Details.jsx` */
export function getFinalPrice(product) {
        const base = Number(product?.price) || 0;
        const d = Number(product?.discount) || 0;
        if (d > 0) {
                return base - Math.floor((base * d) / 100);
        }
        return base;
}

export function formatProductMoney(amount) {
        const n = Number(amount);
        if (!Number.isFinite(n)) {
                return "$0";
        }
        return `$${Math.round(n).toLocaleString("en-US")}`;
}
