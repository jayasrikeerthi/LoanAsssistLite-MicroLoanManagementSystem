package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.ApplicationUnderwritingResponseDTO;
import com.example.demo.dto.UnderwritingChecklistDTO;

public interface UnderwritingChecklistService {

    // CRUD
    UnderwritingChecklistDTO createChecklist(UnderwritingChecklistDTO dto);

    UnderwritingChecklistDTO updateChecklist(Long checklistId, UnderwritingChecklistDTO dto);

    UnderwritingChecklistDTO getChecklistById(Long checklistId);

    List<UnderwritingChecklistDTO> getAllChecklists();

    void deleteChecklist(Long checklistId);

    // ✅ Aggregated – single application
    ApplicationUnderwritingResponseDTO
    getApplicationUnderwritingResponse(Long applicationId);

    // ✅ Aggregated – GET ALL (IMPORTANT)
    List<ApplicationUnderwritingResponseDTO>
    getAllAggregatedUnderwriting();
}