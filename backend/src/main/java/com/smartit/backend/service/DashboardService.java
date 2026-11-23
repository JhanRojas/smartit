package com.smartit.backend.service;

import com.smartit.backend.dto.response.DashboardResponse;
import com.smartit.backend.entity.User;
import com.smartit.backend.repository.TicketRepository;
import com.smartit.backend.repository.UserRepository;
import com.smartit.backend.dto.response.TechnicianPerformanceResponse;
import com.smartit.backend.repository.TicketAssignmentRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.PageRequest;
import com.smartit.backend.entity.Ticket;
import com.smartit.backend.dto.response.TicketRecentResponse;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final TicketAssignmentRepository assignmentRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(String email) {

        User user = userRepository.findByEmail(email)
                .filter(User::getActive)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario no encontrado o inactivo"
                        )
                );

        String roleCode = user.getRole().getCode();

        if (!List.of("ADMIN", "TECH", "USER").contains(roleCode)) {
            throw new AccessDeniedException(
                    "Rol sin permisos para consultar el dashboard"
            );
        }

        Long userId = user.getId();

        Long total = ticketRepository.countDashboardTickets(
                roleCode, userId);

        Long open = countByStatus("OPEN", roleCode, userId);
        Long inProgress = countByStatus("IN_PROGRESS", roleCode, userId);
        Long pending = countByStatus("PENDING", roleCode, userId);
        Long resolved = countByStatus("RESOLVED", roleCode, userId);
        Long closed = countByStatus("CLOSED", roleCode, userId);

        List<DashboardResponse.StatisticItem> priorities =
                ticketRepository.countDashboardTicketsByPriority(
                        roleCode, userId)
                        .stream()
                        .map(row -> new DashboardResponse.StatisticItem(
                                (String) row[0],
                                ((Number) row[1]).longValue()
                        ))
                        .toList();

        List<DashboardResponse.StatisticItem> categories =
                ticketRepository.countDashboardTicketsByCategory(
                        roleCode, userId)
                        .stream()
                        .map(row -> new DashboardResponse.StatisticItem(
                                (String) row[0],
                                ((Number) row[1]).longValue()
                        ))
                        .toList();

        List<TicketRecentResponse> recentTickets =
        ticketRepository.findRecentDashboardTickets(
                roleCode,
                userId,
                PageRequest.of(0, 5)
        )
        .stream()
        .map(ticket -> new TicketRecentResponse(
                ticket.getId(),
                ticket.getTicketNumber(),
                ticket.getTitle(),
                ticket.getPriority().getName(),
                ticket.getStatus().getName(),
                ticket.getReporter().getFirstName()
                        + " " + ticket.getReporter().getLastName(),
                ticket.getCreatedAt()
        ))
        .toList();

        List<TechnicianPerformanceResponse> technicianPerformance =
        List.of();

        if ("ADMIN".equals(roleCode)) {
        
            technicianPerformance = assignmentRepository
                    .getTechnicianPerformance()
                    .stream()
                    .map(row -> new TechnicianPerformanceResponse(
                            ((Number) row[0]).longValue(),
                            row[1] + " " + row[2],
                            ((Number) row[3]).longValue(),
                            ((Number) row[4]).longValue(),
                            ((Number) row[5]).longValue(),
                            ((Number) row[6]).longValue(),
                            ((Number) row[7]).longValue(),
                            ((Number) row[8]).longValue()
                    ))
                    .toList();
        }

        return new DashboardResponse(
        total,
        open,
        inProgress,
        pending,
        resolved,
        closed,
        priorities,
        categories,
        recentTickets,
        technicianPerformance
);
    }

    private Long countByStatus(
            String statusCode,
            String roleCode,
            Long userId) {

        return ticketRepository.countDashboardTicketsByStatus(
                statusCode,
                roleCode,
                userId
        );
    }
}