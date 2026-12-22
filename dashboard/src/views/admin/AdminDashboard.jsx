import { useEffect } from "react";
import { useDispatch } from "react-redux";
import Overview from "../../components/Overview";
import { get_admin_dashboard_data } from "../../store/Reducers/dashboardReducer";

export default function AdminDashboard() {
        const dispatch = useDispatch();
        useEffect(() => {
                dispatch(get_admin_dashboard_data());
        }, [dispatch]);

        return <Overview admin />;
}
