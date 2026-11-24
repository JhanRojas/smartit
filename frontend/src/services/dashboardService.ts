import api from "./api";

export interface StatisticItem {
  name: string;
  total: number;
}

export interface RecentTicket {
  id: number;
  ticketNumber: string;
  title: string;
  priority: string;
  status: string;
  reporterName: string;
  createdAt: string;
}

export interface TechnicianPerformance {
  technicianId: number;
  technicianName: string;
  totalAssigned: number;
  openTickets: number;
  inProgressTickets: number;
  pendingTickets: number;
  resolvedTickets: number;
  closedTickets: number;
}

export interface DashboardResponse {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  pendingTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  ticketsByPriority: StatisticItem[];
  ticketsByCategory: StatisticItem[];
  recentTickets: RecentTicket[];
  technicianPerformance: TechnicianPerformance[];
}

export const dashboardService = {
  async getDashboard(): Promise<DashboardResponse> {
    const response = await api.get<DashboardResponse>("/dashboard");
    return response.data;
  },
};