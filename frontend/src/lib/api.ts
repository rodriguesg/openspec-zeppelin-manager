import axios from "axios";
import { getSession, logout } from "./cognito";

const DEV_AUTH = import.meta.env.VITE_DEV_AUTH === "true";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL as string,
});

api.interceptors.request.use(async (config) => {
  if (DEV_AUTH) {
    config.headers.Authorization = "Bearer dev-local";
    return config;
  }
  try {
    const session = await getSession();
    config.headers.Authorization = `Bearer ${session.getIdToken().getJwtToken()}`;
  } catch {
    // no session — request will fail with 401
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401) {
      logout();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
