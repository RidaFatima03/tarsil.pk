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
        try {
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
        } catch (error) {
            throw new Error(`GET blob request failed: ${error}`);
        }
    }

    async get<T>(
        endpoint: string,
        params?: Record<string, string | number | boolean>,
    ): Promise<T> {
        try {
            const response: AxiosResponse<T> = await axios.get(
                `${this.baseUrl}${endpoint}`,
                {
                    params,
                    validateStatus: (status) => status < 500,
                },
            );
            return response.data;
        } catch (error) {
            throw new Error(`GET request failed: ${error}`);
        }
    }

    async post<T>(endpoint: string, payload: unknown): Promise<T> {
        try {
            const response: AxiosResponse<T> = await axios.post(
                `${this.baseUrl}${endpoint}`,
                payload,
                {
                    validateStatus: (status) => status < 500,
                },
            );
            return response.data;
        } catch (error) {
            throw new Error(`POST request failed: ${error}`);
        }
    }

    async put<T>(endpoint: string, payload: unknown): Promise<T> {
        try {
            const response: AxiosResponse<T> = await axios.put(
                `${this.baseUrl}${endpoint}`,
                payload,
                {
                    validateStatus: (status) => status < 500,
                },
            );
            return response.data;
        } catch (error) {
            throw new Error(`PUT request failed: ${error}`);
        }
    }

    async delete<T>(endpoint: string): Promise<T> {
        try {
            const response: AxiosResponse<T> = await axios.delete(
                `${this.baseUrl}${endpoint}`,
                {
                    validateStatus: (status) => status < 500,
                },
            );
            return response.data;
        } catch (error) {
            throw new Error(`DELETE request failed: ${error}`);
        }
    }
}

const apiService = new ApiService("/api/proxy");
export default apiService;
