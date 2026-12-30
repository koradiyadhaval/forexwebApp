import axios from "axios";
import { BaseUrl } from "./webEndpoint";

const api = axios.create({
  baseURL: BaseUrl,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
