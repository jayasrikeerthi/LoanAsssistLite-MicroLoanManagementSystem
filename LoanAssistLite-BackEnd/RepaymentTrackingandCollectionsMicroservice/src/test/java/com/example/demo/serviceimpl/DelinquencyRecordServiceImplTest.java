package com.example.demo.serviceimpl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.entity.DelinquencyRecord;
import com.example.demo.enumm.DelinquencyStatus;
import com.example.demo.repository.DelinquencyRecordRepository;
import com.example.demo.serviceImpl.DelinquencyRecordServiceImpl;
import com.example.demo.dto.DelinquencyRecordDto;

@ExtendWith(MockitoExtension.class)
class DelinquencyRecordServiceImplTest {

    @InjectMocks
    private DelinquencyRecordServiceImpl service;

    @Mock
    private DelinquencyRecordRepository repository;

    @Test
    void testGetAllDelinquencyRecords() {

        // ✅ Arrange
        DelinquencyRecord record = new DelinquencyRecord();
        record.setLoanID(1L);
        record.setDaysPastDue(30);
        record.setOutstandingAmount(null);
        record.setStatus(DelinquencyStatus.ACTIVE);
        // ❌ DO NOT set createdAt manually (auto-generated in entity)

        when(repository.findAll()).thenReturn(List.of(record));

        // ✅ Act
        List<DelinquencyRecordDto> result = service.getAllDelinquencyRecords();

        // ✅ Assert
        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).getLoanID());
        assertEquals(30, result.get(0).getDaysPastDue());
        assertEquals(DelinquencyStatus.ACTIVE, result.get(0).getStatus());
    }
}