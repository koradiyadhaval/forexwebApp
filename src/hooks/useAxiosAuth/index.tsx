import { useEffect } from "react";
import axiosInstance from "../../api";
import { useAppSelector } from "../../store";

const useAxiosAuth = () => {
  const token = useAppSelector((state) => state.userStore?.data?.token);

  useEffect(() => {
    const requestInterceptor = axiosInstance.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      axiosInstance.interceptors.request.eject(requestInterceptor);
    };
  }, [token]);

  return axiosInstance;
};

export default useAxiosAuth;
