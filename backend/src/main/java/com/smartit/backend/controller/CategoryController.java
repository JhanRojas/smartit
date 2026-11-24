package com.smartit.backend.controller;

import com.smartit.backend.dto.response.ApiResponse;
import com.smartit.backend.repository.CategoryRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public record CategoryResponse(
            Long id,
            String name
    ) {}

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TECH', 'USER')")
    public ApiResponse<List<CategoryResponse>> findAll() {

        List<CategoryResponse> categories =
                categoryRepository.findByActiveTrue()
                        .stream()
                        .map(category -> new CategoryResponse(
                                category.getId(),
                                category.getName()
                        ))
                        .toList();

        return ApiResponse.success(
                "Categorías consultadas correctamente",
                categories
        );
    }
}