package com.example.demo.service;

import com.example.demo.dto.KpiDto;
import com.example.demo.entities.KPI;
import com.example.demo.exception.InvalidKpiDataException;
import com.example.demo.repository.KpiRepository;
import com.example.demo.serviceimpl.KpiServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KpiServiceImplTest {

    @Mock
    private KpiRepository kpiRepository;

    @InjectMocks
    private KpiServiceImpl kpiService;

    @Test
    void createKpi_shouldThrowException_whenTargetOrCurrentValueMissing() {
        KpiDto dto = new KpiDto();
        dto.setName("Collection Rate");

        assertThrows(InvalidKpiDataException.class, () -> kpiService.createKpi(dto));
    }

    @Test
    void getKpiStatus_shouldReturnAchieved_whenCurrentValueMeetsTarget() {
        KPI kpi = new KPI();
        kpi.setKpiId(1L);
        kpi.setTarget(80.0);
        kpi.setCurrentValue(85.0);

        when(kpiRepository.findById(1L)).thenReturn(Optional.of(kpi));

        String status = kpiService.getKpiStatus(1L);
        assertEquals("Achieved", status);
    }
}
