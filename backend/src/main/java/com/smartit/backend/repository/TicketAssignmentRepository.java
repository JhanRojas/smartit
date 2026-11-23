package com.smartit.backend.repository;

import com.smartit.backend.entity.TicketAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TicketAssignmentRepository extends JpaRepository<TicketAssignment, Long> {
    List<TicketAssignment> findByTechnicianId(Long technicianId);

    Optional<TicketAssignment> findByTicketIdAndUnassignedAtIsNull(Long ticketId);

    List<TicketAssignment> findByTechnicianIdAndUnassignedAtIsNull(
        Long technicianId);


    @Query("""
        SELECT
            u.id,
            u.firstName,
            u.lastName,
            COUNT(DISTINCT t.id),
            COUNT(DISTINCT CASE WHEN t.status.code = 'OPEN' THEN t.id END),
            COUNT(DISTINCT CASE WHEN t.status.code = 'IN_PROGRESS' THEN t.id END),
            COUNT(DISTINCT CASE WHEN t.status.code = 'PENDING' THEN t.id END),
            COUNT(DISTINCT CASE WHEN t.status.code = 'RESOLVED' THEN t.id END),
            COUNT(DISTINCT CASE WHEN t.status.code = 'CLOSED' THEN t.id END)
        FROM User u
        LEFT JOIN TicketAssignment a
            ON a.technician.id = u.id
            AND a.unassignedAt IS NULL
        LEFT JOIN a.ticket t
        WHERE u.role.code = 'TECH'
        GROUP BY u.id, u.firstName, u.lastName
        ORDER BY u.firstName, u.lastName
    """)
    List<Object[]> getTechnicianPerformance();
}