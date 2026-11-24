import api from "./api";

export interface Category {
  id: number;
  name: string;
}

export interface Priority {
  id: number;
  code: string;
  name: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const catalogService = {
  async getCategories(): Promise<Category[]> {
    const response = await api.get<ApiResponse<Category[]>>(
      "/categories"
    );

    return response.data.data;
  },

  async getPriorities(): Promise<Priority[]> {
    const response = await api.get<ApiResponse<Priority[]>>(
      "/priorities"
    );

    return response.data.data;
  },
};