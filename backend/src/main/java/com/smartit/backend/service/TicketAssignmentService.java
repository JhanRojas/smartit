package com.smartit.backend.service;

import com.smartit.backend.dto.request.TicketAssignmentRequest;
import com.smartit.backend.dto.response.TicketAssignmentResponse;
import com.smartit.backend.entity.*;
import com.smartit.backend.repository.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Service
@RequiredArgsConstructor
public class TicketAssignmentService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final TicketAssignmentRepository assignmentRepository;
    private final TicketHistoryService historyService;
    private final TicketAccessService ticketAccessService;

    @Transactional
    public TicketAssignmentResponse assign(
            Long ticketId,
            TicketAssignmentRequest request,
            String adminEmail) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Incidencia no encontrada"));

        User technician = userRepository.findById(request.technicianId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Técnico no encontrado"));

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("Administrador no encontrado"));

        if (!"TECH".equals(technician.getRole().getCode())) {
            throw new IllegalArgumentException(
                    "El usuario seleccionado no tiene rol TECH");
        }

        if (!"ADMIN".equals(admin.getRole().getCode())) {
            throw new IllegalArgumentException(
                    "El usuario que asigna debe tener rol ADMIN");
        }

        if (!Boolean.TRUE.equals(technician.getActive())) {
            throw new IllegalArgumentException(
                    "El técnico se encuentra inactivo");
        }

        var currentAssignment = assignmentRepository
                .findByTicketIdAndUnassignedAtIsNull(ticketId);

        if (currentAssignment.isPresent()) {

            TicketAssignment previous = currentAssignment.get();

            previous.setUnassignedAt(OffsetDateTime.now());

            assignmentRepository.save(previous);

            historyService.registerEvent(
                    ticket,
                    admin,
                    "REASSIGNED",
                    "technician",
                    previous.getTechnician().getEmail(),
                    technician.getEmail()
            );

        } else {

            historyService.registerEvent(
                    ticket,
                    admin,
                    "ASSIGNED",
                    "technician",
                    null,
                    technician.getEmail()
            );
        }

        TicketAssignment assignment = TicketAssignment.builder()
                .ticket(ticket)
                .technician(technician)
                .assignedBy(admin)
                .assignedAt(OffsetDateTime.now())
                .build();

        TicketAssignment saved = assignmentRepository.save(assignment);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public TicketAssignmentResponse findCurrentAssignment(
            Long ticketId,
            String email) {

        // ADMIN, TECH asignado y USER propietario pueden consultar
        // la asignación de su incidencia.
        ticketAccessService.validateTicketAccess(ticketId, email);

        TicketAssignment assignment = assignmentRepository
                .findByTicketIdAndUnassignedAtIsNull(ticketId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "La incidencia no tiene técnico asignado"));

        return toResponse(assignment);
    }

    private TicketAssignmentResponse toResponse(
            TicketAssignment assignment) {

        User technician = assignment.getTechnician();

        return new TicketAssignmentResponse(
                assignment.getId(),
                assignment.getTicket().getId(),
                assignment.getTicket().getTicketNumber(),
                technician.getId(),
                technician.getFirstName() + " " + technician.getLastName(),
                assignment.getAssignedBy().getId(),
                assignment.getAssignedAt(),
                assignment.getUnassignedAt()
        );
    }
}