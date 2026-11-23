package com.smartit.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record TicketCreateRequest(

    @NotBlank(message = "El título es obligatorio")
    @Size(max = 200, message = "El título no debe superar 200 caracteres")
    String title,

    @NotBlank(message = "La descripción es obligatoria")
    String description,

    @Positive(message = "El ID de categoría debe ser positivo")
    Long categoryId,

    @NotNull(message = "La prioridad es obligatoria")
    @Positive(message = "El ID de prioridad debe ser positivo")
    Long priorityId

) {}