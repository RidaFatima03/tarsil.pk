import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

const API_BASE_URL = "http://api.tarsil.pk/api";

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
});

export interface ApiResponse<T> {
    status: string,
    statusCode: number,
    data: T,
    message?: string
}

export async function apiGet<T>(
    endpoint: string,
    params?: QueryParams,
    config?: AxiosRequestConfig
) : Promise<ApiResponse<T>> {
    try {
        const response: AxiosResponse<ApiResponse<T>> = await apiClient.get(endpoint, {
            ...config,
            params
        });
        return response.data
    } catch (error) {
        console.error(`GET request to ${endpoint} failed:`, error);
        throw error;
    }
}

export function setAuthToken(token: string): void {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}
  
export function clearAuthToken(): void {
    delete apiClient.defaults.headers.common['Authorization'];
}