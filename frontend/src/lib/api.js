import axios from "axios";
import { useAuthStore } from "../store/useAuthStore";
const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://localhost:5000/api";
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 12e3,
  headers: {
    "Content-Type": "application/json"
  }
});
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
function parseApiError(err) {
  if (axios.isAxiosError(err)) {
    const axiosErr = err;
    if (!axiosErr.response) {
      return {
        message: "Backend server is currently unreachable at " + API_BASE_URL,
        isNetworkError: true
      };
    }
    return {
      message: axiosErr.response.data?.message || axiosErr.message || "Request failed",
      errors: axiosErr.response.data?.errors,
      status: axiosErr.response.status,
      isNetworkError: false
    };
  }
  return {
    message: err instanceof Error ? err.message : "Unexpected error occurred",
    isNetworkError: false
  };
}
const healthApi = {
  check: async () => {
    const { data } = await apiClient.get("/health");
    return data;
  }
};
const authApi = {
  register: async (payload) => {
    const { data } = await apiClient.post("/auth/register", payload);
    return data;
  },
  verifyEmail: async (payload) => {
    const { data } = await apiClient.post("/auth/verify-email", payload);
    return data;
  },
  resendVerification: async (email) => {
    const { data } = await apiClient.post(
      "/auth/resend-verification",
      { email }
    );
    return data;
  },
  login: async (payload) => {
    const { data } = await apiClient.post("/auth/login", payload);
    return data;
  },
  forgotPassword: async (email) => {
    const { data } = await apiClient.post(
      "/auth/forgot-password",
      { email }
    );
    return data;
  },
  resetPassword: async (payload) => {
    const { data } = await apiClient.post(
      "/auth/reset-password",
      payload
    );
    return data;
  },
  adminSetup: async (payload) => {
    const { data } = await apiClient.post("/auth/admin/setup", payload);
    return data;
  },
  adminLogin: async (payload) => {
    const { data } = await apiClient.post("/auth/admin/login", payload);
    return data;
  },
  me: async () => {
    const { data } = await apiClient.get("/auth/me");
    return data.data.user;
  }
};
const pizzasApi = {
  list: async (params) => {
    const { data } = await apiClient.get("/pizzas", {
      params: {
        category: params?.category,
        search: params?.search,
        includeUnavailable: params?.includeUnavailable ? "true" : void 0
      }
    });
    return data.data.pizzas;
  },
  builderOptions: async () => {
    const { data } = await apiClient.get("/pizzas/builder-options");
    return data.data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(
      `/pizzas/${id}`
    );
    return data.data.pizza;
  },
  create: async (formData) => {
    const { data } = await apiClient.post("/pizzas", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return data;
  },
  update: async (id, formData) => {
    const { data } = await apiClient.put(`/pizzas/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return data;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/pizzas/${id}`);
    return data;
  }
};
const inventoryApi = {
  list: async (params) => {
    const { data } = await apiClient.get("/inventory", {
      params: {
        category: params?.category,
        lowStockOnly: params?.lowStockOnly ? "true" : void 0
      }
    });
    return data;
  },
  create: async (formData) => {
    const { data } = await apiClient.post("/inventory", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return data;
  },
  update: async (id, formData) => {
    const { data } = await apiClient.put(`/inventory/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return data;
  },
  updateStock: async (id, payload) => {
    const { data } = await apiClient.patch(`/inventory/${id}/stock`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(
      `/inventory/${id}`
    );
    return data;
  },
  checkLowStock: async () => {
    const { data } = await apiClient.post("/inventory/check-low-stock");
    return data;
  }
};
const ordersApi = {
  preview: async (items) => {
    const { data } = await apiClient.post("/orders/preview", { items });
    return data.data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post("/orders/create", payload);
    return data.data;
  },
  verifyPayment: async (payload) => {
    const { data } = await apiClient.post("/orders/verify-payment", payload);
    return data;
  },
  myOrders: async (includePending = false) => {
    const { data } = await apiClient.get("/orders/my-orders", {
      params: { includePending: includePending ? "true" : void 0 }
    });
    return data.data.orders;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(
      `/orders/${id}`
    );
    return data.data.order;
  },
  listAdmin: async (params) => {
    const { data } = await apiClient.get("/orders", { params });
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await apiClient.patch(`/orders/${id}/status`, payload);
    return data;
  },
  getStreamUrl: (orderId, token) => {
    const safeToken = encodeURIComponent(token);
    return `${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/stream?token=${safeToken}`;
  }
};
export {
  API_BASE_URL,
  apiClient,
  authApi,
  healthApi,
  inventoryApi,
  ordersApi,
  parseApiError,
  pizzasApi
};
