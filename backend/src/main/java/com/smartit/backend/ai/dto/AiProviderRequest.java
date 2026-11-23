package com.smartit.backend.ai.dto;

import java.util.List;

public record AiProviderRequest(

        String ticketNumber,
        String title,
        String description,
        String currentCategory,
        String currentPriority,
        List<String> availableCategories,
        List<String> availablePriorities

) {}