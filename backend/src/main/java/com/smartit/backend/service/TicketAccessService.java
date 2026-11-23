package com.smartit.backend.service;

import com.smartit.backend.entity.User;
import com.smartit.backend.repository.TicketAssignmentRepository;
import com.smartit.backend.repository.TicketRepository;
import com.smartit.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TicketAccessService {

    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final TicketAssignmentRepository assignmentRepository;

    @Transactional(readOnly = true)
    public void validateTicketAccess(Long ticketId, String email) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new IllegalArgumentException("Incidencia no encontrada");
        }

        User user = userRepository.findByEmail(email)
                .filter(User::getActive)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario no encontrado o inactivo"
                        )
                );

        String role = user.getRole().getCode();

        // El administrador puede acceder a todas las incidencias.
        if ("ADMIN".equals(role)) {
            return;
        }

        // El técnico solo puede acceder a incidencias asignadas actualmente.
        if ("TECH".equals(role)) {

            boolean assigned = assignmentRepository
                    .findByTicketIdAndUnassignedAtIsNull(ticketId)
                    .filter(assignment ->
                            assignment.getTechnician().getId()
                                    .equals(user.getId())
                    )
                    .isPresent();

            if (!assigned) {
                throw new AccessDeniedException(
                        "No tienes asignado este ticket"
                );
            }

            return;
        }

        // El usuario solo puede acceder a sus propias incidencias.
        if ("USER".equals(role)) {

            boolean owner = ticketRepository.findById(ticketId)
                    .map(ticket ->
                            ticket.getReporter().getId()
                                    .equals(user.getId())
                    )
                    .orElse(false);

            if (!owner) {
                throw new AccessDeniedException(
                        "No puedes acceder a este ticket"
                );
            }

            return;
        }

        throw new AccessDeniedException("Rol sin permisos");
    }
}