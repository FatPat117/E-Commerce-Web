import ProductCard from "./ProductCard";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { add_to_cart, add_to_wishlist, messageClear } from "../../store/reducers/cartReducer";
import { translateApiMessage } from "../../utils/translateApiMessage";
const FeatureProducts = ({ products, latest, top, deals }) => {
        const [selection, setSelection] = useState("featured");
        const candidates = [...(products || []).slice(0, 4), ...(top || []).flat().slice(0, 4),
                ...(deals || []).flat().slice(0, 4), ...(products || [])];
        const featured = [...new Map(candidates.map(product => [product._id, product])).values()].slice(0, 12);
        const groups = { featured, latest, top, deals };
        const visible = groups[selection]?.flat() || [];
        const { t } = useTranslation();
        const { userInfo } = useSelector((state) => state.auth);
        const { successMessage, errorMessage } = useSelector((state) => state.cart);
        const dispatch = useDispatch();
        const navigate = useNavigate();

        const addToCart = (productId) => {
                if (userInfo) {
                        dispatch(
                                add_to_cart({
                                        userId: userInfo.id,
                                        productId: productId,
                                        quantity: 1,
                                })
                        );
                } else {
                        navigate("/login");
                }
        };

        useEffect(() => {
                const ok = translateApiMessage(successMessage, t);
                if (ok) {
                        toast.success(ok, { id: "cart-success-toast" });
                        dispatch(messageClear());
                }
                const err = translateApiMessage(errorMessage, t);
                if (err) {
                        toast.error(err, { id: "cart-error-toast" });
                        dispatch(messageClear());
                }
        }, [successMessage, errorMessage, dispatch, t]);

        const addToWishList = (product) => {
                if (userInfo) {
                        dispatch(
                                add_to_wishlist({
                                        userId: userInfo.id,
                                        productId: product._id,
                                        name: product?.name,
                                        price: product?.price,
                                        image: product?.images[0],
                                        discount: product?.discount,
                                        rating: product?.rating,
                                        slug: product?.slug,
                                })
                        );
                } else {
                        navigate("/login");
                }
        };

        const buyNow = (product) => {
                if (!userInfo) {
                        navigate("/login");
                        return;
                }
                const quantity = 1;
                let unitPrice = 0;
                if (product.discount) {
                        unitPrice = product?.price - Math.floor((product?.price * product?.discount) / 100);
                } else {
                        unitPrice = product?.price;
                }
                const productsPayload = [
                        {
                                sellerId: product?.sellerId,
                                shopName: product?.shopName,
                                productId: product?._id,
                                price: quantity * unitPrice,
                                products: [{ quantity, productInfo: product }],
                        },
                ];
                navigate("/shipping", {
                        state: {
                                products: productsPayload,
                                price: unitPrice * quantity,
                                shippingFee: 50,
                                items: 1,
                        },
                });
        };

        return (
                <section className="shop-width feature-shelf">
                        <div className="shelf-heading">
                                <h2>{t("store.picks")}</h2>
                                <div className="edit-tabs">
                                        {Object.keys(groups).map(key => (
                                                <button key={key} aria-pressed={key === selection} onClick={() => setSelection(key)}>
                                                        {t("store." + key)}
                                                </button>
                                        ))}
                                </div>
                                <Link to="/shops">{t("store.viewAll")} →</Link>
                        </div>
                        <div className="product-grid">
                                {visible.map(product => <ProductCard key={product._id} product={product} addToCart={addToCart} addToWishList={addToWishList} buyNow={buyNow} />)}
                        </div>
                </section>
        );
};

export default FeatureProducts;
