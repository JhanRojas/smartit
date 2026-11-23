package com.smartit.backend.dto.response;

import java.time.OffsetDateTime;

public record TicketRecentResponse(
        Long id,
        String ticketNumber,
        String title,
        String priority,
        String status,
        String reporterName,
        OffsetDateTime createdAt
) {}