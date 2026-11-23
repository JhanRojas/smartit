package com.smartit.backend.dto.response;

import java.time.OffsetDateTime;

public record TicketHistoryResponse(
    Long id,
    Long ticketId,
    Long userId,
    String userName,
    String eventType,
    String fieldName,
    String oldValue,
    String newValue,
    OffsetDateTime createdAt
) {}