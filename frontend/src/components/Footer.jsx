import { FiShoppingBag, FiArrowUp } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Footer() {
        const { t } = useTranslation();
        return (
                <footer className="store-footer">
                        <div className="shop-width">
                                <div>
                                        <Link className="shop-logo flex items-center" to="/"><FiShoppingBag />Easy<span>Shop</span></Link>
                                        <a href="mailto:support@gmail.com">support@gmail.com</a>
                                        <a href="tel:+919876543210">+91 9876543210</a>
                                </div>
                                <div>
                                        <strong>{t("nav.shop")}</strong>
                                        <Link to="/shops">{t("store.categories")}</Link>
                                        <Link to="/blog">{t("guide.title")}</Link>
                                        <Link to="/about">{t("nav.aboutUs")}</Link>
                                </div>
                                <div>
                                        <strong>{t("guide.account")}</strong>
                                        <Link to="/dashboard/my-orders">{t("guide.orders")}</Link>
                                        <Link to="/dashboard/my-wishlist">{t("guide.saved")}</Link>
                                        <Link to="/contact">{t("nav.contactUs")}</Link>
                                </div>
                                <button onClick={() => window.scrollTo(0, 0)}>{t("guide.up")} <FiArrowUp /></button>
                        </div>
                        <p className="shop-width">© {new Date().getFullYear()} EasyShop</p>
                </footer>
        );
}
