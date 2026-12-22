import { FiCheck } from "react-icons/fi";
import { useTranslation } from "react-i18next";

export default function CheckoutSteps({ current }) {
        const { t } = useTranslation();
        return (
                <ol className="checkout-steps">
                        {["cart", "shipping", "payment"].map((step, index) => (
                                <li key={step} aria-current={current === index ? "step" : undefined}>
                                        <span>{index < current ? <FiCheck /> : index + 1}</span>
                                        {t("guide." + step)}
                                </li>
                        ))}
                </ol>
        );
}
