package com.smartit.backend.dto.response;

public record LoginResponse(
    String token,
    String tokenType,
    Long userId,
    String firstName,
    String lastName,
    String email,
    String role
) {}