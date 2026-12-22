import axios from "axios";
const localUrl = "http://localhost:5000";
const productionUrl = "https://e-commerce-web-8l3q.onrender.com";
const isLocalHost = typeof window !== "undefined" && window.location.hostname === "localhost";
const API_URL = import.meta.env.VITE_API_BASE_URL || (isLocalHost ? localUrl : productionUrl);
const api = axios.create({
        baseURL: `${API_URL}/api`,
        withCredentials: true,
});

export default api;
