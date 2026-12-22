import React, { useEffect, useRef } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { FaEye, FaRegTrashAlt } from "react-icons/fa";
import { RiShoppingCartLine } from "react-icons/ri";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
        add_to_cart,
        get_cart_products,
        get_wishlist_products,
        messageClear,
        remove_wishlist_product,
} from "../../store/reducers/cartReducer";
import { translateApiMessage } from "../../utils/translateApiMessage";
import Rating from "../Rating";
const Wishlist = () => {
        const dispatch = useDispatch();
        const navigate = useNavigate();
        const { t } = useTranslation();
        const suppressCartReducerToasts = useRef(false);
        const { userInfo } = useSelector((state) => state.auth);
        const { wishlistProducts, successMessage, errorMessage } = useSelector((state) => state.cart);
        useEffect(() => {
                dispatch(get_wishlist_products(userInfo?.id));
        }, [dispatch, userInfo?.id]);

        const removeWishlistProduct = (wishlistId) => {
                dispatch(remove_wishlist_product(wishlistId));
        };

        const moveWishlistToCart = async (item) => {
                if (!userInfo) {
                        navigate("/login");
                        return;
                }
                const productId = item.productId?._id ?? item.productId ?? item.product?._id;
                if (!productId) {
                        toast.error(t("wishlist.productNotFound"));
                        return;
                }
                suppressCartReducerToasts.current = true;
                try {
                        await dispatch(
                                add_to_cart({
                                        userId: userInfo.id,
                                        productId: String(productId),
                                        quantity: 1,
                                })
                        ).unwrap();
                        dispatch(messageClear());
                        await dispatch(remove_wishlist_product(item._id)).unwrap();
                        dispatch(messageClear());
                        await dispatch(get_cart_products(userInfo.id)).unwrap();
                        dispatch(messageClear());
                        toast.success(t("wishlist.movedToCart"));
                } catch (err) {
                        toast.error(typeof err === "string" ? translateApiMessage(err, t) : t("wishlist.actionFailed"));
                        dispatch(messageClear());
                } finally {
                        suppressCartReducerToasts.current = false;
                }
        };

        useEffect(() => {
                if (suppressCartReducerToasts.current) {
                        if (successMessage || errorMessage) {
                                dispatch(messageClear());
                        }
                        return;
                }
                const ok = translateApiMessage(successMessage, t);
                if (ok) {
                        toast.success(ok);
                        dispatch(messageClear());
                }
                const err = translateApiMessage(errorMessage, t);
                if (err) {
                        toast.error(err);
                        dispatch(messageClear());
                }
        }, [successMessage, errorMessage, dispatch, t]);
        return (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 md-lg:grid-cols-4 gap-6">
                        {wishlistProducts?.map((data, idx) => {
                                return (
                                        <div
                                                key={idx}
                                                className="border group transition-all duration-500 hover:shadow-md hover:-mt-3 bg-white overflow-hidden"
                                        >
                                                {/* Product  Image */}
                                                <div className="relative overflow-hidden">
                                                        {/* Discount part */}

                                                        {data?.discount != 0 && (
                                                                <div className="flex justify-center items-center absolute text-white w-[38px] h-[38px] rounded-full bg-red-500 font-semibold text-xs left-2 top-2">
                                                                        {data?.discount}%
                                                                </div>
                                                        )}

                                                        <img
                                                                src={data?.image}
                                                                alt="products"
                                                                className="w-full h-[300px] md-lg:w-full "
                                                        />

                                                        <ul className="flex transition-all duration-700 -bottom-10 justify-center items-center gap-2 absolute w-full group-hover:bottom-3">
                                                                <li
                                                                        onClick={() => removeWishlistProduct(data?._id)}
                                                                        className="w-[38px] h-[38px] cursor-pointer bg-white flex justify-center items-center rounded-full hover:bg-[#059473] hover:text-white hover:rotate-[720deg] transition-all"
                                                                >
                                                                        <FaRegTrashAlt />
                                                                </li>
                                                                <Link
                                                                        to={`/product/details/${data?.slug}`}
                                                                        className="w-[38px] h-[38px] cursor-pointer bg-white flex justify-center items-center rounded-full hover:bg-[#059473] hover:text-white hover:rotate-[720deg] transition-all"
                                                                >
                                                                        <FaEye />
                                                                </Link>
                                                                <li
                                                                        onClick={() => moveWishlistToCart(data)}
                                                                        className="w-[38px] h-[38px] cursor-pointer bg-white flex justify-center items-center rounded-full hover:bg-[#059473] hover:text-white hover:rotate-[720deg] transition-all"
                                                                >
                                                                        <RiShoppingCartLine />
                                                                </li>
                                                        </ul>
                                                </div>

                                                {/* Product Details*/}
                                                <div className="py-3 text-slate-600 px-2">
                                                        <h2 className="font-bold text-lg">{data?.name}</h2>
                                                        <div className="flex justify-start items-center gap-3">
                                                                <span className="text-md font-semibold">
                                                                        {data?.price}
                                                                </span>
                                                                <div className="flex">
                                                                        <Rating ratings={data?.rating}></Rating>
                                                                </div>
                                                        </div>
                                                </div>
                                        </div>
                                );
                        })}
                </div>
        );
};

export default Wishlist;
