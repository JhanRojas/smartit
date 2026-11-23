package com.smartit.backend.dto.request;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record TicketUpdateRequest(
    @Size(max = 200, message = "El título no debe superar 200 caracteres")
    String title,

    String description,

    @Positive(message = "El ID de categoría debe ser positivo")
    Long categoryId,

    @Positive(message = "El ID de estado debe ser positivo")
    Long statusId,

    @Positive(message = "El ID de prioridad debe ser positivo")
    Long priorityId,

    String resolution
) {}