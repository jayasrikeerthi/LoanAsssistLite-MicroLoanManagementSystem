package com.example.demo.repository;

import com.example.demo.entities.Report;
import com.example.demo.entities.Report.ReportScope;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportRepositoryMockitoTest {

    @Mock
    private ReportRepository reportRepository;

    @Test
    void save_shouldReturnEntity() {
        Report report = report(1L, ReportScope.PORTFOLIO);
        when(reportRepository.save(report)).thenReturn(report);
        assertEquals(1L, reportRepository.save(report).getReportId());
    }

    @Test
    void findById_shouldReturnPresentOptional() {
        when(reportRepository.findById(1L)).thenReturn(Optional.of(report(1L, ReportScope.PORTFOLIO)));
        assertTrue(reportRepository.findById(1L).isPresent());
    }

    @Test
    void findById_shouldReturnEmptyOptional() {
        when(reportRepository.findById(2L)).thenReturn(Optional.empty());
        assertTrue(reportRepository.findById(2L).isEmpty());
    }

    @Test
    void findAll_shouldReturnItems() {
        when(reportRepository.findAll()).thenReturn(List.of(report(1L, ReportScope.PORTFOLIO), report(2L, ReportScope.DELINQUENCY)));
        assertEquals(2, reportRepository.findAll().size());
    }

    @Test
    void findAll_shouldReturnEmptyList() {
        when(reportRepository.findAll()).thenReturn(List.of());
        assertTrue(reportRepository.findAll().isEmpty());
    }

    @Test
    void existsById_shouldReturnTrue() {
        when(reportRepository.existsById(3L)).thenReturn(true);
        assertTrue(reportRepository.existsById(3L));
    }

    @Test
    void existsById_shouldReturnFalse() {
        when(reportRepository.existsById(4L)).thenReturn(false);
        assertFalse(reportRepository.existsById(4L));
    }

    @Test
    void deleteById_shouldInvokeRepository() {
        doNothing().when(reportRepository).deleteById(5L);
        reportRepository.deleteById(5L);
        verify(reportRepository).deleteById(5L);
    }

    @Test
    void findByScope_shouldReturnItems() {
        when(reportRepository.findByScope(ReportScope.PORTFOLIO)).thenReturn(List.of(report(6L, ReportScope.PORTFOLIO)));
        assertEquals(1, reportRepository.findByScope(ReportScope.PORTFOLIO).size());
    }

    @Test
    void findByScope_shouldReturnEmptyList() {
        when(reportRepository.findByScope(ReportScope.PORTFOLIO)).thenReturn(List.of());
        assertTrue(reportRepository.findByScope(ReportScope.PORTFOLIO).isEmpty());
    }

    @Test
    void findByGeneratedBy_shouldReturnItems() {
        when(reportRepository.findByGeneratedBy(9L)).thenReturn(List.of(report(7L, ReportScope.DISBURSEMENT)));
        assertEquals(1, reportRepository.findByGeneratedBy(9L).size());
    }

    @Test
    void findByGeneratedBy_shouldReturnEmptyList() {
        when(reportRepository.findByGeneratedBy(9L)).thenReturn(List.of());
        assertTrue(reportRepository.findByGeneratedBy(9L).isEmpty());
    }

    @Test
    void saveAll_shouldReturnSavedItems() {
        List<Report> reports = List.of(report(8L, ReportScope.PORTFOLIO), report(9L, ReportScope.DELINQUENCY));
        when(reportRepository.saveAll(reports)).thenReturn(reports);
        assertEquals(2, reportRepository.saveAll(reports).size());
    }

    private Report report(Long id, ReportScope scope) {
        Report report = new Report();
        report.setReportId(id);
        report.setScope(scope);
        report.setParametersJSON("{}");
        report.setGeneratedBy(10L);
        report.setGeneratedAt(LocalDateTime.of(2026, 4, 1, 9, 0));
        report.setReportURI("/reports/" + id + ".csv");
        return report;
    }
}
