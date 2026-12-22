import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";

export default function About() {
        const { t } = useTranslation();
        return (
                <section className="shop-width shop-info">
                        <div>
                                <h1>{t("nav.aboutUs")}</h1>
                                <p>{t("guide.about")}</p>
                                <p>{t("guide.how")}</p>
                                <Link className="story-action" to="/shops">{t("store.shopNow")} <FiArrowRight /></Link>
                        </div>
                        <img src="/images/collections/studio.jpg" alt="" />
                </section>
        );
}
