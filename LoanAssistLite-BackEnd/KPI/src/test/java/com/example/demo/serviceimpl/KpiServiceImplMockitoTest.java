package com.example.demo.serviceimpl;

import com.example.demo.dto.KpiDto;
import com.example.demo.entities.KPI;
import com.example.demo.exception.InvalidKpiDataException;
import com.example.demo.exception.KpiNotFoundException;
import com.example.demo.repository.KpiRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KpiServiceImplMockitoTest {

    @Mock
    private KpiRepository kpiRepository;

    @InjectMocks
    private KpiServiceImpl kpiService;

    @Test
    void createKpi_shouldSaveAndReturnDto() {
        when(kpiRepository.save(any(KPI.class))).thenReturn(kpi(1L, 100.0, 80.0));
        assertEquals(1L, kpiService.createKpi(dto(1L, 100.0, 80.0)).getKpiId());
    }

    @Test
    void createKpi_shouldThrowWhenDtoIsNull() {
        assertThrows(InvalidKpiDataException.class, () -> kpiService.createKpi(null));
    }

    @Test
    void createKpi_shouldThrowWhenTargetMissing() {
        KpiDto dto = dto(1L, null, 80.0);
        assertThrows(InvalidKpiDataException.class, () -> kpiService.createKpi(dto));
    }

    @Test
    void createKpi_shouldThrowWhenCurrentValueMissing() {
        KpiDto dto = dto(1L, 100.0, null);
        assertThrows(InvalidKpiDataException.class, () -> kpiService.createKpi(dto));
    }

    @Test
    void getKpiById_shouldReturnDto() {
        when(kpiRepository.findById(2L)).thenReturn(Optional.of(kpi(2L, 100.0, 70.0)));
        assertEquals(2L, kpiService.getKpiById(2L).getKpiId());
    }

    @Test
    void getKpiById_shouldThrowWhenMissing() {
        when(kpiRepository.findById(2L)).thenReturn(Optional.empty());
        assertThrows(KpiNotFoundException.class, () -> kpiService.getKpiById(2L));
    }

    @Test
    void getAllKpis_shouldReturnMappedList() {
        when(kpiRepository.findAll()).thenReturn(List.of(kpi(1L, 100.0, 50.0), kpi(2L, 100.0, 60.0)));
        assertEquals(2, kpiService.getAllKpis().size());
    }

    @Test
    void getAllKpis_shouldReturnEmptyList() {
        when(kpiRepository.findAll()).thenReturn(List.of());
        assertEquals(0, kpiService.getAllKpis().size());
    }

    @Test
    void updateKpi_shouldUpdateAndReturnDto() {
        when(kpiRepository.findById(3L)).thenReturn(Optional.of(kpi(3L, 100.0, 60.0)));
        when(kpiRepository.save(any(KPI.class))).thenReturn(kpi(3L, 150.0, 110.0));
        assertEquals(150.0, kpiService.updateKpi(3L, dto(3L, 150.0, 110.0)).getTarget());
    }

    @Test
    void updateKpi_shouldThrowWhenMissing() {
        when(kpiRepository.findById(3L)).thenReturn(Optional.empty());
        assertThrows(KpiNotFoundException.class, () -> kpiService.updateKpi(3L, dto(3L, 100.0, 80.0)));
    }

    @Test
    void updateKpi_shouldThrowWhenTargetMissing() {
        when(kpiRepository.findById(3L)).thenReturn(Optional.of(kpi(3L, 100.0, 60.0)));
        assertThrows(InvalidKpiDataException.class, () -> kpiService.updateKpi(3L, dto(3L, null, 80.0)));
    }

    @Test
    void updateKpi_shouldThrowWhenCurrentValueMissing() {
        when(kpiRepository.findById(3L)).thenReturn(Optional.of(kpi(3L, 100.0, 60.0)));
        assertThrows(InvalidKpiDataException.class, () -> kpiService.updateKpi(3L, dto(3L, 120.0, null)));
    }

    @Test
    void deleteKpi_shouldDeleteAndReturnMessage() {
        when(kpiRepository.existsById(4L)).thenReturn(true);
        doNothing().when(kpiRepository).deleteById(4L);
        assertEquals("KPI deleted successfully with id: 4", kpiService.deleteKpi(4L));
    }

    @Test
    void deleteKpi_shouldThrowWhenMissing() {
        when(kpiRepository.existsById(4L)).thenReturn(false);
        assertThrows(KpiNotFoundException.class, () -> kpiService.deleteKpi(4L));
    }

    @Test
    void getKpiStatus_shouldReturnAchieved() {
        when(kpiRepository.findById(5L)).thenReturn(Optional.of(kpi(5L, 100.0, 120.0)));
        assertEquals("Achieved", kpiService.getKpiStatus(5L));
    }

    @Test
    void getKpiStatus_shouldReturnUnderperforming() {
        when(kpiRepository.findById(5L)).thenReturn(Optional.of(kpi(5L, 100.0, 80.0)));
        assertEquals("Underperforming", kpiService.getKpiStatus(5L));
    }

    @Test
    void getKpiStatus_shouldThrowWhenMissing() {
        when(kpiRepository.findById(5L)).thenReturn(Optional.empty());
        assertThrows(KpiNotFoundException.class, () -> kpiService.getKpiStatus(5L));
    }

    @Test
    void updateCurrentValue_shouldUpdateAndReturnDto() {
        when(kpiRepository.findById(6L)).thenReturn(Optional.of(kpi(6L, 100.0, 80.0)));
        when(kpiRepository.save(any(KPI.class))).thenReturn(kpi(6L, 100.0, 95.0));
        assertEquals(95.0, kpiService.updateCurrentValue(6L, 95.0).getCurrentValue());
    }

    @Test
    void updateCurrentValue_shouldThrowWhenMissing() {
        when(kpiRepository.findById(6L)).thenReturn(Optional.empty());
        assertThrows(KpiNotFoundException.class, () -> kpiService.updateCurrentValue(6L, 95.0));
    }

    private KPI kpi(Long id, Double target, Double currentValue) {
        KPI kpi = new KPI();
        kpi.setKpiId(id);
        kpi.setName("KPI-" + id);
        kpi.setDefinition("Definition-" + id);
        kpi.setTarget(target);
        kpi.setCurrentValue(currentValue);
        kpi.setReportingPeriod("Monthly");
        return kpi;
    }

    private KpiDto dto(Long id, Double target, Double currentValue) {
        KpiDto dto = new KpiDto();
        dto.setKpiId(id);
        dto.setName("KPI-" + id);
        dto.setDefinition("Definition-" + id);
        dto.setTarget(target);
        dto.setCurrentValue(currentValue);
        dto.setReportingPeriod("Monthly");
        return dto;
    }
}
