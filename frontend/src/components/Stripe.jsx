import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js/pure";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import api from "../api/api.js";
import CheckoutForm from "./CheckoutForm";
import { translateApiMessage } from "../utils/translateApiMessage";
const loadPaymentClient = () => loadStripe(
        "pk_test_51RaH3APBwwmRlhpMfmf5s80OxN9OMAWM5Qn9rnmaJjNCsUoAiWKocPCvQa4bJefO6to5lr11FP6ejQfZ31A6V9Yc00Vg47FhDK"
);
const Stripe = ({ orderId, price }) => {
        const { t } = useTranslation();
        const [stripe, setStripe] = useState(null);
        const [clientSecret, setClientSecret] = useState(null);
        const appearance = {
                theme: "stripe",
        };
        const options = {
                appearance,
                clientSecret,
        };

        const createPayment = async () => {
                try {
                        const client = await loadPaymentClient();
                        if (!client) throw new Error("Stripe unavailable");
                        setStripe(client);
                        const response = await api.post(
                                "/order/create-payment-intent",
                                {
                                        orderId,
                                        price,
                                },
                                { withCredentials: true }
                        );

                        setClientSecret(response.data.data.clientSecret);
                } catch (error) {
                        console.log(error.response?.data);
                        const raw = error.response?.data?.message;
                        const msg = translateApiMessage(raw, t) || t("api.payment.intentNotCreated");
                        toast.error(msg);
                }
        };

        return (
                <div className="mt-4">
                        {clientSecret ? (
                                <Elements options={options} stripe={stripe}>
                                        <CheckoutForm orderId={orderId} />
                                </Elements>
                        ) : (
                                <button
                                        onClick={createPayment}
                                        className="cursor-pointer px-10 py-[6px] rounded-sm hover:shadow-green-700/50 hover:shadow-lg font-semibold bg-green-700 text-white"
                                >
                                        Start Payment
                                </button>
                        )}
                </div>
        );
};

export default Stripe;
