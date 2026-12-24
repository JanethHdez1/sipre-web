import axios from "axios";

const api = import.meta.env.VITE_API_URL;

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  // El token solo se manda a nuestra API
  if (token && config.url.startsWith(api) && !config.url.endsWith("/login")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && !error.config.url.endsWith("/login")) {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.location.assign("/");
  }
  return Promise.reject(error);
});