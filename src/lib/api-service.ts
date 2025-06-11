import axios, { AxiosResponse } from "axios";

class ApiService {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    getToken(): string | null {
        if (typeof window !== "undefined") {
            return localStorage.getItem('authToken');
        }
        return null;
    }

    async get<T>(endpoint: string, params?: Record<string, string | number | boolean>, includeAuthToken = true): Promise<T> {
        try {
            const headers: Record<string, string> = {};

            if (includeAuthToken) {
                const token = this.getToken();
                if (token) {
                    headers.Authorization = `Bearer ${token}`;
                }
            }

            const response: AxiosResponse<T> = await axios.get(`${this.baseUrl}${endpoint}`, {
                params,
                headers,
                validateStatus: (status) => status < 500,
            });
            return response.data;
        }
        catch (error) {
            throw new Error(`GET request failed: ${error}`);
        }
    }

    async post<T>(endpoint: string, payload: unknown, includeAuthToken = true): Promise<T> {
        try {
            const headers: Record<string, string> = {};

            if (includeAuthToken) {
                const token = this.getToken();
                if (token) {
                    headers.Authorization = `Bearer ${token}`;
                }
            }

            const response: AxiosResponse<T> = await axios.post(`${this.baseUrl}${endpoint}`, payload, {
                headers,
                validateStatus: (status) => status < 500,
            });
            return response.data;
        }
        catch (error) {
            throw new Error(`POST request failed: ${error}`);
        }
    }
}

const apiService = new ApiService("https://api.tarsil.pk/api");
export default apiService;