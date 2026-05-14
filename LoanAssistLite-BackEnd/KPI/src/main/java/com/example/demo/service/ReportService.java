package com.example.demo.service;

import com.example.demo.dto.ReportDto;
import java.util.List;
import java.util.Map;

public interface ReportService {
    ReportDto createReport(ReportDto dto);
    ReportDto getReportById(Long reportId);
    List<ReportDto> getAllReports();
    ReportDto updateReport(Long reportId, ReportDto dto);
    String deleteReport(Long reportId);
    List<ReportDto> getReportsByScope(String scope);
    List<ReportDto> getReportsByUser(Long generatedBy);
    List<ReportDto> getReportsByPeriod(String reportingPeriod);
    List<Map<String, Object>> getLoanDetailsByScope(String scope, String parametersJson);
}
