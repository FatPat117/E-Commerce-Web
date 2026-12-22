import io from "socket.io-client";

const localUrl = "http://localhost:5000";
const productionUrl = "https://e-commerce-web-8l3q.onrender.com";
const isLocalHost = typeof window !== "undefined" && window.location.hostname === "localhost";
const API_URL = import.meta.env.VITE_API_BASE_URL || (isLocalHost ? localUrl : productionUrl);
// socket client
const socket = io(API_URL, {
        withCredentials: true,
        transports: ["websocket"], // đảm bảo dùng websocket
});

const overrideStyle = {
        display: "flex",
        margin: "0 auto",
        height: "24px",
        justifyContent: "center",
        alignItems: "center",
};

export { overrideStyle, socket };
