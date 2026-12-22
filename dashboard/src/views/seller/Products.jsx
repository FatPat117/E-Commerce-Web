import React, { useEffect, useState } from "react";
import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
import { LuImageMinus } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { delete_product, get_products, messageClear } from "../../store/Reducers/productReducer";
import Search from "../components/Search";
import Pagination from "../Pagination";
const Products = () => {
        const dispatch = useDispatch();
        const { products, totalProduct, successMessage, errorMessage } = useSelector((state) => state.product);

        const [perPage, setPerPage] = useState(5);
        const [searchValue, setSearchValue] = useState("");
        const [currentPage, setCurrentPage] = useState(1);

        useEffect(() => {
                const obj = {
                        perPage: parseInt(perPage),
                        searchValue: searchValue,
                        page: parseInt(currentPage),
                };
                dispatch(get_products(obj));
        }, [dispatch, perPage, searchValue, currentPage]);

        useEffect(() => {
                if (successMessage) {
                        toast.success(successMessage);
                        dispatch(messageClear());
                }
                if (errorMessage) {
                        toast.error(errorMessage);
                        dispatch(messageClear());
                }
        }, [successMessage, errorMessage, dispatch]);

        const handleDelete = async (productId, name) => {
                if (!window.confirm(`Xóa sản phẩm "${name}"?`)) return;
                try {
                        await dispatch(delete_product(productId)).unwrap();
                        const query = {
                                perPage: parseInt(perPage, 10),
                                searchValue,
                                page: parseInt(currentPage, 10),
                        };
                        const res = await dispatch(get_products(query)).unwrap();
                        const rows = res?.data?.products ?? [];
                        if (rows.length === 0 && currentPage > 1) {
                                setCurrentPage((p) => Math.max(1, p - 1));
                        }
                } catch {
                        /* lỗi đã vào Redux + toast qua useEffect */
                }
        };
        return (
                <div className="px-2 lg:px-7 pt-5">
                        <h1 className="text-[#000000] text-xl font-bold">All Products</h1>
                        <div className="w-full p-4 bg-[#6a5fdf] rounded-md mt-2">
                                {/* Search and Select form */}
                                <Search
                                        setPerPage={setPerPage}
                                        perPage={perPage}
                                        setSearchValue={setSearchValue}
                                        searchValue={searchValue}
                                />

                                {/* Table */}
                                <div className="relative overflow-x-auto mt-5">
                                        <table className="seller-products w-full text-sm text-left text-[#d0d2d6]  ">
                                                <thead className="border-b border-slate-700 uppercase text-[#d0d2d6] ">
                                                        <tr>
                                                                <th scope="col" className="py-3 px-4">
                                                                        No.
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Image
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Name
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Category
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Brand
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Price
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Discount
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Stock
                                                                </th>
                                                                <th scope="col" className="py-3 px-4">
                                                                        Action
                                                                </th>
                                                        </tr>
                                                </thead>
                                                {/* <tbody className="text-center"> */}
                                                <tbody className="">
                                                        {products?.filter(Boolean).map((data, idx) => {
                                                                const thumb = data?.images?.[0];
                                                                return (
                                                                        <tr key={data._id || idx} className="border-b">
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        {idx + 1}
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        <img
                                                                                                src={
                                                                                                        thumb ||
                                                                                                        "/images/user.png"
                                                                                                }
                                                                                                alt=""
                                                                                                className="w-[45px] h-[45px] object-cover"
                                                                                        />
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        {data?.name}
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        {data.category}
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        {data.brand}
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        ${data.price}
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        {data.discount === 0 ? (
                                                                                                <span>—</span>
                                                                                        ) : (
                                                                                                <span>
                                                                                                        {data.discount}%
                                                                                                </span>
                                                                                        )}
                                                                                </td>
                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        {data.stock}
                                                                                </td>

                                                                                <td
                                                                                        scope="row"
                                                                                        className="py-2 px-4 font-medium whitespace-nowrap"
                                                                                >
                                                                                        <div className="flex items-center justify-start gap-4">
                                                                                                <Link
                                                                                                        to={`/seller/dashboard/edit-product/${data._id}`}
                                                                                                        className="p-[8px]  bg-yellow-500 rounded-md hover:shadow-lg hover:shadow-yellow-500/50"
                                                                                                >
                                                                                                        <FaEdit aria-label="Edit product" />
                                                                                                </Link>

                                                                                                <Link
                                                                                                        to={`/seller/dashboard/add-banner/${data._id}`}
                                                                                                        className="p-[8px]  bg-sky-500 rounded-md hover:shadow-lg hover:shadow-yellow-500/50"
                                                                                                >
                                                                                                        <LuImageMinus aria-label="Product banner" />
                                                                                                </Link>

                                                                                                <Link
                                                                                                        to={`/seller/dashboard/edit-product/${data._id}`}
                                                                                                        title="Xem / chỉnh sửa"
                                                                                                        className="p-[8px]  bg-green-500 rounded-md hover:shadow-lg hover:shadow-green-500/50"
                                                                                                >
                                                                                                        <FaEye aria-label="View details" />
                                                                                                </Link>
                                                                                                <button
                                                                                                        type="button"
                                                                                                        title="Xóa"
                                                                                                        onClick={() =>
                                                                                                                handleDelete(
                                                                                                                        data._id,
                                                                                                                        data?.name || ""
                                                                                                                )
                                                                                                        }
                                                                                                        className="p-[8px]  bg-red-500 rounded-md hover:shadow-lg hover:shadow-red-500/50"
                                                                                                >
                                                                                                        <FaTrash />
                                                                                                </button>
                                                                                        </div>
                                                                                </td>
                                                                        </tr>
                                                                );
                                                        })}
                                                </tbody>
                                        </table>
                                </div>

                                {/* Pagination */}
                                {totalProduct > perPage && (
                                        <div className="w-full flex justify-end items-center mt-4 bottom-4 right-4">
                                                <Pagination
                                                        pageNumber={currentPage}
                                                        setPageNumber={setCurrentPage}
                                                        totalItem={totalProduct}
                                                        perPage={perPage}
                                                        showPage={3}
                                                />
                                        </div>
                                )}
                        </div>
                </div>
        );
};

export default Products;
