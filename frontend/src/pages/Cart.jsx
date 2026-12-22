import CheckoutSteps from "../components/CheckoutSteps";
import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api.js";
import {
        delete_cart_product,
        get_cart_products,
        messageClear,
        quantity_decrement,
        quantity_increment,
} from "../store/reducers/cartReducer.js";
import { translateApiMessage } from "../utils/translateApiMessage.js";

const Cart = () => {
        const dispatch = useDispatch();
        const { t } = useTranslation();
        const { userInfo } = useSelector((state) => state.auth);
        const { cartProducts, outOfStockProducts, price, shippingFee, buyProductItem, successMessage, errorMessage } =
                useSelector((state) => state.cart);
        const navigate = useNavigate();
        const [voucherInput, setVoucherInput] = useState("");
        const [appliedVoucher, setAppliedVoucher] = useState(null);
        const [voucherBusy, setVoucherBusy] = useState(false);

        const itemsSubtotal = price;
        const voucherDiscount = appliedVoucher?.discount || 0;
        const afterDiscount = Math.max(0, itemsSubtotal - voucherDiscount);
        const orderGrandTotal = afterDiscount + shippingFee;

        useEffect(() => {
                setAppliedVoucher(null);
                setVoucherInput("");
        }, [price, buyProductItem]);

        useEffect(() => {
                if (userInfo?.id) {
                        dispatch(get_cart_products(userInfo.id));
                } else {
                        navigate("/login");
                }
        }, [dispatch, userInfo?.id, navigate]);

        const handleDeleteCartProduct = (cartId) => {
                dispatch(delete_cart_product(cartId));
        };

        const incrementCartProduct = (cartId, quantity, poolStock) => {
                const temp = quantity + 1;
                const maxInCart = quantity + poolStock;

                if (temp <= maxInCart) {
                        dispatch(quantity_increment({ cartId, quantity: temp }));
                } else {
                        toast.error(t("cart.stockLimit", { stock: maxInCart }));
                }
        };

        const decrementCartProduct = (cartId, quantity) => {
                const temp = quantity - 1;

                if (temp >= 1) {
                        dispatch(quantity_decrement({ cartId, quantity: temp }));
                } else if (temp == 0) {
                        dispatch(delete_cart_product(cartId));
                }
        };

        useEffect(() => {
                const ok = translateApiMessage(successMessage, t);
                if (ok) {
                        toast.success(ok, { id: "cart-page-success-toast" });
                        dispatch(messageClear());
                        if (userInfo?.id) {
                                dispatch(get_cart_products(userInfo.id));
                        }
                }
                const err = translateApiMessage(errorMessage, t);
                if (err) {
                        toast.error(err, { id: "cart-page-error-toast" });
                        dispatch(messageClear());
                }
        }, [successMessage, errorMessage, dispatch, userInfo?.id, t]);

        const applyVoucher = async () => {
                const code = voucherInput.trim();
                if (!code) {
                        toast.error("Enter a voucher code");
                        return;
                }
                setVoucherBusy(true);
                try {
                        const response = await api.post("/cart/validate-voucher", {
                                code,
                                subtotal: itemsSubtotal,
                        });
                        const r = response.data?.data;
                        if (!r?.ok) {
                                toast.error(r?.message || "Invalid voucher");
                                return;
                        }
                        setAppliedVoucher({ code: r.code, discount: r.discountAmount });
                        toast.success(r.message || "Voucher applied");
                } catch (err) {
                        toast.error(err.response?.data?.message || "Could not validate voucher");
                } finally {
                        setVoucherBusy(false);
                }
        };

        return (
                <div>
                        {/* Banner */}
                        <section className="checkout-page bg-[#eeeeee]">
                                <CheckoutSteps current={0} />
                                <div className="shop-width pb-12">
                                        {cartProducts.length > 0 || outOfStockProducts.length > 0 ? (
                                                <div className="flex flex-wrap">
                                                        {/* Left Order info */}
                                                        <div className="md-lg:w-[67%] w-full mx">
                                                                <div className="pr-0 md-lg:pr-3">
                                                                        <div className="flex flex-col gap-3 gap-y-5">
                                                                                {/* Stock product */}
                                                                                <div className="bg-white p-4">
                                                                                        <h2 className="text-lg text-slate-800 font-semibold">
                                                                                                Shopping cart ({buyProductItem})
                                                                                        </h2>
                                                                                </div>

                                                                                {/* Cart info */}
                                                                                {cartProducts.map((product, idx) => {
                                                                                        return (
                                                                                                <div
                                                                                                        key={
                                                                                                                product?.sellerId ??
                                                                                                                idx
                                                                                                        }
                                                                                                        className="flex bg-white p-4 flex-col gap-2 gap-y-7"
                                                                                                >
                                                                                                        {/* Shop Name */}
                                                                                                        <div className="flex justify-start items-center">
                                                                                                                <h2 className="text-lg text-slate-600 font-bold">
                                                                                                                        {
                                                                                                                                product?.shopName
                                                                                                                        }
                                                                                                                </h2>
                                                                                                        </div>

                                                                                                        {/* Product info */}
                                                                                                        {product?.products?.map(
                                                                                                                (
                                                                                                                        data,
                                                                                                                        idx
                                                                                                                ) => {
                                                                                                                        return (
                                                                                                                                // Cart details
                                                                                                                                <div
                                                                                                                                        className="w-full flex flex-wrap border-b border-slate-200 pb-3"
                                                                                                                                        key={
                                                                                                                                                idx
                                                                                                                                        }
                                                                                                                                >
                                                                                                                                        {/* Image and name */}
                                                                                                                                        <div className="flex w-full gap-2 sm:w-7/12">
                                                                                                                                                <div className="flex gap-2 items-center justify-start">
                                                                                                                                                        <img
                                                                                                                                                                className="w-[80px] h-[80px] object-contain"
                                                                                                                                                                src={
                                                                                                                                                                        data
                                                                                                                                                                                ?.productInfo
                                                                                                                                                                                ?.images[0]
                                                                                                                                                                }
                                                                                                                                                                alt=""
                                                                                                                                                        />
                                                                                                                                                        <div className="pl-3 text-slate-600">
                                                                                                                                                                <h2 className="text-xl font-semibold">
                                                                                                                                                                        {
                                                                                                                                                                                data
                                                                                                                                                                                        ?.productInfo
                                                                                                                                                                                        ?.name
                                                                                                                                                                        }
                                                                                                                                                                </h2>
                                                                                                                                                                <span>
                                                                                                                                                                        Brand:{" "}
                                                                                                                                                                        {
                                                                                                                                                                                data
                                                                                                                                                                                        ?.productInfo
                                                                                                                                                                                        ?.brand
                                                                                                                                                                        }
                                                                                                                                                                </span>
                                                                                                                                                        </div>
                                                                                                                                                </div>
                                                                                                                                        </div>
                                                                                                                                        {/* Price */}
                                                                                                                                        <div className="flex justify-between w-full sm:w-5/12 mt-3 sm:mt-0">
                                                                                                                                                <div className="pl-0 sm:pl-4">
                                                                                                                                                        {data
                                                                                                                                                                ?.productInfo
                                                                                                                                                                ?.discount >
                                                                                                                                                        0 ? (
                                                                                                                                                                <>
                                                                                                                                                                        <h2 className="text-lg text-orange-500">
                                                                                                                                                                                $
                                                                                                                                                                                {data
                                                                                                                                                                                        ?.productInfo
                                                                                                                                                                                        ?.price -
                                                                                                                                                                                        Math.floor(
                                                                                                                                                                                                (data
                                                                                                                                                                                                        ?.productInfo
                                                                                                                                                                                                        ?.price *
                                                                                                                                                                                                        data
                                                                                                                                                                                                                ?.productInfo
                                                                                                                                                                                                                ?.discount) /
                                                                                                                                                                                                        100
                                                                                                                                                                                        )}
                                                                                                                                                                        </h2>
                                                                                                                                                                        <p className="line-through">
                                                                                                                                                                                $
                                                                                                                                                                                {
                                                                                                                                                                                        data
                                                                                                                                                                                                ?.productInfo
                                                                                                                                                                                                ?.price
                                                                                                                                                                                }
                                                                                                                                                                        </p>
                                                                                                                                                                </>
                                                                                                                                                        ) : (
                                                                                                                                                                <>
                                                                                                                                                                        <h2 className="text-lg text-orange-500">
                                                                                                                                                                                $
                                                                                                                                                                                {
                                                                                                                                                                                        data
                                                                                                                                                                                                ?.productInfo
                                                                                                                                                                                                ?.price
                                                                                                                                                                                }
                                                                                                                                                                        </h2>
                                                                                                                                                                </>
                                                                                                                                                        )}

                                                                                                                                                        <p className="text-green-500 text-sm font-bold">
                                                                                                                                                                -
                                                                                                                                                                {
                                                                                                                                                                        data
                                                                                                                                                                                ?.productInfo
                                                                                                                                                                                ?.discount
                                                                                                                                                                }

                                                                                                                                                                %
                                                                                                                                                        </p>
                                                                                                                                                </div>
                                                                                                                                                <div className="flex gap-2 flex-col">
                                                                                                                                                        <div className="flex bg-slate-200 h-[30px] justify-center items-center text-xl">
                                                                                                                                                                <div
                                                                                                                                                                        onClick={() =>
                                                                                                                                                                                decrementCartProduct(
                                                                                                                                                                                        data._id,
                                                                                                                                                                                        data.quantity
                                                                                                                                                                                )
                                                                                                                                                                        }
                                                                                                                                                                        className="px-3 cursor-pointer"
                                                                                                                                                                >
                                                                                                                                                                        -
                                                                                                                                                                </div>
                                                                                                                                                                <div className="px-3 ">
                                                                                                                                                                        {
                                                                                                                                                                                data?.quantity
                                                                                                                                                                        }
                                                                                                                                                                </div>
                                                                                                                                                                <div
                                                                                                                                                                        onClick={() => {
                                                                                                                                                                                incrementCartProduct(
                                                                                                                                                                                        data._id,
                                                                                                                                                                                        data.quantity,
                                                                                                                                                                                        data
                                                                                                                                                                                                .productInfo
                                                                                                                                                                                                .stock
                                                                                                                                                                                );
                                                                                                                                                                        }}
                                                                                                                                                                        className="px-3 cursor-pointer"
                                                                                                                                                                >
                                                                                                                                                                        +
                                                                                                                                                                </div>
                                                                                                                                                        </div>

                                                                                                                                                        <button
                                                                                                                                                                onClick={() =>
                                                                                                                                                                        handleDeleteCartProduct(
                                                                                                                                                                                data._id
                                                                                                                                                                        )
                                                                                                                                                                }
                                                                                                                                                                className="px-5 py-[3px] bg-red-500 rounded-sm text-white cursor-pointer hover:bg-red-600"
                                                                                                                                                        >
                                                                                                                                                                Delete
                                                                                                                                                        </button>
                                                                                                                                                </div>
                                                                                                                                        </div>
                                                                                                                                </div>
                                                                                                                        );
                                                                                                                }
                                                                                                        )}
                                                                                                </div>
                                                                                        );
                                                                                })}

                                                                                {/* Out of stocks */}
                                                                                {outOfStockProducts.length > 0 && (
                                                                                        <div className="flex flex-col gap-3">
                                                                                                <div className="bg-white p-4">
                                                                                                        <h2 className="text-lg text-red-500 font-semibold">
                                                                                                                Out of
                                                                                                                Stock:{" "}
                                                                                                                {
                                                                                                                        outOfStockProducts.length
                                                                                                                }
                                                                                                        </h2>
                                                                                                </div>

                                                                                                <div className="bg-white p-4 flex flex-col gap-5 ">
                                                                                                        {outOfStockProducts?.map(
                                                                                                                (
                                                                                                                        data,
                                                                                                                        idx
                                                                                                                ) => {
                                                                                                                        return (
                                                                                                                                // Cart details
                                                                                                                                <div
                                                                                                                                        className="w-full flex flex-wrap"
                                                                                                                                        key={
                                                                                                                                                idx
                                                                                                                                        }
                                                                                                                                >
                                                                                                                                        {/* Image and name */}
                                                                                                                                        <div className="flex w-full gap-2 sm:w-7/12">
                                                                                                                                                <div className="flex gap-2 items-center justify-start">
                                                                                                                                                        <img
                                                                                                                                                                className="w-[80px] h-[80px] object-contain"
                                                                                                                                                                src={
                                                                                                                                                                        data
                                                                                                                                                                                ?.products[0]
                                                                                                                                                                                ?.images[0]
                                                                                                                                                                }
                                                                                                                                                                alt=""
                                                                                                                                                        />
                                                                                                                                                        <div className="pl-3 text-slate-600">
                                                                                                                                                                <h2 className="text-xl font-semibold">
                                                                                                                                                                        {
                                                                                                                                                                                data
                                                                                                                                                                                        ?.products[0]
                                                                                                                                                                                        ?.name
                                                                                                                                                                        }
                                                                                                                                                                </h2>
                                                                                                                                                                <span>
                                                                                                                                                                        Brand:{" "}
                                                                                                                                                                        {
                                                                                                                                                                                data
                                                                                                                                                                                        ?.products[0]
                                                                                                                                                                                        ?.brand
                                                                                                                                                                        }
                                                                                                                                                                </span>
                                                                                                                                                        </div>
                                                                                                                                                </div>
                                                                                                                                        </div>
                                                                                                                                        {/* Price */}
                                                                                                                                        <div className="flex justify-between w-full sm:w-5/12 mt-3 sm:mt-0">
                                                                                                                                                <div className="pl-0 sm:pl-4">
                                                                                                                                                        {data
                                                                                                                                                                ?.products[0]
                                                                                                                                                                ?.discount >
                                                                                                                                                        0 ? (
                                                                                                                                                                <>
                                                                                                                                                                        <h2 className="text-lg text-orange-500">
                                                                                                                                                                                $
                                                                                                                                                                                {data
                                                                                                                                                                                        ?.products[0]
                                                                                                                                                                                        ?.price -
                                                                                                                                                                                        Math.floor(
                                                                                                                                                                                                (data
                                                                                                                                                                                                        ?.products[0]
                                                                                                                                                                                                        ?.price *
                                                                                                                                                                                                        data
                                                                                                                                                                                                                ?.products[0]
                                                                                                                                                                                                                ?.discount) /
                                                                                                                                                                                                        100
                                                                                                                                                                                        )}

                                                                                                                                                                                $
                                                                                                                                                                        </h2>
                                                                                                                                                                        <p className="line-through">
                                                                                                                                                                                $
                                                                                                                                                                                {
                                                                                                                                                                                        data
                                                                                                                                                                                                ?.products[0]
                                                                                                                                                                                                ?.price
                                                                                                                                                                                }
                                                                                                                                                                        </p>
                                                                                                                                                                </>
                                                                                                                                                        ) : (
                                                                                                                                                                <>
                                                                                                                                                                        <h2 className="text-lg text-orange-500">
                                                                                                                                                                                {
                                                                                                                                                                                        data
                                                                                                                                                                                                ?.products[0]
                                                                                                                                                                                                ?.price
                                                                                                                                                                                }
                                                                                                                                                                        </h2>
                                                                                                                                                                </>
                                                                                                                                                        )}

                                                                                                                                                        <p className="text-green-500 text-sm font-bold">
                                                                                                                                                                -
                                                                                                                                                                {
                                                                                                                                                                        data
                                                                                                                                                                                ?.products[0]
                                                                                                                                                                                ?.discount
                                                                                                                                                                }

                                                                                                                                                                %
                                                                                                                                                        </p>
                                                                                                                                                </div>
                                                                                                                                                <div className="flex gap-2 flex-col">
                                                                                                                                                        <div className="flex bg-slate-200 h-[30px] justify-center items-center text-xl">
                                                                                                                                                                <div
                                                                                                                                                                        onClick={() =>
                                                                                                                                                                                decrementCartProduct(
                                                                                                                                                                                        data._id,
                                                                                                                                                                                        data.quantity
                                                                                                                                                                                )
                                                                                                                                                                        }
                                                                                                                                                                        className="px-3 cursor-pointer"
                                                                                                                                                                >
                                                                                                                                                                        -
                                                                                                                                                                </div>
                                                                                                                                                                <div className="px-3 ">
                                                                                                                                                                        {
                                                                                                                                                                                data?.quantity
                                                                                                                                                                        }
                                                                                                                                                                </div>
                                                                                                                                                                <div>
                                                                                                                                                                        +
                                                                                                                                                                </div>
                                                                                                                                                        </div>

                                                                                                                                                        <button
                                                                                                                                                                onClick={() =>
                                                                                                                                                                        handleDeleteCartProduct(
                                                                                                                                                                                data._id
                                                                                                                                                                        )
                                                                                                                                                                }
                                                                                                                                                                className="px-5 py-[3px] bg-red-500 rounded-sm text-white cursor-pointer"
                                                                                                                                                        >
                                                                                                                                                                Delete
                                                                                                                                                        </button>
                                                                                                                                                </div>
                                                                                                                                        </div>
                                                                                                                                </div>
                                                                                                                        );
                                                                                                                }
                                                                                                        )}
                                                                                                </div>
                                                                                        </div>
                                                                                )}
                                                                        </div>
                                                                </div>
                                                        </div>

                                                        {/* Right Order Summary */}
                                                        <div className="w-full md-lg:w-[33%] mt-5 md-lg:mt-0">
                                                                <div className="pl-0 md-lg:pl-3 pt-5 md-lg:pt-0">
                                                                        {cartProducts.length > 0 && (
                                                                                <div className="bg-white p-3 text-slate-600 flex flex-col gap-3">
                                                                                        <h2 className="text-xl font-bold">
                                                                                                Order Summary
                                                                                        </h2>
                                                                                        {/* Items */}
                                                                                        <div className="flex justify-between items-center">
                                                                                                <span className="font-semibold">
                                                                                                        {buyProductItem} {buyProductItem === 1 ? "item" : "items"}
                                                                                                </span>
                                                                                                <span className="">
                                                                                                        ${price}
                                                                                                </span>
                                                                                        </div>

                                                                                        {/* Shopping Fee */}
                                                                                        <div className="flex justify-between items-center">
                                                                                                <span className="font-semibold">
                                                                                                        Shipping Fee:
                                                                                                </span>
                                                                                                <span>
                                                                                                        ${shippingFee}
                                                                                                </span>
                                                                                        </div>

                                                                                        {/* Voucher Coupon */}
                                                                                        <div className="flex flex-col gap-2">
                                                                                                <div className="flex gap-2">
                                                                                                        <input
                                                                                                                type="text"
                                                                                                                value={
                                                                                                                        voucherInput
                                                                                                                }
                                                                                                                onChange={(
                                                                                                                        e
                                                                                                                ) =>
                                                                                                                        setVoucherInput(
                                                                                                                                e
                                                                                                                                        .target
                                                                                                                                        .value
                                                                                                                        )
                                                                                                                }
                                                                                                                placeholder="Voucher code (try WELCOME10)"
                                                                                                                className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-green-500 rounded-sm"
                                                                                                                disabled={
                                                                                                                        voucherBusy
                                                                                                                }
                                                                                                        />
                                                                                                        <button
                                                                                                                type="button"
                                                                                                                onClick={
                                                                                                                        applyVoucher
                                                                                                                }
                                                                                                                disabled={
                                                                                                                        voucherBusy
                                                                                                                }
                                                                                                                className="px-5 py-[1px] bg-[#059473] text-white rounded-sm uppercase text-md font-bold disabled:opacity-60"
                                                                                                        >
                                                                                                                Apply
                                                                                                        </button>
                                                                                                </div>
                                                                                                {appliedVoucher && (
                                                                                                        <div className="flex justify-between items-center text-sm text-green-700">
                                                                                                                <span>
                                                                                                                        {
                                                                                                                                appliedVoucher.code
                                                                                                                        }
                                                                                                                </span>
                                                                                                                <span>
                                                                                                                        -$
                                                                                                                        {
                                                                                                                                appliedVoucher.discount
                                                                                                                        }
                                                                                                                </span>
                                                                                                                <button
                                                                                                                        type="button"
                                                                                                                        className="text-slate-500 underline"
                                                                                                                        onClick={() => {
                                                                                                                                setAppliedVoucher(
                                                                                                                                        null
                                                                                                                                );
                                                                                                                                setVoucherInput(
                                                                                                                                        ""
                                                                                                                                );
                                                                                                                        }}
                                                                                                                >
                                                                                                                        Remove
                                                                                                                </button>
                                                                                                        </div>
                                                                                                )}
                                                                                        </div>

                                                                                        {/* Total */}
                                                                                        <div className="flex justify-between items-center mt-4">
                                                                                                <span className="font-semibold text-xl">
                                                                                                        Total:
                                                                                                </span>
                                                                                                <span className="font-bold text-xl text-[#059473]">
                                                                                                        {" "}
                                                                                                        $
                                                                                                        {orderGrandTotal}
                                                                                                </span>
                                                                                        </div>

                                                                                        <button
                                                                                                onClick={() =>
                                                                                                        navigate(
                                                                                                                "/shipping",
                                                                                                                {
                                                                                                                        state: {
                                                                                                                                products: cartProducts,
                                                                                                                                price: price,
                                                                                                                                shippingFee:
                                                                                                                                        shippingFee,
                                                                                                                                items: buyProductItem,
                                                                                                                                voucherCode:
                                                                                                                                        appliedVoucher?.code ||
                                                                                                                                        "",
                                                                                                                                voucherDiscount:
                                                                                                                                        voucherDiscount,
                                                                                                                        },
                                                                                                                }
                                                                                                        )
                                                                                                }
                                                                                                className="cursor-pointer px-5 py-[8px] rounded-sm checkout-action font-semibold text-md text-white"
                                                                                        >
                                                                                                Proceed to checkout ({buyProductItem})
                                                                                        </button>
                                                                                </div>
                                                                        )}
                                                                </div>
                                                        </div>
                                                </div>
                                        ) : (
                                                <div>
                                                        <Link
                                                                className="px-4 py-1 bg-indigo-500 text-white"
                                                                to="/shops"
                                                        >
                                                                Shop Now
                                                        </Link>
                                                </div>
                                        )}
                                </div>
                        </section>
                </div>
        );
};

export default Cart;
