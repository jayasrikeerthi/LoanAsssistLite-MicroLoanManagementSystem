package com.example.demo.serviceimpl;

import com.example.demo.dto.ReportDto;
import com.example.demo.entities.Report;
import com.example.demo.entities.Report.ReportScope;
import com.example.demo.exception.InvalidReportDataException;
import com.example.demo.exception.ReportNotFoundException;
import com.example.demo.repository.ReportRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportServiceImplMockitoTest {

    @Mock
    private ReportRepository reportRepository;

    @InjectMocks
    private ReportServiceImpl reportService;

    @Test
    void createReport_shouldSaveAndReturnDto() {
        when(reportRepository.save(any(Report.class))).thenReturn(report(1L, ReportScope.PORTFOLIO));
        assertEquals(1L, reportService.createReport(dto(1L, ReportScope.PORTFOLIO, 2L)).getReportId());
    }

    @Test
    void createReport_shouldThrowWhenDtoIsNull() {
        assertThrows(InvalidReportDataException.class, () -> reportService.createReport(null));
    }

    @Test
    void createReport_shouldThrowWhenScopeMissing() {
        assertThrows(InvalidReportDataException.class, () -> reportService.createReport(dto(1L, null, 2L)));
    }

    @Test
    void createReport_shouldThrowWhenGeneratedByMissing() {
        assertThrows(InvalidReportDataException.class, () -> reportService.createReport(dto(1L, ReportScope.PORTFOLIO, null)));
    }

    @Test
    void getReportById_shouldReturnDto() {
        when(reportRepository.findById(2L)).thenReturn(Optional.of(report(2L, ReportScope.DELINQUENCY)));
        assertEquals(2L, reportService.getReportById(2L).getReportId());
    }

    @Test
    void getReportById_shouldThrowWhenMissing() {
        when(reportRepository.findById(2L)).thenReturn(Optional.empty());
        assertThrows(ReportNotFoundException.class, () -> reportService.getReportById(2L));
    }

    @Test
    void getAllReports_shouldReturnList() {
        when(reportRepository.findAll()).thenReturn(List.of(report(1L, ReportScope.PORTFOLIO), report(2L, ReportScope.DISBURSEMENT)));
        assertEquals(2, reportService.getAllReports().size());
    }

    @Test
    void getAllReports_shouldReturnEmptyList() {
        when(reportRepository.findAll()).thenReturn(List.of());
        assertEquals(0, reportService.getAllReports().size());
    }

    @Test
    void updateReport_shouldUpdateAndReturnDto() {
        when(reportRepository.findById(3L)).thenReturn(Optional.of(report(3L, ReportScope.PORTFOLIO)));
        when(reportRepository.save(any(Report.class))).thenReturn(report(3L, ReportScope.DELINQUENCY));
        assertEquals(ReportScope.DELINQUENCY, reportService.updateReport(3L, dto(3L, ReportScope.DELINQUENCY, 3L)).getScope());
    }

    @Test
    void updateReport_shouldThrowWhenMissing() {
        when(reportRepository.findById(3L)).thenReturn(Optional.empty());
        assertThrows(ReportNotFoundException.class, () -> reportService.updateReport(3L, dto(3L, ReportScope.DELINQUENCY, 3L)));
    }

    @Test
    void updateReport_shouldThrowWhenScopeMissing() {
        when(reportRepository.findById(3L)).thenReturn(Optional.of(report(3L, ReportScope.PORTFOLIO)));
        assertThrows(InvalidReportDataException.class, () -> reportService.updateReport(3L, dto(3L, null, 3L)));
    }

    @Test
    void updateReport_shouldThrowWhenGeneratedByMissing() {
        when(reportRepository.findById(3L)).thenReturn(Optional.of(report(3L, ReportScope.PORTFOLIO)));
        assertThrows(InvalidReportDataException.class, () -> reportService.updateReport(3L, dto(3L, ReportScope.DELINQUENCY, null)));
    }

    @Test
    void deleteReport_shouldReturnMessage() {
        when(reportRepository.existsById(4L)).thenReturn(true);
        assertEquals("Report deleted successfully with id: 4", reportService.deleteReport(4L));
    }

    @Test
    void deleteReport_shouldThrowWhenMissing() {
        when(reportRepository.existsById(4L)).thenReturn(false);
        assertThrows(ReportNotFoundException.class, () -> reportService.deleteReport(4L));
    }

    @Test
    void getReportsByScope_shouldReturnList() {
        when(reportRepository.findByScope(ReportScope.PORTFOLIO)).thenReturn(List.of(report(5L, ReportScope.PORTFOLIO)));
        assertEquals(1, reportService.getReportsByScope("PORTFOLIO").size());
    }

    @Test
    void getReportsByScope_shouldReturnEmptyList() {
        when(reportRepository.findByScope(ReportScope.PORTFOLIO)).thenReturn(List.of());
        assertEquals(0, reportService.getReportsByScope("PORTFOLIO").size());
    }

    @Test
    void getReportsByUser_shouldReturnList() {
        when(reportRepository.findByGeneratedBy(9L)).thenReturn(List.of(report(6L, ReportScope.DISBURSEMENT)));
        assertEquals(1, reportService.getReportsByUser(9L).size());
    }

    @Test
    void getReportsByUser_shouldReturnEmptyList() {
        when(reportRepository.findByGeneratedBy(9L)).thenReturn(List.of());
        assertEquals(0, reportService.getReportsByUser(9L).size());
    }

    private Report report(Long id, ReportScope scope) {
        Report report = new Report();
        report.setReportId(id);
        report.setScope(scope);
        report.setParametersJSON("{}");
        report.setGeneratedBy(7L);
        report.setGeneratedAt(LocalDateTime.of(2026, 4, 1, 10, 0));
        report.setReportURI("/reports/" + id + ".csv");
        return report;
    }

    private ReportDto dto(Long id, ReportScope scope, Long generatedBy) {
        ReportDto dto = new ReportDto();
        dto.setReportId(id);
        dto.setScope(scope);
        dto.setParametersJSON("{}");
        dto.setGeneratedBy(generatedBy);
        dto.setGeneratedAt(LocalDateTime.of(2026, 4, 1, 10, 0));
        dto.setReportURI("/reports/" + id + ".csv");
        return dto;
    }
}
