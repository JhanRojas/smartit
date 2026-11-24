package com.smartit.backend.controller;

import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.repository.PriorityRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/priorities")
@RequiredArgsConstructor
public class PriorityController {

    private final PriorityRepository priorityRepository;

    public record PriorityResponse(
            Long id,
            String code,
            String name
    ) {}

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECH', 'USER')")
    public ApiResponse<List<PriorityResponse>> findAll() {

        List<PriorityResponse> priorities =
                priorityRepository.findAll(
                        org.springframework.data.domain.Sort
                                .by("sortOrder")
                ).stream()
                        .map(priority -> new PriorityResponse(
                                priority.getId(),
                                priority.getCode(),
                                priority.getName()
                        ))
                        .toList();

        return ApiResponse.success(
                "Prioridades consultadas correctamente",
                priorities
        );
    }
}