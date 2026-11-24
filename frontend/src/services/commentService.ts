import api from "./api";

export interface TicketComment {
  id: number;
  ticketId: number;
  userId: number;
  userName: string;
  content: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const commentService = {
  async getComments(ticketId: number): Promise<TicketComment[]> {
    const response = await api.get<ApiResponse<TicketComment[]>>(
      `/tickets/${ticketId}/comments`
    );

    return response.data.data;
  },

  async createComment(
    ticketId: number,
    content: string
  ): Promise<TicketComment> {
    const response = await api.post<ApiResponse<TicketComment>>(
      `/tickets/${ticketId}/comments`,
      { content }
    );

    return response.data.data;
  },
};