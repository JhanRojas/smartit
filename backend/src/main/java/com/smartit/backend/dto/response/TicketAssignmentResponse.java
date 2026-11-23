package com.smartit.backend.dto.response;

import java.time.OffsetDateTime;

public record TicketAssignmentResponse(
    Long id,
    Long ticketId,
    String ticketNumber,
    Long technicianId,
    String technicianName,
    Long assignedBy,
    OffsetDateTime assignedAt,
    OffsetDateTime unassignedAt
) {}