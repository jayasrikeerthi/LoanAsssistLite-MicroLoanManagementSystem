package com.example.demo.serviceImpl;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.dto.ExceptionDTO;
import com.example.demo.entities.ExceptionEntity;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ExceptionRepo;

@ExtendWith(MockitoExtension.class)
class ExceptionServiceImplTest {

    @Mock
    private ExceptionRepo repo;

    @InjectMocks
    private ExceptionServiceImpl service;

    private ExceptionEntity entity;
    private ExceptionDTO dto;

    @BeforeEach
    void setUp() {
        entity = new ExceptionEntity();
        entity.setExceptionId(1L);
        entity.setExceptionCode("ERR_001");
        entity.setExceptionMessage("Something went wrong");
        entity.setSourceService("DECISION-SERVICE");
        entity.setCreatedAt(LocalDateTime.of(2024, 1, 10, 10, 0));

        dto = new ExceptionDTO();
        dto.setExceptionCode("ERR_001");
        dto.setExceptionMessage("Something went wrong");
        dto.setSourceService("DECISION-SERVICE");
    }

    /* ==================== CREATE ==================== */

    // Test 1
    @Test
    void createException_success_returnsMappedDTO() {
        when(repo.save(any(ExceptionEntity.class))).thenReturn(entity);
        ExceptionDTO result = service.createException(dto);
        assertThat(result.getExceptionId()).isEqualTo(1L);
        assertThat(result.getExceptionCode()).isEqualTo("ERR_001");
    }

    // Test 2
    @Test
    void createException_setsCreatedAtServerSide_notFromClient() {
        ArgumentCaptor<ExceptionEntity> captor =
                ArgumentCaptor.forClass(ExceptionEntity.class);
        when(repo.save(captor.capture())).thenReturn(entity);
        service.createException(dto);
        assertThat(captor.getValue().getCreatedAt()).isNotNull();
        assertThat(captor.getValue().getCreatedAt())
                .isBeforeOrEqualTo(LocalDateTime.now());
    }

    // Test 3
    @Test
    void createException_returnsCorrectFields() {
        when(repo.save(any(ExceptionEntity.class))).thenReturn(entity);
        ExceptionDTO result = service.createException(dto);
        assertThat(result.getExceptionMessage()).isEqualTo("Something went wrong");
        assertThat(result.getSourceService()).isEqualTo("DECISION-SERVICE");
    }

    /* ==================== GET BY ID ==================== */

    // Test 4
    @Test
    void getExceptionById_success_returnsDTO() {
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        ExceptionDTO result = service.getExceptionById(1L);
        assertThat(result.getExceptionId()).isEqualTo(1L);
    }

    // Test 5
    @Test
    void getExceptionById_notFound_throwsResourceNotFoundException() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.getExceptionById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    // Test 6
    @Test
    void getExceptionById_returnsCorrectDTO() {
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        ExceptionDTO result = service.getExceptionById(1L);
        assertThat(result.getExceptionCode()).isEqualTo("ERR_001");
        assertThat(result.getCreatedAt()).isEqualTo(entity.getCreatedAt());
    }

    /* ==================== GET ALL ==================== */

    // Test 7
    @Test
    void getAllExceptions_returnsList() {
        ExceptionEntity e2 = new ExceptionEntity();
        e2.setExceptionId(2L);
        e2.setExceptionCode("ERR_002");
        when(repo.findAll()).thenReturn(Arrays.asList(entity, e2));
        List<ExceptionDTO> result = service.getAllExceptions();
        assertThat(result).hasSize(2);
    }

    // Test 8
    @Test
    void getAllExceptions_emptyList_returnsEmptyList() {
        when(repo.findAll()).thenReturn(Collections.emptyList());
        assertThat(service.getAllExceptions()).isEmpty();
    }

    // Test 9
    @Test
    void getAllExceptions_returnsCorrectSize() {
        when(repo.findAll()).thenReturn(Collections.singletonList(entity));
        assertThat(service.getAllExceptions()).hasSize(1);
    }

    /* ==================== UPDATE ==================== */

    // Test 10
    @Test
    void updateException_success_returnsUpdatedDTO() {
        ExceptionDTO updateDto = new ExceptionDTO();
        updateDto.setExceptionCode("ERR_002");
        updateDto.setExceptionMessage("Updated message");
        updateDto.setSourceService("UNDERWRITING-SERVICE");

        ExceptionEntity updated = new ExceptionEntity();
        updated.setExceptionId(1L);
        updated.setExceptionCode("ERR_002");
        updated.setExceptionMessage("Updated message");
        updated.setSourceService("UNDERWRITING-SERVICE");
        updated.setCreatedAt(entity.getCreatedAt());

        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        when(repo.save(any(ExceptionEntity.class))).thenReturn(updated);
        ExceptionDTO result = service.updateException(1L, updateDto);
        assertThat(result.getExceptionCode()).isEqualTo("ERR_002");
    }

    // Test 11
    @Test
    void updateException_notFound_throwsResourceNotFoundException() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.updateException(99L, dto))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    // Test 12
    @Test
    void updateException_updatesAllFields() {
        ExceptionDTO updateDto = new ExceptionDTO();
        updateDto.setExceptionCode("UPDATED_CODE");
        updateDto.setExceptionMessage("New message");
        updateDto.setSourceService("NEW-SERVICE");

        ArgumentCaptor<ExceptionEntity> captor =
                ArgumentCaptor.forClass(ExceptionEntity.class);
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        when(repo.save(captor.capture())).thenReturn(entity);

        service.updateException(1L, updateDto);

        assertThat(captor.getValue().getExceptionCode()).isEqualTo("UPDATED_CODE");
        assertThat(captor.getValue().getExceptionMessage()).isEqualTo("New message");
        assertThat(captor.getValue().getSourceService()).isEqualTo("NEW-SERVICE");
    }

    // Test 13
    @Test
    void updateException_doesNotUpdateCreatedAt() {
        LocalDateTime originalCreatedAt = entity.getCreatedAt();
        ArgumentCaptor<ExceptionEntity> captor =
                ArgumentCaptor.forClass(ExceptionEntity.class);
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        when(repo.save(captor.capture())).thenReturn(entity);

        service.updateException(1L, dto);

        assertThat(captor.getValue().getCreatedAt()).isEqualTo(originalCreatedAt);
    }

    /* ==================== DELETE ==================== */

    // Test 14
    @Test
    void deleteException_success_callsRepoDelete() {
        when(repo.findById(1L)).thenReturn(Optional.of(entity));
        service.deleteException(1L);
        verify(repo).delete(entity);
    }

    // Test 15
    @Test
    void deleteException_notFound_throwsResourceNotFoundException() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.deleteException(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }
}
