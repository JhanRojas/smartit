package com.smartit.backend.service;

import com.smartit.backend.dto.request.AiAnalysisRequest;
import com.smartit.backend.dto.response.AiAnalysisResponse;
import com.smartit.backend.entity.*;
import com.smartit.backend.repository.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AiAnalysisService {

    private final AiAnalysisRepository analysisRepository;
    private final TicketRepository ticketRepository;
    private final CategoryRepository categoryRepository;
    private final PriorityRepository priorityRepository;
    private final UserRepository userRepository;

    @Transactional
    public AiAnalysisResponse create(
            Long ticketId,
            AiAnalysisRequest request) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Incidencia no encontrada"));

        Category category = request.suggestedCategoryId() == null
                ? null
                : categoryRepository.findById(request.suggestedCategoryId())
                    .orElseThrow(() ->
                        new IllegalArgumentException("Categoría no encontrada"));

        Priority priority = request.suggestedPriorityId() == null
                ? null
                : priorityRepository.findById(request.suggestedPriorityId())
                    .orElseThrow(() ->
                        new IllegalArgumentException("Prioridad no encontrada"));

        AiAnalysis analysis = AiAnalysis.builder()
                .ticket(ticket)
                .suggestedCategory(category)
                .suggestedPriority(priority)
                .confidence(request.confidence())
                .modelName(request.modelName())
                .explanation(request.explanation())
                .createdAt(OffsetDateTime.now())
                .build();

        return toResponse(analysisRepository.save(analysis));
    }

    @Transactional
    public AiAnalysisResponse review(
            Long analysisId,
            Long reviewerId,
            Boolean accepted) {

        AiAnalysis analysis = analysisRepository.findById(analysisId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Análisis no encontrado"));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuario revisor no encontrado"));

        if (!Boolean.TRUE.equals(reviewer.getActive())) {
            throw new IllegalArgumentException("El usuario está inactivo");
        }

        if (!"ADMIN".equals(reviewer.getRole().getCode())
                && !"TECH".equals(reviewer.getRole().getCode())) {
            throw new IllegalArgumentException(
                    "Solo ADMIN o TECH pueden revisar análisis");
        }

        if (analysis.getReviewedAt() != null) {
            throw new IllegalStateException(
                    "Este análisis ya fue revisado");
        }

        analysis.setReviewedBy(reviewer);
        analysis.setReviewedAt(OffsetDateTime.now());
        analysis.setAccepted(accepted);

        return toResponse(analysisRepository.save(analysis));
    }

    @Transactional(readOnly = true)
    public List<AiAnalysisResponse> findByTicket(Long ticketId) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new IllegalArgumentException("Incidencia no encontrada");
        }

        return analysisRepository
                .findByTicketIdOrderByCreatedAtDesc(ticketId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private AiAnalysisResponse toResponse(AiAnalysis analysis) {

        return new AiAnalysisResponse(
                analysis.getId(),
                analysis.getTicket().getId(),

                analysis.getSuggestedCategory() != null
                        ? analysis.getSuggestedCategory().getName() : null,

                analysis.getSuggestedPriority() != null
                        ? analysis.getSuggestedPriority().getName() : null,

                analysis.getConfidence(),
                analysis.getModelName(),
                analysis.getExplanation(),
                analysis.getAccepted(),
                analysis.getCreatedAt()
        );
    }
}