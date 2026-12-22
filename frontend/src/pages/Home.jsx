import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Banner from "../components/Banner";
import Categories from "../components/Categories";
import FeatureProducts from "../components/products/FeatureProducts";
import { get_products } from "../store/reducers/homeReducer";

export default function Home() {
        const dispatch = useDispatch();
        const { categories, products, latestProduct, ratingProduct, discountProduct } = useSelector(state => state.home);
        useEffect(() => { dispatch(get_products()); }, [dispatch]);
        return (
                <>
                        <Banner />
                        <Categories categories={categories} />
                        <FeatureProducts products={products} latest={latestProduct} top={ratingProduct} deals={discountProduct} />
                </>
        );
}
