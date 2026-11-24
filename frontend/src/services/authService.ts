import api from "./api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "ADMIN" | "TECH" | "USER";
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<ApiResponse<LoginResponse>>(
      "/auth/login",
      credentials
    );

    const user = response.data.data;

    localStorage.setItem("smartit_token", user.token);
    localStorage.setItem("smartit_user", JSON.stringify(user));

    return user;
  },

  logout(): void {
    localStorage.removeItem("smartit_token");
    localStorage.removeItem("smartit_user");
  },

  getCurrentUser(): LoginResponse | null {
    const user = localStorage.getItem("smartit_user");
    return user ? JSON.parse(user) as LoginResponse : null;
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("smartit_token");
  },
};