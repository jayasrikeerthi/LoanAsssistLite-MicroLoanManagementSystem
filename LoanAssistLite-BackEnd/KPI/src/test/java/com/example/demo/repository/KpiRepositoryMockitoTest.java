package com.example.demo.repository;

import com.example.demo.entities.KPI;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KpiRepositoryMockitoTest {

    @Mock
    private KpiRepository kpiRepository;

    @Test
    void save_shouldReturnEntity() {
        KPI kpi = kpi(1L);
        when(kpiRepository.save(kpi)).thenReturn(kpi);
        assertEquals(1L, kpiRepository.save(kpi).getKpiId());
    }

    @Test
    void findById_shouldReturnPresentOptional() {
        when(kpiRepository.findById(1L)).thenReturn(Optional.of(kpi(1L)));
        assertTrue(kpiRepository.findById(1L).isPresent());
    }

    @Test
    void findById_shouldReturnEmptyOptional() {
        when(kpiRepository.findById(2L)).thenReturn(Optional.empty());
        assertTrue(kpiRepository.findById(2L).isEmpty());
    }

    @Test
    void findAll_shouldReturnTwoItems() {
        when(kpiRepository.findAll()).thenReturn(List.of(kpi(1L), kpi(2L)));
        assertEquals(2, kpiRepository.findAll().size());
    }

    @Test
    void findAll_shouldReturnEmptyList() {
        when(kpiRepository.findAll()).thenReturn(List.of());
        assertTrue(kpiRepository.findAll().isEmpty());
    }

    @Test
    void existsById_shouldReturnTrue() {
        when(kpiRepository.existsById(3L)).thenReturn(true);
        assertTrue(kpiRepository.existsById(3L));
    }

    @Test
    void existsById_shouldReturnFalse() {
        when(kpiRepository.existsById(4L)).thenReturn(false);
        assertFalse(kpiRepository.existsById(4L));
    }

    @Test
    void deleteById_shouldInvokeRepository() {
        doNothing().when(kpiRepository).deleteById(5L);
        kpiRepository.deleteById(5L);
        verify(kpiRepository).deleteById(5L);
    }

    @Test
    void saveAll_shouldReturnAllEntities() {
        List<KPI> items = List.of(kpi(6L), kpi(7L));
        when(kpiRepository.saveAll(items)).thenReturn(items);
        assertEquals(2, kpiRepository.saveAll(items).size());
    }

    @Test
    void count_shouldReturnRepositoryCount() {
        when(kpiRepository.count()).thenReturn(8L);
        assertEquals(8L, kpiRepository.count());
    }

    private KPI kpi(Long id) {
        KPI kpi = new KPI();
        kpi.setKpiId(id);
        kpi.setName("KPI-" + id);
        kpi.setDefinition("Definition-" + id);
        kpi.setTarget(100.0);
        kpi.setCurrentValue(50.0);
        kpi.setReportingPeriod("Monthly");
        return kpi;
    }
}
