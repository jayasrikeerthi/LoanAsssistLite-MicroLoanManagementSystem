package com.example.demo.serviceImpl;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.dto.ApplicationUnderwritingResponseDTO;
import com.example.demo.dto.UnderwritingChecklistDTO;
import com.example.demo.entities.UnderwritingChecklist;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UnderwritingChecklistRepo;

@ExtendWith(MockitoExtension.class)
class UnderwritingChecklistServiceImplTest {

    @Mock
    private UnderwritingChecklistRepo repo;

    @InjectMocks
    private UnderwritingChecklistServiceImpl service;

    private UnderwritingChecklist entity;
    private UnderwritingChecklistDTO dto;

    @BeforeEach
    void setUp() {
        entity = new UnderwritingChecklist();
        entity.setChecklistId(1L);
        entity.setApplicationId(10L);
        entity.setItem("Credit Score Check");
        entity.setStatus("APPROVED");
        entity.setReviewedBy(5L);
        entity.setReviewedAt(LocalDateTime.of(2024, 1, 10, 10, 0));
        entity.setNotes("All clear");

        dto = new UnderwritingChecklistDTO();
        dto.setApplicationId(10L);
        dto.setItem("Credit Score Check");
        dto.setStatus("APPROVED");
        dto.setReviewedBy(5L);
        dto.setReviewedAt(LocalDateTime.of(2024, 1, 10, 10, 0));
        dto.setNotes("All clear");
    }

    /* ================= CREATE ================= */

    @Test
    void createChecklist_success() {
        when(repo.save(any())).thenReturn(entity);
        UnderwritingChecklistDTO result = service.createChecklist(dto);
        assertThat(result.getChecklistId()).isEqualTo(1L);
    }

    @Test
    void createChecklist_setsReviewedAtWhenNull() {
        dto.setReviewedAt(null);
        when(repo.save(any())).thenReturn(entity);
        UnderwritingChecklistDTO result = service.createChecklist(dto);
        assertThat(result.getReviewedAt()).isNotNull();
    }

    /* ================= UPDATE ================= */

    @Test
    void updateChecklist_success() {
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        when(repo.save(any())).thenReturn(entity);
        UnderwritingChecklistDTO result = service.updateChecklist(1L, dto);
        assertThat(result.getItem()).isEqualTo("Credit Score Check");
    }

    @Test
    void updateChecklist_notFound() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.updateChecklist(99L, dto))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    /* ================= GET ================= */

    @Test
    void getChecklistById_success() {
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        UnderwritingChecklistDTO result = service.getChecklistById(1L);
        assertThat(result.getChecklistId()).isEqualTo(1L);
    }

    @Test
    void getAllChecklists_success() {
        when(repo.findAll()).thenReturn(Arrays.asList(entity));
        assertThat(service.getAllChecklists()).hasSize(1);
    }

    /* ================= DELETE ================= */

    @Test
    void deleteChecklist_callsRepo() {
        service.deleteChecklist(1L);
        verify(repo).deleteById(1L);
    }

    /* ================= AGGREGATED ================= */

    @Test
    void getApplicationUnderwritingResponse_success() {
        when(repo.findByApplicationId(10L))
                .thenReturn(Collections.singletonList(entity));

        ApplicationUnderwritingResponseDTO resp =
                service.getApplicationUnderwritingResponse(10L);

        assertThat(resp.getUnderwritingChecklist()).hasSize(1);
        assertThat(resp.getOverallStatus()).isEqualTo("UNDER_REVIEW");
    }
}