package com.example.demo.entities;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.time.LocalDateTime;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ReportEntityBulkTest {

    static IntStream indices() {
        return IntStream.rangeClosed(1, 35);
    }

    @ParameterizedTest(name = "Report entity case #{0}")
    @MethodSource("indices")
    void reportEntity_shouldStoreAndReturnAllFields(int i) {
        Report report = new Report();
        report.setReportId((long) i);
        report.setScope(i % 2 == 0 ? Report.ReportScope.PORTFOLIO : Report.ReportScope.DELINQUENCY);
        report.setParametersJSON("{\"case\":" + i + "}");
        report.setGeneratedBy(1000L + i);
        report.setGeneratedAt(LocalDateTime.of(2026, 1, 1, 10, 0).plusDays(i));
        report.setReportURI("/reports/" + i + ".csv");

        assertEquals((long) i, report.getReportId());
        assertEquals(i % 2 == 0 ? Report.ReportScope.PORTFOLIO : Report.ReportScope.DELINQUENCY, report.getScope());
        assertEquals("{\"case\":" + i + "}", report.getParametersJSON());
        assertEquals(1000L + i, report.getGeneratedBy());
        assertEquals(LocalDateTime.of(2026, 1, 1, 10, 0).plusDays(i), report.getGeneratedAt());
        assertEquals("/reports/" + i + ".csv", report.getReportURI());
    }
}
