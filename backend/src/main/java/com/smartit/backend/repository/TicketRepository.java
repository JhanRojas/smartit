package com.smartit.backend.repository;

import com.smartit.backend.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    Optional<Ticket> findByTicketNumber(String ticketNumber);

    List<Ticket> findByReporterId(Long reporterId);

    List<Ticket> findByStatusCode(String statusCode);

    List<Ticket> findByPriorityCode(String priorityCode);

    @Query("""
                SELECT COUNT(t)
                FROM Ticket t
                WHERE t.status.code = :statusCode
            """)
    Long countByStatusCode(@Param("statusCode") String statusCode);

    @Query("""
                SELECT COUNT(t)
                FROM Ticket t
            """)
    Long countAllTickets();

    @Query("""
                SELECT p.name, COUNT(t)
                FROM Ticket t
                JOIN t.priority p
                GROUP BY p.name, p.sortOrder
                ORDER BY p.sortOrder
            """)
    List<Object[]> countTicketsByPriority();

    @Query("""
                SELECT c.name, COUNT(t)
                FROM Ticket t
                JOIN t.category c
                GROUP BY c.name
                ORDER BY c.name
            """)
    List<Object[]> countTicketsByCategory();


    @Query("""
        SELECT COUNT(t)
        FROM Ticket t
        WHERE (
            :roleCode = 'ADMIN'
            OR (:roleCode = 'USER' AND t.reporter.id = :userId)
            OR (
                :roleCode = 'TECH'
                AND EXISTS (
                    SELECT a.id
                    FROM TicketAssignment a
                    WHERE a.ticket.id = t.id
                    AND a.technician.id = :userId
                    AND a.unassignedAt IS NULL
                )
            )
        )
    """)
    Long countDashboardTickets(
            @Param("roleCode") String roleCode,
            @Param("userId") Long userId);

    @Query("""
        SELECT COUNT(t)
        FROM Ticket t
        WHERE t.status.code = :statusCode
        AND (
            :roleCode = 'ADMIN'
            OR (:roleCode = 'USER' AND t.reporter.id = :userId)
            OR (
                :roleCode = 'TECH'
                AND EXISTS (
                    SELECT a.id
                    FROM TicketAssignment a
                    WHERE a.ticket.id = t.id
                    AND a.technician.id = :userId
                    AND a.unassignedAt IS NULL
                )
            )
        )
    """)
    Long countDashboardTicketsByStatus(
            @Param("statusCode") String statusCode,
            @Param("roleCode") String roleCode,
            @Param("userId") Long userId);

    @Query("""
        SELECT p.name, COUNT(t)
        FROM Ticket t
        JOIN t.priority p
        WHERE (
            :roleCode = 'ADMIN'
            OR (:roleCode = 'USER' AND t.reporter.id = :userId)
            OR (
                :roleCode = 'TECH'
                AND EXISTS (
                    SELECT a.id
                    FROM TicketAssignment a
                    WHERE a.ticket.id = t.id
                    AND a.technician.id = :userId
                    AND a.unassignedAt IS NULL
                )
            )
        )
        GROUP BY p.name, p.sortOrder
        ORDER BY p.sortOrder
    """)
    List<Object[]> countDashboardTicketsByPriority(
            @Param("roleCode") String roleCode,
            @Param("userId") Long userId);

    @Query("""
        SELECT c.name, COUNT(t)
        FROM Ticket t
        JOIN t.category c
        WHERE (
            :roleCode = 'ADMIN'
            OR (:roleCode = 'USER' AND t.reporter.id = :userId)
            OR (
                :roleCode = 'TECH'
                AND EXISTS (
                    SELECT a.id
                    FROM TicketAssignment a
                    WHERE a.ticket.id = t.id
                    AND a.technician.id = :userId
                    AND a.unassignedAt IS NULL
                )
            )
        )
        GROUP BY c.name
        ORDER BY c.name
    """)
    List<Object[]> countDashboardTicketsByCategory(
            @Param("roleCode") String roleCode,
            @Param("userId") Long userId);


    @Query("""
        SELECT t
        FROM Ticket t
        JOIN FETCH t.priority
        JOIN FETCH t.status
        JOIN FETCH t.reporter
        WHERE (
            :roleCode = 'ADMIN'
            OR (:roleCode = 'USER' AND t.reporter.id = :userId)
            OR (
                :roleCode = 'TECH'
                AND EXISTS (
                    SELECT a.id
                    FROM TicketAssignment a
                    WHERE a.ticket.id = t.id
                    AND a.technician.id = :userId
                    AND a.unassignedAt IS NULL
                )
            )
        )
        ORDER BY t.createdAt DESC
    """)
    List<Ticket> findRecentDashboardTickets(
            @Param("roleCode") String roleCode,
            @Param("userId") Long userId,
            org.springframework.data.domain.Pageable pageable);
}