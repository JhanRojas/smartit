import api from "./api";

export interface SmartITUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "ADMIN" | "TECH" | "USER" | string;
  active: boolean;
  createdAt: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleCode: "TECH" | "USER";
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const userService = {
  async getUsers(): Promise<SmartITUser[]> {
    const response = await api.get<ApiResponse<SmartITUser[]>>("/users");
    return response.data.data;
  },

  async getUserById(id: number): Promise<SmartITUser> {
    const response = await api.get<ApiResponse<SmartITUser>>(`/users/${id}`);
    return response.data.data;
  },

  async createUser(data: CreateUserRequest): Promise<SmartITUser> {
    const response = await api.post<ApiResponse<SmartITUser>>("/users", data);
    return response.data.data;
  },

  async activateUser(id: number): Promise<SmartITUser> {
    const response = await api.patch<ApiResponse<SmartITUser>>(
      `/users/${id}/activate`
    );
    return response.data.data;
  },

  async deactivateUser(id: number): Promise<SmartITUser> {
    const response = await api.patch<ApiResponse<SmartITUser>>(
      `/users/${id}/deactivate`
    );
    return response.data.data;
  },

  async getTechnicians(): Promise<SmartITUser[]> {
    const users = await this.getUsers();

    return users.filter(
      (user) => user.role === "TECH" && user.active
    );
  },
};