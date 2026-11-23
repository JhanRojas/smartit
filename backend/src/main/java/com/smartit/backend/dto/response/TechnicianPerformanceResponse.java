package com.smartit.backend.dto.response;

public record TechnicianPerformanceResponse(
        Long technicianId,
        String technicianName,
        Long totalAssigned,
        Long openTickets,
        Long inProgressTickets,
        Long pendingTickets,
        Long resolvedTickets,
        Long closedTickets
) {}