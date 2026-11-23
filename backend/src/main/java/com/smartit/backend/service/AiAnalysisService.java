package com.smartit.backend.service;

import com.smartit.backend.dto.response.AiAnalysisResponse;
import com.smartit.backend.entity.*;
import com.smartit.backend.repository.*;
import com.smartit.backend.ai.AiProvider;
import com.smartit.backend.ai.dto.AiProviderRequest;
import com.smartit.backend.ai.dto.AiProviderResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;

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
    private final AiProvider aiProvider;
    private final TicketHistoryService historyService;
    
    @Value("${smartit.ai.groq.model}")
    private String aiModel;

    @Transactional
    public AiAnalysisResponse create(Long ticketId) {
    
        // 1. Recuperar el ticket
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Incidencia no encontrada"));
    
        // 2. Obtener categorías activas
        List<Category> categories =
                categoryRepository.findByActiveTrue();
    
        // 3. Obtener prioridades disponibles
        List<Priority> priorities =
                priorityRepository.findAll();
    
        // 4. Construir solicitud para Groq
        AiProviderRequest aiRequest = new AiProviderRequest(
                ticket.getTicketNumber(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getCategory() != null
                        ? ticket.getCategory().getName()
                        : null,
                ticket.getPriority().getName(),
                categories.stream()
                        .map(Category::getName)
                        .toList(),
                priorities.stream()
                        .map(Priority::getName)
                        .toList()
        );
    
        // 5. Ejecutar análisis con Groq
        AiProviderResponse aiResponse =
                aiProvider.analyze(aiRequest);
    
        // 6. Validar categoría sugerida
        Category category = null;
    
        if (aiResponse.suggestedCategory() != null) {
            category = categories.stream()
                    .filter(c -> c.getName().equalsIgnoreCase(
                            aiResponse.suggestedCategory()))
                    .findFirst()
                    .orElseThrow(() ->
                            new IllegalStateException(
                                    "Groq devolvió una categoría no válida"));
        }
    
        // 7. Validar prioridad sugerida
        Priority priority = null;
    
        if (aiResponse.suggestedPriority() != null) {
            priority = priorities.stream()
                    .filter(p -> p.getName().equalsIgnoreCase(
                            aiResponse.suggestedPriority()))
                    .findFirst()
                    .orElseThrow(() ->
                            new IllegalStateException(
                                    "Groq devolvió una prioridad no válida"));
        }
    
        // 8. Guardar análisis
        AiAnalysis analysis = AiAnalysis.builder()
                .ticket(ticket)
                .suggestedCategory(category)
                .suggestedPriority(priority)
                .confidence(aiResponse.confidence())
                .modelName(aiModel)
                .explanation(aiResponse.explanation())
                .rawResponse(aiResponse.rawResponse())
                .createdAt(OffsetDateTime.now())
                .build();
    
        return toResponse(analysisRepository.save(analysis));
    }

    @Transactional
    public AiAnalysisResponse review(
            Long analysisId,
            Long reviewerId,
            Boolean accepted) {
    
        // 1. Validar que se haya enviado una decisión
        if (accepted == null) {
            throw new IllegalArgumentException(
                    "Debe indicar si acepta o rechaza la recomendación");
        }
    
        // 2. Buscar el análisis
        AiAnalysis analysis = analysisRepository.findById(analysisId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Análisis no encontrado"));
    
        // 3. Buscar al usuario que revisa
        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuario revisor no encontrado"));
    
        if (!Boolean.TRUE.equals(reviewer.getActive())) {
            throw new IllegalArgumentException("El usuario está inactivo");
        }
    
        // 4. Validar permisos
        String role = reviewer.getRole().getCode();
    
        if (!"ADMIN".equals(role) && !"TECH".equals(role)) {
            throw new IllegalArgumentException(
                    "Solo ADMIN o TECH pueden revisar análisis");
        }
    
        // 5. Evitar revisiones duplicadas
        if (analysis.getReviewedAt() != null) {
            throw new IllegalStateException(
                    "Este análisis ya fue revisado");
        }
    
        Ticket ticket = analysis.getTicket();
        OffsetDateTime now = OffsetDateTime.now();
    
        // 6. Si se acepta, aplicar las recomendaciones
        if (Boolean.TRUE.equals(accepted)) {
    
            // Actualizar categoría
            Category suggestedCategory = analysis.getSuggestedCategory();
    
            if (suggestedCategory != null) {
    
                String oldCategory = ticket.getCategory() != null
                        ? ticket.getCategory().getName()
                        : null;
    
                String newCategory = suggestedCategory.getName();
    
                if (!newCategory.equals(oldCategory)) {
    
                    ticket.setCategory(suggestedCategory);
    
                    historyService.registerEvent(
                            ticket,
                            reviewer,
                            "AI_CATEGORY_APPLIED",
                            "category",
                            oldCategory,
                            newCategory
                    );
                }
            }
    
            // Actualizar prioridad
            Priority suggestedPriority = analysis.getSuggestedPriority();
    
            if (suggestedPriority != null) {
    
                String oldPriority = ticket.getPriority() != null
                        ? ticket.getPriority().getName()
                        : null;
    
                String newPriority = suggestedPriority.getName();
    
                if (!newPriority.equals(oldPriority)) {
    
                    ticket.setPriority(suggestedPriority);
    
                    historyService.registerEvent(
                            ticket,
                            reviewer,
                            "AI_PRIORITY_APPLIED",
                            "priority",
                            oldPriority,
                            newPriority
                    );
                }
            }
    
            ticket.setUpdatedAt(now);
    
            ticketRepository.save(ticket);
        }
    
        // 7. Registrar la revisión del análisis
        analysis.setReviewedBy(reviewer);
        analysis.setReviewedAt(now);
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