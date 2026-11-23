package com.smartit.backend.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record AiAnalysisResponse(
    Long id,
    Long ticketId,
    String suggestedCategory,
    String suggestedPriority,
    BigDecimal confidence,
    String modelName,
    String explanation,
    Boolean accepted,
    OffsetDateTime createdAt
) {}