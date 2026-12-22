import { useTranslation } from "react-i18next";
import { FiHeart, FiStar, FiShoppingBag, FiZap, FiEye } from "react-icons/fi";
import { Link } from "react-router-dom";
import ProductPrice from "./ProductPrice";

export default function ProductCard({ product, addToCart, addToWishList, buyNow }) {
        const { t } = useTranslation();
        const url = "/product/details/" + product.slug;
        return (
                <article className="product-tile">
                        <div className="product-photo">
                                <Link to={url}><img loading="lazy" src={product.images[0]} alt={product.name} /></Link>
                                {product.discount > 0 && <span>−{product.discount}%</span>}
                                <button className="favorite" aria-label={t("store.save")} onClick={() => addToWishList(product)}><FiHeart /></button>
                                <div className="quick-actions">
                                        <Link to={url} aria-label={t("store.details")}><FiEye /></Link>
                                        <button aria-label={t("store.buy")} onClick={() => buyNow(product)}><FiZap /></button>
                                </div>
                        </div>
                        <div className="product-copy">
                                <div className="product-meta"><span>{product.category}</span><div><FiStar />{Number(product.rating || 0).toFixed(1)} <span>({product.reviewCount ?? 0})</span></div></div>
                                <h3><Link to={url}>{product.name}</Link></h3>
                                <div className="product-buy">
                                        <ProductPrice product={product} />
                                        <button aria-label={t("store.add")} onClick={() => addToCart(product._id)}><FiShoppingBag /></button>
                                </div>
                        </div>
                </article>
        );
}
