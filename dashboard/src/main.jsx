import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import "./index.css";
import store from "./store";
const App = lazy(() => import("./App.jsx"));
createRoot(document.getElementById("root")).render(
        <StrictMode>
                <Provider store={store}>
                        <Toaster
                                position="top-right"
                                gutter={8}
                                containerStyle={{ zIndex: 99999 }}
                                toastOptions={{
                                        duration: 3000,
                                        style: {
                                                background: "#283046",
                                                color: "#ffffff",
                                        },
                                }}
                        />
                        <Suspense fallback={<div>Loading...</div>}>
                                <App />
                        </Suspense>
                </Provider>
        </StrictMode>
);
