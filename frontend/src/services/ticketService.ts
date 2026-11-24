import api from "./api";

export interface Ticket {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  reporterId: number;
  reporterName: string;
  categoryId: number | null;
  categoryName: string | null;
  statusCode: string;
  statusName: string;
  priorityCode: string;
  priorityName: string;
  assignedTechnicianName: string | null;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  categoryId: number | null;
  priorityId: number;
}

export interface UpdateTicketRequest {
  statusId?: number;
  resolution?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const ticketService = {
  async getTickets(): Promise<Ticket[]> {
    const response = await api.get<ApiResponse<Ticket[]>>("/tickets/my");
    return response.data.data;
  },

  async getTicketById(id: number): Promise<Ticket> {
    const response = await api.get<ApiResponse<Ticket>>(`/tickets/${id}`);
    return response.data.data;
  },

  async createTicket(data: CreateTicketRequest): Promise<Ticket> {
    const response = await api.post<ApiResponse<Ticket>>("/tickets", data);
    return response.data.data;
  },

  async updateTicket(
    id: number,
    data: UpdateTicketRequest
  ): Promise<Ticket> {
    const response = await api.put<ApiResponse<Ticket>>(
      `/tickets/${id}`,
      data
    );

    return response.data.data;
  },
};