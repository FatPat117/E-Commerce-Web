import React, { useEffect, useState } from "react";
import { BsArrowDownSquare } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { get_admin_orders } from "../../store/Reducers/orderReducer";
import Pagination from "../Pagination";
const Orders = () => {
        const dispatch = useDispatch();
        const { myOrders, totalOrder } = useSelector((state) => state.order);
        const [currentPage, setCurrentPage] = useState(1);
        const [searchValue, setSearchValue] = useState("");
        const [perPage, setPerPage] = useState(5);
        const [showOrders, setShowOrders] = useState(false);

        useEffect(() => {
                dispatch(get_admin_orders({ perPage: parseInt(perPage), page: parseInt(currentPage), searchValue }));
        }, [perPage, currentPage, searchValue, dispatch]);

        return (
                <div className="px-2 lg:px-7 pt-5">
                        <h1 className="mb-4">Orders</h1>
                        <div className="panel">
                                {/* Select and Search field */}
                                <div className="flex justify-between items-center">
                                        <select
                                                onChange={(e) => setPerPage(parseInt(e.target.value))}
                                                aria-label="Orders per page"
                                                id=""
                                                value={perPage}
                                                className="px-4 py-2 focus:border-indigo-500 hover:border-indigo-500 outline-none bg-[#6a5fdf] border-2 border-slate-700 rounded-lg text-[#d0d2d6] overflow-hidden cursor-pointer"
                                        >
                                                <option value="5">5</option>
                                                <option value="10">10</option>
                                                <option value="15">15</option>
                                                <option value="20">20</option>
                                        </select>
                                        <input
                                                value={searchValue}
                                                onChange={(e) => setSearchValue(e.target.value)}
                                                type="text"
                                                aria-label="Search orders" placeholder="Search orders…"
                                                className="px-4 py-2 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/50 border-slate-900 border-2 rounded-md text-[#d0d2d6] overflow-hidden cursor-pointer outline-none"
                                        />
                                </div>

                                <div className="order-records mt-5">
                                        <div className="record-labels">
                                                <span>Order ID</span><span>Amount</span><span>Payment</span>
                                                <span>Delivery</span><span>Details</span><span>Sellers</span>
                                        </div>
                                        {myOrders?.map(order => (
                                                <div key={order._id}>
                                                        <div className="order-record">
                                                                <strong>#{order._id}</strong>
                                                                <span>${order.price}</span>
                                                                <span className="payment-pill">{order.paymentStatus}</span>
                                                                <span className="delivery-pill">{order.deliveryStatus}</span>
                                                                <Link to={`/admin/dashboard/order/details/${order._id}`}>View</Link>
                                                                <button aria-expanded={showOrders === order._id}
                                                                        onClick={() => setShowOrders(showOrders === order._id ? false : order._id)}>
                                                                        <BsArrowDownSquare /> Sellers
                                                                </button>
                                                        </div>
                                                        {showOrders === order._id && order.order?.map(part => (
                                                                <div key={part._id} className="order-record suborder">
                                                                        <strong>#{part._id}</strong>
                                                                        <span>${part.price}</span>
                                                                        <span className="payment-pill">{part.paymentStatus}</span>
                                                                        <span className="delivery-pill">{part.deliveryStatus}</span>
                                                                </div>
                                                        ))}
                                                </div>
                                        ))}
                                        {!myOrders?.length && <p className="py-8 text-center">No orders found</p>}
                                </div>

                                {/* Pagination */}
                                {totalOrder <= perPage ? null : (
                                        <div className="w-full flex justify-end items-center mt-4 bottom-4 right-4">
                                                <Pagination
                                                        pageNumber={currentPage}
                                                        setPageNumber={setCurrentPage}
                                                        totalItem={totalOrder}
                                                        perPage={perPage}
                                                        showPage={3}
                                                />
                                        </div>
                                )}
                        </div>
                </div>
        );
};

export default Orders;
