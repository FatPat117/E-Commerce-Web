import authReducer from "./reducers/authReducer";
import cartReducer from "./reducers/cartReducer";
import chatReducer from "./reducers/chatReducer";
import dashboardReducer from "./reducers/dashboardReducer";
import homeReducer from "./reducers/homeReducer";
import notificationReducer from "./reducers/notificationReducer";
import orderReducer from "./reducers/orderReducer";
const rootReducer = {
        home: homeReducer,
        auth: authReducer,
        cart: cartReducer,
        order: orderReducer,
        dashboard: dashboardReducer,
        chat: chatReducer,
        notification: notificationReducer,
};

export default rootReducer;
