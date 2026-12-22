import { useEffect } from "react";
import { useDispatch } from "react-redux";
import Overview from "../../components/Overview";
import { get_seller_dashboard_data } from "../../store/Reducers/dashboardReducer";

export default function SellerDashboard() {
        const dispatch = useDispatch();
        useEffect(() => {
                dispatch(get_seller_dashboard_data());
        }, [dispatch]);

        return <Overview />;
}
