package com.smartit.backend.service;

import com.smartit.backend.entity.Ticket;
import com.smartit.backend.entity.TicketHistory;
import com.smartit.backend.entity.User;
import com.smartit.backend.repository.TicketHistoryRepository;
import com.smartit.backend.dto.response.TicketHistoryResponse;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketHistoryService {

    private final TicketHistoryRepository historyRepository;
    private final TicketAccessService ticketAccessService;

    @Transactional
    public void registerEvent(
            Ticket ticket,
            User user,
            String eventType,
            String fieldName,
            String oldValue,
            String newValue) {

        TicketHistory history = TicketHistory.builder()
                .ticket(ticket)
                .user(user)
                .eventType(eventType)
                .fieldName(fieldName)
                .oldValue(oldValue)
                .newValue(newValue)
                .createdAt(OffsetDateTime.now())
                .build();

        historyRepository.save(history);
    }

    @Transactional(readOnly = true)
    public List<TicketHistoryResponse> findByTicket(
            Long ticketId,
            String email) {
    
        ticketAccessService.validateTicketAccess(ticketId, email);
    
        return historyRepository
                .findByTicketIdOrderByCreatedAtDesc(ticketId)
                .stream()
                .map(history -> new TicketHistoryResponse(
                        history.getId(),
                        history.getTicket().getId(),
                        history.getUser() != null
                                ? history.getUser().getId()
                                : null,
                        history.getUser() != null
                                ? history.getUser().getFirstName()
                                        + " " + history.getUser().getLastName()
                                : null,
                        history.getEventType(),
                        history.getFieldName(),
                        history.getOldValue(),
                        history.getNewValue(),
                        history.getCreatedAt()))
                .toList();
    }
}