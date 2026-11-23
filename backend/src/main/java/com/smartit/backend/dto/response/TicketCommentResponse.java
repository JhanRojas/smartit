package com.smartit.backend.dto.response;

import java.time.OffsetDateTime;

public record TicketCommentResponse(
    Long id,
    Long ticketId,
    Long userId,
    String userName,
    String content,
    OffsetDateTime createdAt
) {}