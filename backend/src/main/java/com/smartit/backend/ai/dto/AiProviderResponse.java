package com.smartit.backend.ai.dto;

import java.math.BigDecimal;

public record AiProviderResponse(
        String suggestedCategory,
        String suggestedPriority,
        BigDecimal confidence,
        String explanation,
        String rawResponse
) {}