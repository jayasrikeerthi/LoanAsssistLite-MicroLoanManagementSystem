package com.example.demo.entities;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;

class KpiEntityBulkTest {

    static IntStream indices() {
        return IntStream.rangeClosed(1, 35);
    }

    @ParameterizedTest(name = "KPI entity case #{0}")
    @MethodSource("indices")
    void kpiEntity_shouldStoreAndReturnAllFields(int i) {
        KPI kpi = new KPI();
        kpi.setKpiId((long) i);
        kpi.setName("KPI-" + i);
        kpi.setDefinition("Definition-" + i);
        kpi.setTarget(100.0 + i);
        kpi.setCurrentValue(50.0 + i);
        kpi.setReportingPeriod("2026-Q" + ((i % 4) + 1));

        assertEquals((long) i, kpi.getKpiId());
        assertEquals("KPI-" + i, kpi.getName());
        assertEquals("Definition-" + i, kpi.getDefinition());
        assertEquals(100.0 + i, kpi.getTarget());
        assertEquals(50.0 + i, kpi.getCurrentValue());
        assertEquals("2026-Q" + ((i % 4) + 1), kpi.getReportingPeriod());
    }
}
