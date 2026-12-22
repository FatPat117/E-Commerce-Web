import adminBadgeReducer from "./Reducers/adminBadgeReducer";
import authReducer from "./Reducers/authReducer";
import bannerReducer from "./Reducers/bannerReducer";
import categoryReducer from "./Reducers/categoryReducer";
import chatReducer from "./Reducers/chatReducer";
import dashboardReducer from "./Reducers/dashboardReducer";
import orderNotificationReducer from "./Reducers/orderNotificationReducer";
import orderReducer from "./Reducers/orderReducer";
import paymentReducer from "./Reducers/paymentReducer";
import productReducer from "./Reducers/productReducer";
import sellerReducer from "./Reducers/sellerReducer";

const rootReducers = {
        auth: authReducer,
        adminBadge: adminBadgeReducer,
        category: categoryReducer,
        product: productReducer,
        seller: sellerReducer,
        chat: chatReducer,
        order: orderReducer,
        payment: paymentReducer,
        dashboard: dashboardReducer,
        banner: bannerReducer,
        orderNotification: orderNotificationReducer,
};

export default rootReducers;
