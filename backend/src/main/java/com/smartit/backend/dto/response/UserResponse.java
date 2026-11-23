package com.smartit.backend.dto.response;

import java.time.OffsetDateTime;

public record UserResponse(
    Long id,
    String firstName,
    String lastName,
    String email,
    String role,
    Boolean active,
    OffsetDateTime createdAt
) {}