import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import "./index.css";
import i18n from "./i18n";
import store from "./store";
const App = lazy(() => import("./App.jsx"));
const googleClientId =
        import.meta.env.VITE_GOOGLE_CLIENT_ID ||
        "1080864551575-4jphtoa3kib9r03d7c036s51kt0qu991.apps.googleusercontent.com";
createRoot(document.getElementById("root")).render(
        <StrictMode>
                <Suspense
                        fallback={
                                <div className="flex min-h-screen items-center justify-center text-slate-600">
                                        {i18n.t("common.loading")}
                                </div>
                        }
                >
                        <GoogleOAuthProvider clientId={googleClientId}>
                                <Provider store={store}>
                                        <App />
                                        <Toaster
                                                toastOptions={{
                                                        position: "top-right",
                                                        style: {
                                                                background: "#283046",
                                                                color: "#ffffff",
                                                        },
                                                }}
                                        />
                                </Provider>
                        </GoogleOAuthProvider>
                </Suspense>
        </StrictMode>
);
