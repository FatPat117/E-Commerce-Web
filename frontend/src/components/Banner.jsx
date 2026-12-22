import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiArrowRight, FiHeadphones } from "react-icons/fi";
import { get_banners } from "../store/reducers/homeReducer";

const responsive = { all: { breakpoint: { max: 10000, min: 0 }, items: 1 } };

export default function Banner() {
        const dispatch = useDispatch();
        const { banners, categories } = useSelector(state => state.home);
        const { t } = useTranslation();
        useEffect(() => { dispatch(get_banners()); }, [dispatch]);
        const collection = name => categories?.some(item => item.name === name)
                ? "/products?category=" + encodeURIComponent(name) : "/shops";

        return (
                <section className="shop-width hero" aria-label={t("store.highlights")}>
                        <Carousel responsive={responsive} infinite arrows showDots>
                                {[
                                        <Link key="audio" className="lead-story" to={collection("Audio")}>
                                                <span className="story-tag"><FiHeadphones />{t("store.audio")}</span>
                                                <h1>{t("store.sound")}<br />{t("store.rhythm")}</h1>
                                                <span className="story-action">{t("store.shopNow")} <FiArrowRight /></span>
                                        </Link>,
                                        ...(banners || []).map(item => (
                                                <Link key={item._id || item.banner} className="campaign" to={item.link ? "/product/details/" + item.link : "/shops"}>
                                                        <img src={item.banner} alt={t("store.shopNow")} />
                                                </Link>
                                        )),
                                ]}
                        </Carousel>
                        <div className="side-stories">
                                {["Footwear", "Watches"].map(name => (
                                        <Link key={name} to={collection(name)} className={"story-" + name}>
                                                <span>{t("store." + name)}</span>
                                                <strong>{t("store." + name + "Title")}</strong>
                                                <FiArrowUpRight aria-hidden />
                                        </Link>
                                ))}
                        </div>
                </section>
        );
}
