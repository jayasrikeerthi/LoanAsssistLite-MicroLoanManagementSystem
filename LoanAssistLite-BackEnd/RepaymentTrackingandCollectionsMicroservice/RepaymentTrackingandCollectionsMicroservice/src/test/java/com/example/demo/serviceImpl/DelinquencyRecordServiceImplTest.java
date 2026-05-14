package com.example.demo.serviceImpl;

import com.example.demo.dto.DelinquencyRecordDto;
import com.example.demo.entity.DelinquencyRecord;
import com.example.demo.repository.DelinquencyRecordRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DelinquencyRecordServiceImplTest {

    @Mock
    private DelinquencyRecordRepository repository;

    @InjectMocks
    private DelinquencyRecordServiceImpl service;

    @Test
    void testCreateDelinquencyRecord() {
        DelinquencyRecordDto dto = new DelinquencyRecordDto();
        dto.setLoanID(1L);
        dto.setDaysPastDue(30);
        dto.setStatus("Active");
        dto.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        DelinquencyRecord entity = new DelinquencyRecord();
        entity.setDelinquencyID(1L);
        entity.setLoanID(1L);
        entity.setDaysPastDue(30);
        entity.setStatus("Active");
        entity.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        when(repository.save(any(DelinquencyRecord.class))).thenReturn(entity);

        DelinquencyRecordDto result = service.createDelinquencyRecord(dto);
        assertThat(result).isNotNull();
        assertThat(result.getDelinquencyID()).isEqualTo(1L);
        assertThat(result.getLoanID()).isEqualTo(1L);
    }

    @Test
    void testGetDelinquencyRecordById() {
        DelinquencyRecord entity = new DelinquencyRecord();
        entity.setDelinquencyID(1L);
        entity.setLoanID(1L);
        entity.setDaysPastDue(30);
        entity.setStatus("Active");
        entity.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        when(repository.findById(1L)).thenReturn(Optional.of(entity));

        DelinquencyRecordDto result = service.getDelinquencyRecordById(1L);
        assertThat(result).isNotNull();
        assertThat(result.getDelinquencyID()).isEqualTo(1L);
    }

    @Test
    void testGetDelinquencyRecordsByLoanId() {
        DelinquencyRecord entity = new DelinquencyRecord();
        entity.setDelinquencyID(1L);
        entity.setLoanID(1L);
        entity.setDaysPastDue(30);
        entity.setStatus("Active");
        entity.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        when(repository.findByLoanID(1L)).thenReturn(Arrays.asList(entity));

        List<DelinquencyRecordDto> result = service.getDelinquencyRecordsByLoanId(1L);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getLoanID()).isEqualTo(1L);
    }

    @Test
    void testGetAllDelinquencyRecords() {
        DelinquencyRecord entity = new DelinquencyRecord();
        entity.setDelinquencyID(1L);
        entity.setLoanID(1L);
        entity.setDaysPastDue(30);
        entity.setStatus("Active");
        entity.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        when(repository.findAll()).thenReturn(Arrays.asList(entity));

        List<DelinquencyRecordDto> result = service.getAllDelinquencyRecords();
        assertThat(result).hasSize(1);
    }
}