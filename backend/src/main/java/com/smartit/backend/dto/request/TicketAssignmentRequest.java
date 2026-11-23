package com.smartit.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record TicketAssignmentRequest(

    @NotNull(message = "El ID del técnico es obligatorio")
    @Positive(message = "El ID del técnico debe ser positivo")
    Long technicianId

) {}