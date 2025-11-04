import axios from "axios";

const Axios = axios.create({
  baseURL: "http://localhost:4000/api",
});

Axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

export default Axios;
