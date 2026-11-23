package com.smartit.backend.repository;

import com.smartit.backend.entity.AiAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AiAnalysisRepository extends JpaRepository<AiAnalysis, Long> {
    List<AiAnalysis> findByTicketIdOrderByCreatedAtDesc(Long ticketId);
}