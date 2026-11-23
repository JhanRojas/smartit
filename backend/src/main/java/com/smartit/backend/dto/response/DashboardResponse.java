package com.smartit.backend.dto.response;

import java.util.List;

public record DashboardResponse(
        Long totalTickets,
        Long openTickets,
        Long inProgressTickets,
        Long pendingTickets,
        Long resolvedTickets,
        Long closedTickets,
        List<StatisticItem> ticketsByPriority,
        List<StatisticItem> ticketsByCategory,
        List<TicketRecentResponse> recentTickets,
        List<TechnicianPerformanceResponse> technicianPerformance
) {
    public record StatisticItem(
            String name,
            Long total
    ) {}
}