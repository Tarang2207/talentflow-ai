import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api",
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  let token = localStorage.getItem("token");

  if (!token) {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || "null");
        const foundToken =
          parsed?.token ||
          parsed?.user?.token ||
          parsed?.state?.token ||
          parsed?.state?.user?.token;
        if (foundToken) {
          token = foundToken;
          break;
        }
      } catch {
        // Ignore non-JSON entries
      }
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
