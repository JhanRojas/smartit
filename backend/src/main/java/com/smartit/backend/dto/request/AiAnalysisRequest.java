package com.smartit.backend.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record AiAnalysisRequest(

    @Positive
    Long suggestedCategoryId,

    @Positive
    Long suggestedPriorityId,

    @NotNull
    @DecimalMin("0.0")
    @DecimalMax("1.0")
    BigDecimal confidence,

    @NotBlank
    String modelName,

    String explanation

) {}