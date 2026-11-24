package com.smartit.backend.dto.response;

import java.time.OffsetDateTime;

public record TicketResponse(
    Long id,
    String ticketNumber,
    String title,
    String description,

    Long reporterId,
    String reporterName,

    Long categoryId,
    String categoryName,

    String statusCode,
    String statusName,

    String priorityCode,
    String priorityName,

    String assignedTechnicianName,

    String resolution,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {}