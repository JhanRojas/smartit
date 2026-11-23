package com.smartit.backend.service;

import com.smartit.backend.dto.request.TicketCommentRequest;
import com.smartit.backend.dto.response.TicketCommentResponse;
import com.smartit.backend.entity.Ticket;
import com.smartit.backend.entity.TicketComment;
import com.smartit.backend.entity.User;
import com.smartit.backend.repository.TicketCommentRepository;
import com.smartit.backend.repository.TicketRepository;
import com.smartit.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketCommentService {

    private final TicketCommentRepository commentRepository;
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final TicketHistoryService historyService;
    private final TicketAccessService ticketAccessService;

    @Transactional
    public TicketCommentResponse create(
            Long ticketId,
            String email,
            TicketCommentRequest request) {

        ticketAccessService.validateTicketAccess(ticketId, email);

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Incidencia no encontrada"));

        User user = userRepository.findByEmail(email)
                .filter(User::getActive)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuario no encontrado o inactivo"));

        TicketComment comment = TicketComment.builder()
                .ticket(ticket)
                .user(user)
                .content(request.content())
                .createdAt(OffsetDateTime.now())
                .build();

        TicketComment saved = commentRepository.save(comment);

        historyService.registerEvent(
                ticket,
                user,
                "COMMENT_ADDED",
                null,
                null,
                "Comentario registrado"
        );

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TicketCommentResponse> findByTicket(
            Long ticketId,
            String email) {

        ticketAccessService.validateTicketAccess(ticketId, email);

        return commentRepository
                .findByTicketIdOrderByCreatedAtAsc(ticketId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private TicketCommentResponse toResponse(TicketComment comment) {

        User user = comment.getUser();

        return new TicketCommentResponse(
                comment.getId(),
                comment.getTicket().getId(),
                user.getId(),
                user.getFirstName() + " " + user.getLastName(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}