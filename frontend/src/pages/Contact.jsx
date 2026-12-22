import { FiMail, FiPhone, FiPackage, FiMessageCircle } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Contact() {
        const { t } = useTranslation();
        return (
                <section className="shop-width shop-info">
                        <div>
                                <h1>{t("nav.contactUs")}</h1>
                                <p>{t("guide.help")}</p>
                                <div className="contact-options">
                                        <Link to="/dashboard/my-orders"><FiPackage />{t("guide.orders")}</Link>
                                        <Link to="/dashboard/chat"><FiMessageCircle />{t("guide.chat")}</Link>
                                        <a href="mailto:support@gmail.com"><FiMail />support@gmail.com</a>
                                        <a href="tel:+919876543210"><FiPhone />+91 9876543210</a>
                                </div>
                        </div>
                        <img src="/images/collections/audio.jpg" alt="" />
                </section>
        );
}
