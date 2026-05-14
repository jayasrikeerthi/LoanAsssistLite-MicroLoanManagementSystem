package com.example.demo.repository;

import com.example.demo.entities.KPI;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KpiRepositoryTest {

    @Mock
    private KpiRepository kpiRepository;

    @Test
    void shouldFetchKpiById() {
        KPI kpi = new KPI();
        kpi.setKpiId(1L);
        kpi.setName("Portfolio at Risk");
        kpi.setTarget(5.0);
        kpi.setCurrentValue(4.2);
        kpi.setReportingPeriod("Monthly");

        when(kpiRepository.findById(1L)).thenReturn(Optional.of(kpi));
        Optional<KPI> fetched = kpiRepository.findById(1L);

        assertTrue(fetched.isPresent());
    }
}
