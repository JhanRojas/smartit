package com.smartit.backend.dto.request;

import jakarta.validation.constraints.NotNull;

public record AiAnalysisReviewRequest(
    @NotNull
    Boolean accepted
) {}