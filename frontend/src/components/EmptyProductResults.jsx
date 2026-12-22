import { Link } from "react-router-dom";
import { IoSearchOutline } from "react-icons/io5";

/**
 * Hiển thị khi danh sách sản phẩm (tìm kiếm / lọc) trả về 0 kết quả.
 */
export default function EmptyProductResults({ searchValue, category }) {
        const q = searchValue != null ? String(searchValue).trim() : "";
        const c = category != null ? String(category).trim() : "";
        const hasSearch = q.length > 0;
        const hasCategory = c.length > 0 && c !== "All Category";

        return (
                <div
                        role="status"
                        aria-live="polite"
                        className="flex min-h-[280px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/90 px-6 py-14 text-center"
                >
                        <IoSearchOutline className="mb-4 text-6xl text-slate-300" aria-hidden />
                        <h3 className="text-xl font-semibold text-slate-800">No products found</h3>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                                {hasSearch ? (
                                        <>
                                                No products match &quot;{q}&quot;. Try other keywords or relax your filters
                                                (price, rating).
                                        </>
                                ) : hasCategory ? (
                                        <>
                                                No products in &quot;{c}&quot; with the current filters. Adjust the price
                                                range or rating, or choose another category.
                                        </>
                                ) : (
                                        <>
                                                No products match your filters. Try resetting filters or browse the shop
                                                for more items.
                                        </>
                                )}
                        </p>
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                                <Link
                                        to="/"
                                        className="rounded-md bg-[#059473] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#059473]/90"
                                >
                                        Back to home
                                </Link>
                                <Link
                                        to="/shops"
                                        className="text-sm font-semibold text-[#059473] underline-offset-2 hover:underline"
                                >
                                        Browse all products
                                </Link>
                        </div>
                </div>
        );
}
