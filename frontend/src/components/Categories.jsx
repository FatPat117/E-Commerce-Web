import Carousel from "react-multi-carousel";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

const responsive = {
        desktop: { breakpoint: { max: 10000, min: 1024 }, items: 8 },
        tablet: { breakpoint: { max: 1024, min: 640 }, items: 5 },
        mobile: { breakpoint: { max: 640, min: 0 }, items: 4 },
};

export default function Categories({ categories = [] }) {
        const { t } = useTranslation();
        return (
                <section className="shop-width category-shelf">
                        <div className="shelf-heading">
                                <h2>{t("store.categories")}</h2>
                                <Link to="/shops">{t("store.viewAll")} <FiArrowRight /></Link>
                        </div>
                        <Carousel responsive={responsive} infinite={false} arrows>
                                {categories?.map(item => (
                                        <Link key={item._id} to={"/products?category=" + encodeURIComponent(item.name)} className="category-tile">
                                                <img src={item.image} alt="" />
                                                <span>{item.name}</span>
                                        </Link>
                                ))}
                        </Carousel>
                </section>
        );
}
