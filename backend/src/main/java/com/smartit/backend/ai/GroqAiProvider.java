
package com.smartit.backend.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartit.backend.ai.dto.AiProviderRequest;
import com.smartit.backend.ai.dto.AiProviderResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Component
public class GroqAiProvider implements AiProvider {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String model;

    public GroqAiProvider(
            RestClient groqRestClient,
            ObjectMapper objectMapper,
            @Value("${smartit.ai.groq.model}") String model) {

        this.restClient = groqRestClient;
        this.objectMapper = objectMapper;
        this.model = model;
    }

    @Override
    public AiProviderResponse analyze(AiProviderRequest request) {

        String systemPrompt = """
                Eres un asistente especializado en gestión de incidencias
                de soporte técnico TI.

                Tu tarea es analizar incidencias y recomendar una categoría
                y una prioridad adecuadas.

                REGLAS:
                1. Utiliza exclusivamente las categorías y prioridades
                   proporcionadas por el sistema.
                2. No inventes categorías ni prioridades.
                3. Evalúa la gravedad, impacto y urgencia del problema.
                4. La confianza debe ser un valor entre 0 y 1.
                5. Explica brevemente el motivo de tu recomendación.
                6. Devuelve exclusivamente un objeto JSON válido.
                7. Si no puedes determinar una recomendación válida,
                   utiliza null para la categoría o prioridad correspondiente.

                FORMATO DE RESPUESTA:
                {
                  "suggestedCategory": "nombre de categoría",
                  "suggestedPriority": "nombre de prioridad",
                  "confidence": 0.95,
                  "explanation": "Justificación de la recomendación"
                }
                """;

        String userPrompt = """
                Analiza la siguiente incidencia:

                Número: %s
                Título: %s
                Descripción: %s

                Categoría actual: %s
                Prioridad actual: %s

                Categorías disponibles: %s
                Prioridades disponibles: %s
                """.formatted(
                request.ticketNumber(),
                request.title(),
                request.description(),
                request.currentCategory(),
                request.currentPriority(),
                request.availableCategories(),
                request.availablePriorities()
        );

        Map<String, Object> payload = Map.of(
                "model", model,
                "temperature", 0.2,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                        Map.of(
                                "role", "system",
                                "content", systemPrompt
                        ),
                        Map.of(
                                "role", "user",
                                "content", userPrompt
                        )
                )
        );

        try {
            String apiResponse = restClient.post()
            .uri("/chat/completions")
            .contentType(MediaType.APPLICATION_JSON)
            .body(payload)
            .retrieve()
            .body(String.class);

            if (apiResponse == null || apiResponse.isBlank()) {
                throw new IllegalStateException("Groq devolvió una respuesta vacía");
        }

            JsonNode apiResponseNode = objectMapper.readTree(apiResponse);

            JsonNode contentNode = apiResponseNode
            .path("choices")
            .path(0)
            .path("message")
            .path("content");

            if (!contentNode.isTextual()) {
                throw new IllegalStateException(
                        "Groq no devolvió contenido válido");
            }

            String rawResponse = contentNode.asText();

            JsonNode result = objectMapper.readTree(rawResponse);

            String suggestedCategory = getNullableText(
                    result, "suggestedCategory");

            String suggestedPriority = getNullableText(
                    result, "suggestedPriority");

            String explanation = getNullableText(
                    result, "explanation");

            BigDecimal confidence = result.path("confidence")
                    .decimalValue();

            if (confidence.compareTo(BigDecimal.ZERO) < 0
                    || confidence.compareTo(BigDecimal.ONE) > 0) {
                throw new IllegalStateException(
                        "La confianza devuelta está fuera del rango 0 a 1");
            }

            return new AiProviderResponse(
                    suggestedCategory,
                    suggestedPriority,
                    confidence,
                    explanation,
                    rawResponse
            );

        } catch (RestClientException ex) {
            throw new IllegalStateException(
                    "Error al comunicarse con Groq: " + ex.getMessage(),
                    ex
            );

        } catch (com.fasterxml.jackson.core.JsonProcessingException ex) {
            throw new IllegalStateException(
                    "Groq devolvió una respuesta JSON inválida",
                    ex
            );
        }
    }

    private String getNullableText(JsonNode node, String field) {

        JsonNode value = node.get(field);

        if (value == null || value.isNull()) {
            return null;
        }

        return value.isTextual() ? value.asText() : null;
    }
}