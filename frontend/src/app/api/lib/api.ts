import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { env } from "process";
import { ACCESS_TOKEN } from "../constants";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

const api: AxiosInstance = axios.create({ baseURL });

api.interceptors.request.use(
  (config) => {
    const token = typeof window !== "undefined" ? localStorage.getItem(ACCESS_TOKEN) : null;
    if (token && config.headers) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

