package com.smartit.backend.controller;

import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.dto.request.TicketAssignmentRequest;
import com.smartit.backend.dto.response.TicketAssignmentResponse;
import com.smartit.backend.service.TicketAssignmentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/tickets/{ticketId}/assignments")
@RequiredArgsConstructor
public class TicketAssignmentController {

    private final TicketAssignmentService assignmentService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TicketAssignmentResponse>> assign(
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketAssignmentRequest request,
            Authentication authentication) {

        TicketAssignmentResponse response =
                assignmentService.assign(
                        ticketId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Técnico asignado correctamente",
                        response
                ));
    }

    @GetMapping("/current")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECH', 'USER')")
    public ResponseEntity<ApiResponse<TicketAssignmentResponse>> findCurrentAssignment(
            @PathVariable Long ticketId,
            Authentication authentication) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Asignación actual consultada correctamente",
                        assignmentService.findCurrentAssignment(
                                ticketId,
                                authentication.getName()
                        )
                )
        );
    }
}