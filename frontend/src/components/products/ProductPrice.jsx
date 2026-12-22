import { formatProductMoney, getFinalPrice } from "../../utils/productPrice";

const sizeClasses = {
        sm: { current: "text-base", old: "text-sm", gap: "gap-1.5" },
        md: { current: "text-lg", old: "text-sm", gap: "gap-2" },
        lg: { current: "text-xl md:text-2xl", old: "text-sm md:text-base", gap: "gap-2" },
};

/**
 * Hiển thị giá thống nhất: ký hiệu $, có gạch ngang giá gốc khi có discount.
 */
export default function ProductPrice({ product, size = "md", className = "" }) {
        const base = Number(product?.price) || 0;
        const d = Number(product?.discount) || 0;
        const final = getFinalPrice(product);
        const s = sizeClasses[size] || sizeClasses.md;

        if (d > 0) {
                return (
                        <div className={`flex flex-wrap items-baseline ${s.gap} ${className}`}>
                                <span
                                        className={`${s.old} text-slate-400 line-through font-medium tabular-nums`}
                                        aria-hidden
                                >
                                        {formatProductMoney(base)}
                                </span>
                                <span className={`${s.current} text-[#059473] font-bold tabular-nums tracking-tight`}>
                                        {formatProductMoney(final)}
                                </span>
                        </div>
                );
        }

        return (
                <span
                        className={`${s.current} text-[#059473] font-bold tabular-nums tracking-tight ${className}`}
                >
                        {formatProductMoney(final)}
                </span>
        );
}
