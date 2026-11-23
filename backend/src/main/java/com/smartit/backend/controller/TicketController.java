package com.smartit.backend.controller;

import com.smartit.backend.dto.request.TicketCreateRequest;
import com.smartit.backend.dto.request.TicketUpdateRequest;
import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.dto.response.TicketResponse;
import com.smartit.backend.service.TicketService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECH', 'USER')")
    public ResponseEntity<ApiResponse<TicketResponse>> create(
            @Valid @RequestBody TicketCreateRequest request) {

        String email = getAuthenticatedEmail();

        TicketResponse response = ticketService.create(request, email);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Ticket creado correctamente",
                        response
                ));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<TicketResponse>>> findAll() {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Tickets consultados correctamente",
                        ticketService.findAll()
                )
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECH', 'USER')")
    public ResponseEntity<ApiResponse<TicketResponse>> findById(
            @PathVariable Long id,
            Authentication authentication) {
    
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Ticket consultado correctamente",
                        ticketService.findById(id, authentication.getName())
                )
        );
    }

   @PutMapping("/{id}")
   @PreAuthorize("hasAnyRole('ADMIN', 'TECH')")
   public ResponseEntity<ApiResponse<TicketResponse>> update(
           @PathVariable Long id,
           @Valid @RequestBody TicketUpdateRequest request,
           Authentication authentication) {
   
       return ResponseEntity.ok(
               ApiResponse.success(
                       "Ticket actualizado correctamente",
                       ticketService.update(id, request, authentication.getName())
               )
       );
   }

    private String getAuthenticatedEmail() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        return authentication.getName();
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECH', 'USER')")
    public ResponseEntity<ApiResponse<List<TicketResponse>>> findMyTickets(
            Authentication authentication) {
    
        String email = authentication.getName();
    
        List<TicketResponse> tickets =
                ticketService.findMyTickets(email);
    
        return ResponseEntity.ok(
                ApiResponse.success(
                        "Mis tickets consultados correctamente",
                        tickets
                )
        );
    }
}