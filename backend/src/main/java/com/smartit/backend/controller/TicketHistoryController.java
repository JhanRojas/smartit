package com.smartit.backend.controller;

import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.dto.response.TicketHistoryResponse;
import com.smartit.backend.service.TicketHistoryService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tickets/{ticketId}/history")
@RequiredArgsConstructor
public class TicketHistoryController {

    private final TicketHistoryService historyService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TECH','USER')")
    public ResponseEntity<ApiResponse<List<TicketHistoryResponse>>> findByTicket(
            @PathVariable Long ticketId,
            Authentication authentication) {

        List<TicketHistoryResponse> history =
                historyService.findByTicket(
                        ticketId,
                        authentication.getName()
                );

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Historial obtenido correctamente",
                        history
                )
        );
    }
}