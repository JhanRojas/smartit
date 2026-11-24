package com.smartit.backend.service;

import com.smartit.backend.dto.request.TicketCreateRequest;
import com.smartit.backend.dto.request.TicketUpdateRequest;
import com.smartit.backend.dto.response.TicketResponse;
import com.smartit.backend.entity.*;
import com.smartit.backend.repository.*;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final TicketStatusRepository statusRepository;
    private final PriorityRepository priorityRepository;
    private final TicketHistoryService historyService;
    private final TicketAssignmentRepository assignmentRepository;
    private final TicketAccessService ticketAccessService;

    // Registrar incidencia
    @Transactional
    public TicketResponse create(
        TicketCreateRequest request,
        String reporterEmail) {

        User reporter = userRepository.findByEmail(reporterEmail)
        .filter(User::getActive)
        .orElseThrow(() ->
                new IllegalArgumentException(
                        "Usuario autenticado no encontrado o inactivo"));

        Category category = request.categoryId() == null
                ? null
                : categoryRepository.findById(request.categoryId())
                    .orElseThrow(() ->
                        new IllegalArgumentException("Categoría no encontrada"));

        Priority priority = priorityRepository.findById(request.priorityId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Prioridad no encontrada"));

        TicketStatus status = statusRepository.findByCode("OPEN")
                .orElseThrow(() ->
                        new IllegalStateException("Estado OPEN no configurado"));

        OffsetDateTime now = OffsetDateTime.now();

        Ticket ticket = Ticket.builder()
                .ticketNumber(generateTicketNumber())
                .title(request.title())
                .description(request.description())
                .reporter(reporter)
                .category(category)
                .status(status)
                .priority(priority)
                .createdAt(now)
                .updatedAt(now)
                .build();

        Ticket saved = ticketRepository.save(ticket);

        historyService.registerEvent(
                saved, reporter,
                "CREATED", null, null, "OPEN"
        );

        return toResponse(saved);
    }

    // Listar todas las incidencias
    @Transactional(readOnly = true)
    public List<TicketResponse> findAll() {

        return ticketRepository.findAll(
                Sort.by(Sort.Direction.DESC, "createdAt")
        ).stream()
                .map(this::toResponse)
                .toList();
    }

    // Consultar incidencia por ID
    @Transactional(readOnly = true)
    public TicketResponse findById(Long id, String email) {
    
        validateTicketAccess(id, email);
    
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Incidencia no encontrada"));
    
        return toResponse(ticket);
    }

    // Consultar incidencias de un reportante
    @Transactional(readOnly = true)
    public List<TicketResponse> findByReporter(Long reporterId) {

        return ticketRepository.findByReporterId(reporterId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Actualizar incidencia
    @Transactional
    public TicketResponse update(
            Long id,
            TicketUpdateRequest request,
            String email) {
    
        validateTicketAccess(id, email);
    
        User authenticatedUser = userRepository.findByEmail(email)
                .filter(User::getActive)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario no encontrado o inactivo"));
    
        String role = authenticatedUser.getRole().getCode();
    
        if (!"ADMIN".equals(role) && !"TECH".equals(role)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "No tienes permisos para actualizar tickets");
        }
    
        // El técnico solamente puede cambiar estado y resolución.
        if ("TECH".equals(role) &&
                (request.title() != null ||
                 request.description() != null ||
                 request.categoryId() != null ||
                 request.priorityId() != null)) {
    
            throw new org.springframework.security.access.AccessDeniedException(
                    "El técnico solamente puede actualizar el estado y la resolución");
        }
    
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Incidencia no encontrada"));
    
        if (request.title() != null) {
            ticket.setTitle(request.title());
        }
    
        if (request.description() != null) {
            ticket.setDescription(request.description());
        }
    
        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Categoría no encontrada"));
    
            ticket.setCategory(category);
        }
    
        if (request.statusId() != null) {
            TicketStatus newStatus = statusRepository.findById(request.statusId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Estado no encontrado"));
    
            String oldCode = ticket.getStatus().getCode();
            String newCode = newStatus.getCode();
    
            if (!oldCode.equals(newCode)) {
                ticket.setStatus(newStatus);
    
                historyService.registerEvent(
                        ticket,
                        authenticatedUser,
                        "STATUS_CHANGED",
                        "status",
                        oldCode,
                        newCode
                );
    
                if ("RESOLVED".equals(newCode)) {
                    ticket.setResolvedAt(OffsetDateTime.now());
                }
    
                if ("CLOSED".equals(newCode)) {
                    ticket.setClosedAt(OffsetDateTime.now());
                }
            }
        }
    
        if (request.priorityId() != null) {
            Priority priority = priorityRepository.findById(request.priorityId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Prioridad no encontrada"));
    
            ticket.setPriority(priority);
        }
    
        if (request.resolution() != null) {
            ticket.setResolution(request.resolution());
        }
    
        ticket.setUpdatedAt(OffsetDateTime.now());
    
        return toResponse(ticketRepository.save(ticket));
    }

    // Generar número de incidencia
    private String generateTicketNumber() {

        long nextId = ticketRepository.count() + 1;

        return "INC-%06d".formatted(nextId);
    }

    // Convertir Entity a DTO
    private TicketResponse toResponse(Ticket ticket) {
    
        String assignedTechnicianName = assignmentRepository
                .findByTicketIdAndUnassignedAtIsNull(ticket.getId())
                .map(assignment ->
                        assignment.getTechnician().getFirstName() + " "
                        + assignment.getTechnician().getLastName())
                .orElse(null);
    
        return new TicketResponse(
                ticket.getId(),
                ticket.getTicketNumber(),
                ticket.getTitle(),
                ticket.getDescription(),
    
                ticket.getReporter().getId(),
                ticket.getReporter().getFirstName() + " "
                        + ticket.getReporter().getLastName(),
    
                ticket.getCategory() != null
                        ? ticket.getCategory().getId() : null,
    
                ticket.getCategory() != null
                        ? ticket.getCategory().getName() : null,
    
                ticket.getStatus().getCode(),
                ticket.getStatus().getName(),
    
                ticket.getPriority().getCode(),
                ticket.getPriority().getName(),
    
                assignedTechnicianName,
    
                ticket.getResolution(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> findByTechnician(Long technicianId) {
    
        return assignmentRepository
                .findByTechnicianIdAndUnassignedAtIsNull(technicianId)
                .stream()
                .map(TicketAssignment::getTicket)
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> findMyTickets(String email) {
    
        User user = userRepository.findByEmail(email)
                .filter(User::getActive)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Usuario no encontrado o inactivo"));
    
        String role = user.getRole().getCode();
    
        if ("ADMIN".equals(role)) {
            return findAll();
        }
    
        if ("TECH".equals(role)) {
            return findByTechnician(user.getId());
        }
    
        return findByReporter(user.getId());
    }


    @Transactional(readOnly = true)
    public void validateTicketAccess(Long ticketId, String email) {
        ticketAccessService.validateTicketAccess(ticketId, email);
    }

}