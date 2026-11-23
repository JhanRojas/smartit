package com.smartit.backend.controller;

import com.smartit.backend.dto.request.AiAnalysisRequest;
import com.smartit.backend.dto.request.AiAnalysisReviewRequest;
import com.smartit.backend.dto.response.AiAnalysisResponse;
import com.smartit.backend.service.AiAnalysisService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class AiAnalysisController {

    private final AiAnalysisService analysisService;

    public AiAnalysisController(AiAnalysisService analysisService) {
        this.analysisService = analysisService;
    }

    @PostMapping("/api/v1/tickets/{ticketId}/ai-analysis")
    public ResponseEntity<AiAnalysisResponse> create(
            @PathVariable Long ticketId,
            @Valid @RequestBody AiAnalysisRequest request) {

        AiAnalysisResponse response =
                analysisService.create(ticketId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/api/v1/tickets/{ticketId}/ai-analysis")
    public ResponseEntity<List<AiAnalysisResponse>> findByTicket(
            @PathVariable Long ticketId) {

        return ResponseEntity.ok(
                analysisService.findByTicket(ticketId)
        );
    }

    @PatchMapping("/api/v1/ai-analysis/{analysisId}/review")
    public ResponseEntity<AiAnalysisResponse> review(
            @PathVariable Long analysisId,
            @RequestParam Long reviewerId,
            @Valid @RequestBody AiAnalysisReviewRequest request) {

        AiAnalysisResponse response =
                analysisService.review(
                        analysisId,
                        reviewerId,
                        request.accepted()
                );

        return ResponseEntity.ok(response);
    }
}