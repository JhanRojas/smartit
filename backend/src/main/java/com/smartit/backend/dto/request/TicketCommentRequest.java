package com.smartit.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TicketCommentRequest(
    @NotBlank(message = "El comentario no puede estar vacío")
    @Size(max = 5000, message = "El comentario no debe superar 5000 caracteres")
    String content
) {}