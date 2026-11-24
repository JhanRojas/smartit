import api from "./api";

export interface TicketHistory {
  id: number;
  ticketId: number;
  userId: number | null;
  userName: string | null;
  eventType: string;
  fieldName: string | null;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const historyService = {
  async getHistory(ticketId: number): Promise<TicketHistory[]> {
    const response = await api.get<ApiResponse<TicketHistory[]>>(
      `/tickets/${ticketId}/history`
    );

    return response.data.data;
  },
};