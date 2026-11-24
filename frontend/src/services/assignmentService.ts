import api from "./api";

export interface TicketAssignment {
  id: number;
  ticketId: number;
  ticketNumber: string;
  technicianId: number;
  technicianName: string;
  assignedBy: number;
  assignedAt: string;
  unassignedAt: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const assignmentService = {
  async getCurrentAssignment(
    ticketId: number
  ): Promise<TicketAssignment> {
    const response = await api.get<ApiResponse<TicketAssignment>>(
      `/tickets/${ticketId}/assignments/current`
    );

    return response.data.data;
  },

  async assignTechnician(
    ticketId: number,
    technicianId: number
  ): Promise<TicketAssignment> {
    const response = await api.post<ApiResponse<TicketAssignment>>(
      `/tickets/${ticketId}/assignments`,
      { technicianId }
    );

    return response.data.data;
  },
};