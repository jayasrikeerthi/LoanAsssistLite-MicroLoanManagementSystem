package com.example.demo.serviceimpl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.example.demo.dto.ReportDto;
import com.example.demo.client.ServiceDataClient;
import com.example.demo.entities.Report;
import com.example.demo.entities.Report.ReportScope;
import com.example.demo.exception.ReportNotFoundException;
import com.example.demo.exception.InvalidReportDataException;
import com.example.demo.repository.ReportRepository;
import com.example.demo.scheduler.KpiCalculationService;
import com.example.demo.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReportServiceImpl implements ReportService {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private ServiceDataClient dataClient;

    @Autowired
    @Lazy
    private KpiCalculationService kpiCalculationService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public ReportDto createReport(ReportDto dto) {
        if (dto == null || dto.getScope() == null || dto.getGeneratedBy() == null) {
            throw new InvalidReportDataException("Scope and GeneratedBy cannot be null");
        }
        Report report = mapToEntity(dto);
        String periodFromParams = extractReportingPeriod(report.getParametersJSON());
        if ((report.getReportingPeriod() == null || report.getReportingPeriod().isBlank()) && periodFromParams != null) {
            report.setReportingPeriod(periodFromParams);
        }
        // Auto-set reportingPeriod to current week if not provided
        if (report.getReportingPeriod() == null || report.getReportingPeriod().isBlank()) {
            report.setReportingPeriod(currentWeekPeriod());
        }
        if (report.getGeneratedAt() == null) {
            report.setGeneratedAt(LocalDateTime.now());
        }
        Report saved = reportRepository.save(report);
        // Trigger KPI refresh for this scope so KPIs are always current after report generation
        if (saved != null && saved.getScope() != null && kpiCalculationService != null) {
            kpiCalculationService.refreshByScope(saved.getScope().name(), saved.getReportingPeriod(), saved.getParametersJSON());
        }
        return mapToDto(saved);
    }

    @Override
    public ReportDto getReportById(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new ReportNotFoundException("Report not found with id: " + reportId));
        return mapToDto(report);
    }

    @Override
    public List<ReportDto> getAllReports() {
        return reportRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public ReportDto updateReport(Long reportId, ReportDto dto) {
        Report existing = reportRepository.findById(reportId)
                .orElseThrow(() -> new ReportNotFoundException("Report not found with id: " + reportId));

        if (dto.getScope() == null || dto.getGeneratedBy() == null) {
            throw new InvalidReportDataException("Scope and GeneratedBy cannot be null");
        }

        existing.setScope(dto.getScope());
        existing.setParametersJSON(dto.getParametersJSON());
        existing.setGeneratedBy(dto.getGeneratedBy());
        existing.setGeneratedAt(dto.getGeneratedAt());
        existing.setReportURI(dto.getReportURI());
        if (dto.getReportingPeriod() != null) existing.setReportingPeriod(dto.getReportingPeriod());

        Report saved = reportRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    public String deleteReport(Long reportId) {
        if (!reportRepository.existsById(reportId)) {
            throw new ReportNotFoundException("Report not found with id: " + reportId);
        }
        reportRepository.deleteById(reportId);
        return "Report deleted successfully with id: " + reportId;
    }

    @Override
    public List<ReportDto> getReportsByScope(String scope) {
        try {
            ReportScope reportScope = ReportScope.valueOf(scope.toUpperCase());
            return reportRepository.findByScope(reportScope)
                    .stream()
                    .map(this::mapToDto)
                    .collect(Collectors.toList());
        } catch (IllegalArgumentException e) {
            throw new InvalidReportDataException("Invalid scope: " + scope + ". Must be PORTFOLIO, DELINQUENCY, DISBURSEMENT, or COLLECTIONS");
        }
    }

    @Override
    public List<ReportDto> getReportsByUser(Long generatedBy) {
        return reportRepository.findByGeneratedBy(generatedBy)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<ReportDto> getReportsByPeriod(String reportingPeriod) {
        return reportRepository.findByReportingPeriod(reportingPeriod)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // --- Conversion Helpers ---
    private ReportDto mapToDto(Report report) {
        ReportDto dto = new ReportDto();
        dto.setReportId(report.getReportId());
        dto.setScope(report.getScope());
        dto.setParametersJSON(report.getParametersJSON());
        dto.setGeneratedBy(report.getGeneratedBy());
        dto.setGeneratedAt(report.getGeneratedAt());
        dto.setReportURI(report.getReportURI());
        dto.setReportingPeriod(report.getReportingPeriod());
        return dto;
    }

    private Report mapToEntity(ReportDto dto) {
        Report report = new Report();
        report.setReportId(dto.getReportId());
        report.setScope(dto.getScope());
        report.setParametersJSON(dto.getParametersJSON());
        report.setGeneratedBy(dto.getGeneratedBy());
        report.setGeneratedAt(dto.getGeneratedAt());
        report.setReportURI(dto.getReportURI());
        report.setReportingPeriod(dto.getReportingPeriod());
        return report;
    }

    private String currentWeekPeriod() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("YYYY-'W'ww"));
    }

    private String extractReportingPeriod(String parametersJson) {
        Map<String, Object> params = parseParameters(parametersJson);
        Object value = params.get("period");
        if (value == null) value = params.get("Period");
        if (value == null) value = params.get("reportingPeriod");
        if (value == null) return null;
        String safe = String.valueOf(value).trim();
        return safe.isBlank() ? null : safe;
    }

    private Map<String, Object> parseParameters(String parametersJson) {
        if (parametersJson == null || parametersJson.isBlank()) return Collections.emptyMap();
        try {
            return objectMapper.readValue(parametersJson, new TypeReference<>() {});
        } catch (Exception ignored) {
            return Collections.emptyMap();
        }
    }

    @Override
    public List<Map<String, Object>> getLoanDetailsByScope(String scope, String parametersJson) {
        try {
            ReportScope reportScope = ReportScope.valueOf(scope.toUpperCase());

            // Parse parameters for filtering
            Map<String, Object> params = parseParameters(parametersJson);
            String period = extractReportingPeriod(parametersJson);
            if (period == null || period.isBlank()) {
                period = currentWeekPeriod();
            }

            // Build filter context from parameters
            FilterContext filter = buildFilterContext(period, params);

            // Fetch loans from disbursement service
            List<Map<String, Object>> allLoans = dataClient.getLoans();

            // Filter loans based on scope and parameters
            List<Map<String, Object>> filteredLoans = filterLoansByScope(allLoans, reportScope, filter);

            return filteredLoans;

        } catch (IllegalArgumentException e) {
            throw new InvalidReportDataException("Invalid scope: " + scope + ". Must be PORTFOLIO, DELINQUENCY, DISBURSEMENT, or COLLECTIONS");
        }
    }

    // Helper method to filter loans based on report scope
    private List<Map<String, Object>> filterLoansByScope(List<Map<String, Object>> loans, ReportScope scope, FilterContext filter) {
        return loans.stream()
                .filter(loan -> matchesScopeCriteria(loan, scope))
                .filter(loan -> matchesBranch(loan, filter.branch))
                .filter(loan -> matchesProduct(loan, filter.product))
                .filter(loan -> matchesDate(loan, filter.fromDate, filter.toDate, "createdAt", "loanDate", "approvedDate", "disbursedDate"))
                .toList();
    }

    // Helper method to check if loan matches scope criteria
    private boolean matchesScopeCriteria(Map<String, Object> loan, ReportScope scope) {
        String status = normalizeString(loan.get("status"));
        String loanStatus = normalizeString(loan.get("loanStatus"));

        return switch (scope) {
            case PORTFOLIO -> {
                // Include all loans for portfolio overview
                yield true;
            }
            case DELINQUENCY -> {
                // Include overdue/delinquent loans
                yield "OVERDUE".equalsIgnoreCase(status) ||
                      "DELINQUENT".equalsIgnoreCase(status) ||
                      "DEFAULT".equalsIgnoreCase(status);
            }
            case DISBURSEMENT -> {
                // Include disbursed loans
                yield "DISBURSED".equalsIgnoreCase(status) ||
                      "ACTIVE".equalsIgnoreCase(status) ||
                      "disbursed".equalsIgnoreCase(loanStatus);
            }
            case COLLECTIONS -> {
                // Include loans with payments/collections
                yield "ACTIVE".equalsIgnoreCase(status) ||
                      "PARTIALLY_PAID".equalsIgnoreCase(status) ||
                      "CLOSED".equalsIgnoreCase(status);
            }
        };
    }

    // Helper method to match branch filter
    private boolean matchesBranch(Map<String, Object> loan, String branch) {
        if (branch == null || branch.isBlank()) return true;
        String loanBranch = normalizeString(firstNonNull(loan.get("branch"), loan.get("branchCode"), loan.get("branchId")));
        return loanBranch == null || loanBranch.equalsIgnoreCase(branch);
    }

    // Helper method to match product filter
    private boolean matchesProduct(Map<String, Object> loan, String product) {
        if (product == null || product.isBlank()) return true;
        String loanProduct = normalizeString(firstNonNull(loan.get("product"), loan.get("productCode"), loan.get("productId"), loan.get("loanProduct")));
        return loanProduct == null || loanProduct.equalsIgnoreCase(product);
    }

    // Helper method to match date range filter
    private boolean matchesDate(Map<String, Object> loan, LocalDate fromDate, LocalDate toDate, String... dateKeys) {
        if (fromDate == null && toDate == null) return true;
        LocalDate loanDate = null;
        for (String key : dateKeys) {
            loanDate = parseDate(loan.get(key));
            if (loanDate != null) break;
        }
        if (loanDate == null) return true;
        if (fromDate != null && loanDate.isBefore(fromDate)) return false;
        if (toDate != null && loanDate.isAfter(toDate)) return false;
        return true;
    }

    // Helper method to parse date from various formats
    private LocalDate parseDate(Object value) {
        if (value == null) return null;
        String text = String.valueOf(value).trim();
        if (text.isBlank()) return null;
        if (text.length() >= 10) text = text.substring(0, 10);
        try {
            return LocalDate.parse(text);
        } catch (DateTimeParseException ignored) {
            return null;
        }
    }

    // Helper method to get first non-null value
    private Object firstNonNull(Object... values) {
        for (Object value : values) {
            if (value != null && !String.valueOf(value).isBlank()) {
                return value;
            }
        }
        return null;
    }

    // Helper method to normalize string values
    private String normalizeString(Object value) {
        if (value == null) return null;
        String raw = String.valueOf(value).trim();
        return raw.isBlank() || "ALL".equalsIgnoreCase(raw) ? null : raw;
    }

    // Filter context class for organizing filter parameters
    private static class FilterContext {
        String branch;
        String product;
        LocalDate fromDate;
        LocalDate toDate;
    }

    // Helper method to build filter context from parameters
    private FilterContext buildFilterContext(String period, Map<String, Object> params) {
        FilterContext ctx = new FilterContext();
        ctx.branch = normalizeString(firstNonNull(params.get("branch"), params.get("branchCode"), params.get("branchId")));
        ctx.product = normalizeString(firstNonNull(params.get("product"), params.get("productCode"), params.get("productId")));
        ctx.fromDate = parseDate(firstNonNull(params.get("fromDate"), params.get("startDate"), params.get("dateFrom")));
        ctx.toDate = parseDate(firstNonNull(params.get("toDate"), params.get("endDate"), params.get("dateTo")));
        return ctx;
    }
}
