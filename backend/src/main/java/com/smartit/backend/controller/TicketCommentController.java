package com.smartit.backend.controller;

import com.smartit.backend.dto.request.TicketCommentRequest;
import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.dto.response.TicketCommentResponse;
import com.smartit.backend.service.TicketCommentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tickets/{ticketId}/comments")
@RequiredArgsConstructor
public class TicketCommentController {

    private final TicketCommentService commentService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','TECH','USER')")
    public ResponseEntity<ApiResponse<TicketCommentResponse>> create(
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketCommentRequest request,
            Authentication authentication) {

        TicketCommentResponse response =
                commentService.create(
                        ticketId,
                        authentication.getName(),
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Comentario registrado correctamente",
                                response
                        )
                );
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TECH','USER')")
    public ResponseEntity<ApiResponse<List<TicketCommentResponse>>> findByTicket(
            @PathVariable Long ticketId,
            Authentication authentication) {

        List<TicketCommentResponse> comments =
                commentService.findByTicket(
                        ticketId,
                        authentication.getName()
                );

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Comentarios obtenidos correctamente",
                        comments
                )
        );
    }
}