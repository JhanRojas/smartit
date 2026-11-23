package com.smartit.backend.controller;

import com.smartit.backend.dto.request.LoginRequest;
import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.dto.response.LoginResponse;
import com.smartit.backend.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Inicio de sesión exitoso",
                        response
                )
        );
    }
}