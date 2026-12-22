import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

const stories = [
        ["Audio", "audio"],
        ["Footwear", "footwear"],
        ["Watches", "watches"],
];

export default function Blog() {
        const { t } = useTranslation();
        return (
                <section className="shop-width journal">
                        <h1>{t("guide.title")}</h1>
                        <div>
                                {stories.map(([category, key]) => (
                                        <article key={key}>
                                                <img src={"/images/collections/" + key + ".jpg"} alt="" />
                                                <h2>{t("guide." + key)}</h2>
                                                <p>{t("guide." + key + "Tip")}</p>
                                                <Link to={"/products?category=" + category}>{t("store.shopNow")} <FiArrowUpRight /></Link>
                                        </article>
                                ))}
                        </div>
                </section>
        );
}
