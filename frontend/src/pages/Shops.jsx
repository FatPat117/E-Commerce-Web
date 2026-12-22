import React, { useEffect, useRef, useState } from "react";
import { AiFillStar } from "react-icons/ai";
import { BsFillGridFill } from "react-icons/bs";
import { CiStar } from "react-icons/ci";
import { FaThList } from "react-icons/fa";
import { IoIosArrowForward } from "react-icons/io";
import { Range } from "react-range";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import EmptyProductResults from "../components/EmptyProductResults";
import Pagination from "../components/Pagination";
import Products from "../components/products/Products";
import ShopProduct from "../components/products/ShopProduct";
import { get_category, get_products, price_range_product, query_products } from "../store/reducers/homeReducer";
const Shops = () => {
        const dispatch = useDispatch();
        const { categories, latestProduct, priceRange, totalProducts, perPage, products } = useSelector(
                (state) => state.home
        );
        useEffect(() => {
                dispatch(get_category());
                dispatch(get_products());
                dispatch(price_range_product());
        }, []);

        const [filter, setFilter] = useState(false);
        const [state, setState] = useState({
                values: [priceRange.low, priceRange.high],
        });
        const [rating, setRating] = useState("");
        const [category, setCategory] = useState("");
        const [sortBy, setSortBy] = useState("");
        const [style, setStyle] = useState("grid");
        const [currentPage, setCurrentPage] = useState(1);
        const [querySettled, setQuerySettled] = useState(false);
        const queryIgnoreRef = useRef(false);

        useEffect(() => {
                setState({
                        values: [priceRange.low, priceRange.high],
                });
        }, [priceRange.low, priceRange.high]);

        useEffect(() => {
                setCurrentPage(1);
        }, [category, rating, sortBy, state.values]);

        useEffect(() => {
                queryIgnoreRef.current = false;
                setQuerySettled(false);
                dispatch(
                        query_products({
                                category: category,
                                rating: rating,
                                sortBy: sortBy,
                                low: state.values[0],
                                high: state.values[1],
                                currentPage,
                        })
                ).finally(() => {
                        if (!queryIgnoreRef.current) {
                                setQuerySettled(true);
                        }
                });
                return () => {
                        queryIgnoreRef.current = true;
                };
        }, [category, rating, sortBy, state.values, currentPage, dispatch]);
        return (
                <div>
                        {/* Banner */}
                        <div className="shop-width catalog-title">
                                <Link to="/">Home</Link><IoIosArrowForward /><h1>Shop</h1>
                        </div>
                        <section className="catalog-page">
                                <div className="shop-width">
                                        {/* Filter Product Show in Mobile*/}
                                        <div className={`md:hidden block ${filter ? "mb-6" : "mb-0"}`}>
                                                <button
                                                        onClick={() => setFilter(!filter)}
                                                        aria-expanded={filter}
                                                        className="text-center w-full py-3 px-3 rounded-xl bg-[var(--leaf)] text-white font-semibold"
                                                >
                                                        Filter Product
                                                </button>
                                        </div>

                                        {/* Shop Page*/}
                                        <div className="w-full flex flex-wrap">
                                                {/* Category search */}
                                                <div
                                                        className={`w-full md:w-4/12 md-lg:w-3/12 md:pr-8 ${
                                                                filter
                                                                        ? " h-auto overflow-auto mb-0"
                                                                        : " h-0 overflow-hidden mb-6 md:h-auto md:overflow-auto md:mb-0"
                                                        }`}
                                                >
                                                        <h2 className="text-3xl font-bold mb-3 text-slate-600">
                                                                Category
                                                        </h2>

                                                        {/* Check box */}
                                                        <div className="py-2">
                                                                {categories.map((cate, idx) => {
                                                                        return (
                                                                                <div
                                                                                        key={idx}
                                                                                        className="flex justify-start items-center gap-2 py-1"
                                                                                >
                                                                                        <input
                                                                                                checked={
                                                                                                        category ==
                                                                                                        cate.name
                                                                                                }
                                                                                                type="checkbox"
                                                                                                onChange={(e) =>
                                                                                                        setCategory(
                                                                                                                e.target
                                                                                                                        .checked
                                                                                                                        ? cate.name
                                                                                                                        : ""
                                                                                                        )
                                                                                                }
                                                                                                name=""
                                                                                                id={cate?.name}
                                                                                        />
                                                                                        <label
                                                                                                htmlFor={cate?.name}
                                                                                                className="text-slate-600 block cursor-pointer"
                                                                                        >
                                                                                                {cate?.name}
                                                                                        </label>
                                                                                </div>
                                                                        );
                                                                })}
                                                        </div>

                                                        {/* Price */}
                                                        <div className="py-2 flex flex-col gap-5 px-2">
                                                                <h2 className="text-3xl font-bold mb-3 text-slate-600  ">
                                                                        Price
                                                                </h2>
                                                                <Range
                                                                        step={5}
                                                                        min={priceRange.low}
                                                                        max={priceRange.high}
                                                                        values={state.values}
                                                                        onChange={(values) => setState({ values })}
                                                                        renderTrack={({ props, children }) => (
                                                                                <div
                                                                                        {...props}
                                                                                        className="w-full h-[6px] bg-slate-200 rounded-full cursor-pointer "
                                                                                >
                                                                                        {children}
                                                                                </div>
                                                                        )}
                                                                        renderThumb={({ props }) => {
                                                                                const { key, ...rest } = props;
                                                                                return (
                                                                                        <div
                                                                                                key={key}
                                                                                                {...rest}
                                                                                                className="w-[15px] h-[15px] bg-[#059473] rounded-full"
                                                                                        />
                                                                                );
                                                                        }}
                                                                />
                                                        </div>
                                                        <span className="text-slate-800 font-bold text-lg">
                                                                ${Math.floor(state.values[0])} - $
                                                                {Math.floor(state.values[1])}
                                                        </span>

                                                        {/* Ratings */}
                                                        <div className="py-3 flex flex-col gap-4">
                                                                <h2 className="text-3xl font-bold mb-3 text-slate-600">
                                                                        Rating
                                                                </h2>
                                                                <div className="flex flex-col gap-3">
                                                                        {[5, 4, 3, 2, 1].map((star) => (
                                                                                <label
                                                                                        key={star}
                                                                                        htmlFor={`rating-${star}`}
                                                                                        className={`flex justify-start items-center gap-2 text-xl cursor-pointer ${
                                                                                                Number(rating) === star
                                                                                                        ? "text-orange-500"
                                                                                                        : "text-slate-400"
                                                                                        }`}
                                                                                >
                                                                                        <input
                                                                                                id={`rating-${star}`}
                                                                                                type="radio"
                                                                                                name="rating-filter"
                                                                                                className="cursor-pointer"
                                                                                                checked={Number(rating) === star}
                                                                                                onChange={() =>
                                                                                                        setRating(String(star))
                                                                                                }
                                                                                        />
                                                                                        <div className="flex justify-start items-center gap-1">
                                                                                                {[...Array(5)].map((_, index) =>
                                                                                                        index < star ? (
                                                                                                                <AiFillStar key={index} />
                                                                                                        ) : (
                                                                                                                <CiStar key={index} />
                                                                                                        )
                                                                                                )}
                                                                                        </div>
                                                                                </label>
                                                                        ))}

                                                                        <button
                                                                                onClick={() => {
                                                                                        setCategory("");
                                                                                        setRating("");
                                                                                        setSortBy("");
                                                                                        setState({
                                                                                                values: [
                                                                                                        priceRange.low,
                                                                                                        priceRange.high,
                                                                                                ],
                                                                                        });
                                                                                }}
                                                                                className="px-8 py-2 bg-[#059473] text-white text-md font-bold rounded-md hover:bg-[#059473]/80 transition-all duration-300 cursor-pointer"
                                                                        >
                                                                                Reset filter
                                                                        </button>
                                                                </div>
                                                        </div>

                                                        {/* Lated Products */}
                                                        <div className="py-5  flex-col gap-4 hidden md:flex">
                                                                <Products
                                                                        title={"Latest Product"}
                                                                        products={latestProduct}
                                                                />
                                                        </div>
                                                </div>

                                                {/* Product  */}
                                                <div className="w-full md:w-8/12 md-lg:w-9/12 ">
                                                        <div className="pl-0 md:pl-8 ">
                                                                {/* Top */}
                                                                <div className="catalog-toolbar">
                                                                        <h2 className="text-lg font-medium text-slate-600">
                                                                                {totalProducts} {totalProducts === 1 ? "product" : "products"}
                                                                        </h2>
                                                                        <div className="flex justify-center items-center gap-3">
                                                                                <select
                                                                                        className="p-1 border outline-none text-lg text-slate-600 font-semibold"
                                                                                        name=""
                                                                                        id=""
                                                                                        aria-label="Sort products" value={sortBy}
                                                                                        onChange={(e) =>
                                                                                                setSortBy(
                                                                                                        e.target.value
                                                                                                )
                                                                                        }
                                                                                >
                                                                                        <option value="">
                                                                                                Sort By
                                                                                        </option>
                                                                                        <option value="low-to-high">
                                                                                                Low to High Price
                                                                                        </option>
                                                                                        <option value="high-to-low">
                                                                                                High to Low Price
                                                                                        </option>
                                                                                </select>
                                                                                <div className="justify-center items-center hidden md-lg:flex gap-4">
                                                                                        <div
                                                                                                onClick={() =>
                                                                                                        setStyle("grid")
                                                                                                }
                                                                                                className={`p-2 ${
                                                                                                        style == "grid"
                                                                                                                ? "bg-slate-300"
                                                                                                                : ""
                                                                                                } text-slate-600 hover:bg-slate-300 transition-all duration-300 cursor-pointer rounded-sm`}
                                                                                        >
                                                                                                <BsFillGridFill />
                                                                                        </div>

                                                                                        <div
                                                                                                onClick={() =>
                                                                                                        setStyle("list")
                                                                                                }
                                                                                                className={`p-2 ${
                                                                                                        style == "list"
                                                                                                                ? "bg-slate-300"
                                                                                                                : ""
                                                                                                } text-slate-600 hover:bg-slate-300 transition-all duration-300 cursor-pointer rounded-sm`}
                                                                                        >
                                                                                                <FaThList />
                                                                                        </div>
                                                                                </div>
                                                                        </div>
                                                                </div>

                                                                {/* Product show  */}
                                                                <div className="pb-8">
                                                                        {!querySettled ? (
                                                                                <div className="py-16 text-center text-slate-500">
                                                                                        Loading products…
                                                                                </div>
                                                                        ) : totalProducts === 0 ? (
                                                                                <EmptyProductResults
                                                                                        category={category}
                                                                                />
                                                                        ) : (
                                                                                <ShopProduct
                                                                                        style={style}
                                                                                        products={products}
                                                                                />
                                                                        )}
                                                                </div>

                                                                {/* Pagination */}
                                                                <div>
                                                                        {querySettled &&
                                                                                totalProducts > perPage && (
                                                                                        <Pagination
                                                                                                pageNumber={currentPage}
                                                                                                setPageNumber={
                                                                                                        setCurrentPage
                                                                                                }
                                                                                                totalItem={totalProducts}
                                                                                                perPage={perPage}
                                                                                                showPage={Math.ceil(
                                                                                                        totalProducts /
                                                                                                                perPage
                                                                                                )}
                                                                                        />
                                                                                )}
                                                                </div>
                                                        </div>
                                                </div>
                                        </div>
                                </div>
                        </section>
                </div>
        );
};

export default Shops;
