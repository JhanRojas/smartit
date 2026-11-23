package com.smartit.backend.controller;

import com.smartit.backend.dto.request.UserCreateRequest;
import com.smartit.backend.dto.request.UserUpdateRequest;
import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.dto.response.UserResponse;
import com.smartit.backend.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> create(
            @Valid @RequestBody UserCreateRequest request) {

        UserResponse response = userService.create(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Usuario registrado correctamente",
                        response
                ));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserResponse>>> findAll() {

        List<UserResponse> users = userService.findAll();

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Usuarios obtenidos correctamente",
                        users
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> findById(
            @PathVariable Long id) {

        UserResponse user = userService.findById(id);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Usuario obtenido correctamente",
                        user
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateRequest request) {

        UserResponse user = userService.update(id, request);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Usuario actualizado correctamente",
                        user
                )
        );
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<ApiResponse<UserResponse>> deactivate(
            @PathVariable Long id) {

        UserResponse user = userService.deactivate(id);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Usuario desactivado correctamente",
                        user
                )
        );
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<ApiResponse<UserResponse>> activate(
            @PathVariable Long id) {

        UserResponse user = userService.activate(id);

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Usuario activado correctamente",
                        user
                )
        );
    }
}