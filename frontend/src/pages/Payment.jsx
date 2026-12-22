import CheckoutSteps from "../components/CheckoutSteps";
import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/api";
import { translateApiMessage } from "../utils/translateApiMessage";
import Stripe from "../components/Stripe";

const Payment = () => {
        const { t } = useTranslation();
        const location = useLocation();
        const navigate = useNavigate();
        const price = location.state?.price || 0;
        const items = location.state?.items || 0;
        const orderId = location.state?.orderId || null;
        const [paymentMethods, setPaymentMethods] = useState("stripe");
        const [codLoading, setCodLoading] = useState(false);

        const confirmCodPayment = async () => {
                if (!orderId) {
                        toast.error(t("api.payment.orderNotFoundRetry"));
                        return;
                }

                try {
                        setCodLoading(true);
                        const response = await api.post(`/order/confirm-cod-payment/${orderId}`, {}, { withCredentials: true });
                        const raw = response?.data?.message || "Cash on delivery confirmed";
                        const ok = translateApiMessage(raw, t);
                        toast.success(ok || t("api.payment.codConfirmed"));
                        navigate("/dashboard/my-orders");
                } catch (error) {
                        const raw = error?.response?.data?.message || "Failed to confirm COD order";
                        const err = translateApiMessage(raw, t);
                        toast.error(err || t("api.payment.codConfirmFailed"));
                } finally {
                        setCodLoading(false);
                }
        };
        return (
                <div>
                        <section className="checkout-page bg-[#eeeeee]">
                                <CheckoutSteps current={2} />
                                <div className="shop-width pb-12">
                                        <div className="flex flex-wrap flex-col-reverse md:flex-row">
                                                {/* Payment method */}
                                                <div className=" w-full md:w-7/12">
                                                        {/* Select payment method */}
                                                        <div className="payment-options">
                                                                {["stripe", "cod"].map(method => (
                                                                        <button
                                                                                key={method}
                                                                                type="button"
                                                                                aria-pressed={paymentMethods === method}
                                                                                onClick={() => setPaymentMethods(method)}
                                                                        >
                                                                                <img src={method === "stripe" ? "/images/payment/stripe.png" : "/images/payment/cod.jpg"} alt="" />
                                                                                {method === "stripe" ? "Stripe" : "COD"}
                                                                        </button>
                                                                ))}
                                                        </div>

                                                        <div>
                                                                {paymentMethods == "stripe" && (
                                                                        <div>
                                                                                <Stripe
                                                                                        orderId={orderId}
                                                                                        price={price}
                                                                                />
                                                                        </div>
                                                                )}

                                                                {paymentMethods == "cod" && (
                                                                        <div className="w-full px-4 py-8 bg-white shadow-sm">
                                                                                <button
                                                                                        onClick={confirmCodPayment}
                                                                                        disabled={codLoading}
                                                                                        className="px-10 py-[6px] rounded-sm hover:shadow-md shadow:shadow-green-500/50 transition-all duration-500 bg-[#059473] text-white disabled:opacity-70 disabled:cursor-not-allowed"
                                                                                >
                                                                                        {codLoading
                                                                                                ? "Processing..."
                                                                                                : "Confirm Cash On Delivery"}
                                                                                </button>
                                                                        </div>
                                                                )}
                                                        </div>
                                                </div>

                                                {/* Order summary */}
                                                <div className="w-full md:w-5/12">
                                                        <div className="pl-0 md:pl-2 mb-0">
                                                                <div className="bg-white shadow p-5 text-slate-600 flex flex-col gap-3">
                                                                        <h2 className="font-bold text-xl">
                                                                                Order summary
                                                                        </h2>
                                                                        <div className="flex justify-between items-center text-lg">
                                                                                <span>
                                                                                        {items} {items === 1 ? "item" : "items"} and shipping fee
                                                                                        Included
                                                                                </span>
                                                                                <span>${price}</span>
                                                                        </div>
                                                                        <div className="flex justify-between items-center font-semibold text-lg">
                                                                                <span>Total Amount</span>
                                                                                <span className="text-lg text-[#059473]">
                                                                                        ${price}
                                                                                </span>
                                                                        </div>
                                                                </div>
                                                        </div>
                                                </div>
                                        </div>
                                </div>
                        </section>
                </div>
        );
};

export default Payment;
