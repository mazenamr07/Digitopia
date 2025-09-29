import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const reportsAPI = {
  submit: (data: FormData) =>
    api.post("/reports/submit", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getStatus: (reportId: string) => api.get(`/reports/status/${reportId}`),
  getStats: () => api.get("/reports/stats"),
};

export const adminAPI = {
  login: (credentials: { username: string; password: string }) =>
    api.post("/admin/login", credentials),
  verify: () => api.get("/admin/verify"),
  getReports: (params?: any) => api.get("/admin/reports", { params }),
  getReport: (reportId: string) => api.get(`/admin/reports/${reportId}`),
  updateReportStatus: (reportId: string, data: any) =>
    api.patch(`/admin/reports/${reportId}/status`, data),
  getDashboard: () => api.get("/admin/dashboard"),
  createAdmin: (data: any) => api.post("/admin/create-admin", data),
  getDailyReports: () => api.get("/admin/reports/daily-series"),
};

