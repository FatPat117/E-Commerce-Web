import { useEffect, useState } from "react";
import { FiBell, FiChevronDown, FiHeart, FiMenu, FiPhone, FiSearch, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { get_cart_products, get_wishlist_products } from "../store/reducers/cartReducer";
import LanguageSwitcher from "./LanguageSwitcher";

const pages = [["/", "home"], ["/shops", "shop"], ["/blog", "blog"], ["/about", "aboutUs"], ["/contact", "contactUs"]];

export default function Header({ categories = [] }) {
        const dispatch = useDispatch();
        const { userInfo } = useSelector(state => state.auth);
        const { cartProductsTotal, wishlistProductsTotal } = useSelector(state => state.cart);
        const { unreadCount } = useSelector(state => state.notification);
        const { t } = useTranslation();
        const navigate = useNavigate();
        const { pathname, search } = useLocation();
        const [menu, setMenu] = useState("");
        const [searchValue, setSearchValue] = useState("");
        const [category, setCategory] = useState("");

        useEffect(() => {
                if (userInfo?.id) {
                        dispatch(get_cart_products(userInfo.id));
                        dispatch(get_wishlist_products(userInfo.id));
                }
        }, [userInfo, dispatch]);

        useEffect(() => { setMenu(""); }, [pathname, search]);
        useEffect(() => {
                if (!menu) return;
                const close = e => {
                        if (e.key === "Escape" || (e.type === "pointerdown" && !e.target.closest(".menu-host"))) setMenu("");
                };
                document.addEventListener("keydown", close);
                document.addEventListener("pointerdown", close);
                return () => {
                        document.removeEventListener("keydown", close);
                        document.removeEventListener("pointerdown", close);
                };
        }, [menu]);

        const toggle = name => setMenu(menu === name ? "" : name);
        const account = <Link className="account-link" to={userInfo ? "/dashboard" : "/login"}>
                <FiUser />{userInfo?.name || t("header.login")}
        </Link>;
        const links = pages.map(([path, label]) => (
                <Link key={path} to={path} onClick={() => setMenu("")} aria-current={pathname === path ? "page" : undefined}>
                        {t("nav." + label)}
                </Link>
        ));
        const actions = [
                [<FiHeart />, "/dashboard/my-wishlist", "Wishlist", wishlistProductsTotal],
                [<FiBell />, userInfo ? "/dashboard/notifications" : "/login", "Notifications", unreadCount],
                [<FiShoppingBag />, userInfo ? "/cart" : "/login", "Cart", cartProductsTotal],
        ];

        return (
                <header className="shop-header">
                        <div className="shop-width shop-nav">
                                <Link className="shop-logo" to="/"><FiShoppingBag />Easy<span>Shop</span></Link>
                                <nav>{links}</nav>
                                <div className="desktop-account"><LanguageSwitcher />{account}</div>
                                <div className="shop-actions">
                                        {actions.map(([icon, path, label, count]) => (
                                                <Link key={label} aria-label={label} to={path}>
                                                        {icon}{count > 0 && <b>{count}</b>}
                                                </Link>
                                        ))}
                                        <div className="mobile-menu menu-host">
                                                <button aria-label="Menu" aria-expanded={menu === "nav"} onClick={() => toggle("nav")}>
                                                        {menu === "nav" ? <FiX /> : <FiMenu />}
                                                </button>
                                                {menu === "nav" && <nav className="shop-popup">
                                                        {account}{links}<LanguageSwitcher />
                                                        <a href="tel:+919876543210">+91 9876543210</a>
                                                        <a href="mailto:support@gmail.com">support@gmail.com</a>
                                                </nav>}
                                        </div>
                                </div>
                        </div>
                        <div className="shop-width shop-tools">
                                <div className="menu-host">
                                        <button className="category-trigger" aria-label={t("search.allCategory")} aria-expanded={menu === "categories"} onClick={() => toggle("categories")}>
                                                <FiMenu /><span>{t("search.allCategory")}</span><FiChevronDown />
                                        </button>
                                        {menu === "categories" && <div className="shop-popup category-list">
                                                {categories?.map(item => <Link key={item._id} to={"/products?category=" + encodeURIComponent(item.name)} onClick={() => setMenu("")}>
                                                        <img src={item.image} alt="" />{item.name}
                                                </Link>)}
                                        </div>}
                                </div>
                                <form role="search" onSubmit={e => {
                                        e.preventDefault();
                                        navigate("/products/search?" + new URLSearchParams({ category, searchValue }));
                                }}>
                                        <select aria-label={t("search.selectCategory")} value={category} onChange={e => setCategory(e.target.value)}>
                                                <option value="">{t("store.all")}</option>
                                                {categories?.map(item => <option key={item._id}>{item.name}</option>)}
                                        </select>
                                        <input id="searchValue" type="search" aria-label={t("search.placeholder")} value={searchValue} onChange={e => setSearchValue(e.target.value)} placeholder={t("search.placeholder")} />
                                        <button type="submit" aria-label={t("search.button")}><FiSearch /><span>{t("search.button")}</span></button>
                                </form>
                                <a className="support-line" href="tel:+919876543210"><FiPhone /><span>+91 9876543210<small>{t("header.support24")}</small></span></a>
                        </div>
                </header>
        );
}
