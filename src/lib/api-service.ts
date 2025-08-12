import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async getBlob(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
    config?: AxiosRequestConfig,
  ): Promise<Blob> {
    const response: AxiosResponse<Blob> = await axios.get(
      `${this.baseUrl}${endpoint}`,
      {
        params,
        responseType: "blob",
        validateStatus: (status) => status < 500,
        ...config,
      },
    );
    return response.data;
  }

  async get<T>(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
  ): Promise<T> {
    const response: AxiosResponse<T> = await axios.get(
      `${this.baseUrl}${endpoint}`,
      {
        params,
        validateStatus: (status) => status < 500,
      },
    );
    return response.data;
  }

  async post<T>(endpoint: string, payload: unknown): Promise<T> {
    const response: AxiosResponse<T> = await axios.post(
      `${this.baseUrl}${endpoint}`,
      payload,
      {
        validateStatus: (status) => status < 500,
      },
    );
    return response.data;
  }

  async put<T>(endpoint: string, payload: unknown): Promise<T> {
    const response: AxiosResponse<T> = await axios.put(
      `${this.baseUrl}${endpoint}`,
      payload,
      {
        validateStatus: (status) => status < 500,
      },
    );
    return response.data;
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response: AxiosResponse<T> = await axios.delete(
      `${this.baseUrl}${endpoint}`,
      {
        validateStatus: (status) => status < 500,
      },
    );
    return response.data;
  }
}

const apiService = new ApiService("/api/proxy");
export default apiService;

/* ---------------------------
   Global 401 refresh handler
   --------------------------- */

// Because your methods treat 401 as a *resolved* response (validateStatus<500),
// we use a "success" response interceptor to catch 401 and retry.
let refreshing: Promise<void> | null = null;
const refreshClient = axios.create({ withCredentials: true });

axios.interceptors.response.use(
  async (response) => {
    if (response.status !== 401) return response;

    const original = response.config as AxiosRequestConfig & { _retry?: boolean };
    if (original._retry) {
      // already retried once -> give up
      return response;
    }

    try {
      if (!refreshing) {
        refreshing = refreshClient.post(
          "/api/person/loginWithRefreshToken",
          null,
          { headers: { "x-skip-refresh": "1" } } // avoid any loops if you later intercept this too
        ).then(() => { /* success: cookies rotated */ });
      }
      await refreshing;
    } catch {
      // No refresh token or refresh failed -> send to homepage
      if (typeof window !== "undefined") window.location.href = "/";
      return response; // let caller see the 401 if navigation hasn’t happened yet
    } finally {
      refreshing = null;
    }

    // retry the original request with fresh cookies
    original._retry = true;
    return axios.request(original);
  },
  (error) => Promise.reject(error)
);
