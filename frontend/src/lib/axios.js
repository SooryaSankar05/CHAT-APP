import axios from "axios";

export const axiosInstance = axios.create({ baseURL: "/api" });

// one readable message for every failure, including network errors and non-JSON replies
axiosInstance.interceptors.response.use(undefined, (error) => {
  error.message = error.response?.data?.message || "Something went wrong";
  return Promise.reject(error);
});
