import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import process from "process";
let accessToken : string | null = null;

const api: AxiosInstance = axios.create({
    baseURL : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
    withCredentials : true,
});

api.interceptors.request.use(
    (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
      if (accessToken && config.headers) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    },
    (error: AxiosError) => Promise.reject(error)
  );


  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
            const res = await axios.post<{ access: string }>(
                `${process.env.NEXT_PUBLIC_API_URL}/api/user/token/refresh/`,
                {},
                { withCredentials: true }
              );

          accessToken = res.data.access;

          if (originalRequest.headers) {
            originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
          }
          return api(originalRequest);
        } catch (refreshError) {
          accessToken = null;
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      }
      return Promise.reject(error);
    }
  );

export const setAccessToken = (token : string) => {
    accessToken = token;
};

export const clearAccessToken = () => {
    accessToken = null;
};
export default api;