package com.example.demo.scheduler;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.example.demo.client.ServiceDataClient;
import com.example.demo.entities.KPI;
import com.example.demo.repository.KpiRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * Calculates KPI current values from live backend data and keeps KPI rows synchronized
 * with report scope + reportingPeriod (+ optional report filters in parametersJSON).
 */
@Service
public class KpiCalculationService {

    @Autowired
    private KpiRepository kpiRepository;

    @Autowired
    private ServiceDataClient dataClient;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /** Weekly refresh – every Monday midnight */
    @Scheduled(cron = "0 0 0 * * MON")
    public void weeklyRefresh() {
        refreshAll();
    }

    /** Can also be called on-demand (e.g., after report generation) */
    public void refreshAll() {
        List<KPI> allKpis = kpiRepository.findAll();
        if (allKpis.isEmpty()) return;
        String period = currentWeekPeriod();
        Metrics metrics = buildMetrics(period, null);
        for (KPI kpi : allKpis) {
            updateKpiFromMetrics(kpi, metrics, period);
        }
        kpiRepository.saveAll(allKpis);
    }

    /** Refresh only KPIs matching a specific scope (called when a report for that scope is generated) */
    public void refreshByScope(String scope) {
        refreshByScope(scope, currentWeekPeriod());
    }

    /** Refresh KPIs matching a specific scope + reporting period (used by report generation) */
    public void refreshByScope(String scope, String reportingPeriod) {
        refreshByScope(scope, reportingPeriod, null);
    }

    /** Refresh KPIs matching a specific scope + reporting period + report filters */
    public void refreshByScope(String scope, String reportingPeriod, String parametersJson) {
        if (scope == null || scope.isBlank()) return;

        String normalizedScope = scope.toUpperCase();
        String period = resolvePeriod(reportingPeriod, parametersJson);

        List<KPI> kpis = kpiRepository.findByScopeIgnoreCaseAndReportingPeriod(normalizedScope, period);
        if (kpis.isEmpty()) {
            KPI created = createDefaultScopedKpi(normalizedScope, period);
            kpis = List.of(created);
        }

        Metrics metrics = buildMetrics(period, parametersJson);

        for (KPI kpi : kpis) {
            updateKpiFromMetrics(kpi, metrics, period);
        }
        kpiRepository.saveAll(kpis);
    }

    // ---- Helpers ----

    private String resolvePeriod(String reportingPeriod, String parametersJson) {
        if (reportingPeriod != null && !reportingPeriod.isBlank()) {
            return reportingPeriod;
        }
        Map<String, Object> params = parseParameters(parametersJson);
        Object fromParams = firstNonNull(params.get("period"), params.get("Period"), params.get("reportingPeriod"));
        if (fromParams != null && !String.valueOf(fromParams).isBlank()) {
            return String.valueOf(fromParams).trim();
        }
        return currentWeekPeriod();
    }

    private Metrics buildMetrics(String reportingPeriod, String parametersJson) {
        Map<String, Object> params = parseParameters(parametersJson);
        FilterContext filter = buildFilterContext(reportingPeriod, params);

        List<Map<String, Object>> loans = filterRecords(dataClient.getLoans(), filter, "createdAt", "loanDate", "approvedDate", "disbursedDate");
        List<Map<String, Object>> applications = filterRecords(dataClient.getApplications(), filter, "createdAt", "submittedAt", "applicationDate");
        List<Map<String, Object>> disbursements = filterRecords(dataClient.getDisbursements(), filter, "createdAt", "disbursedDate", "date");
        List<Map<String, Object>> payments = filterRecords(dataClient.getPayments(), filter, "createdAt", "paidDate", "paymentDate", "date");
        List<Map<String, Object>> scheduleEntries = filterRecords(dataClient.getScheduleEntries(), filter, "createdAt", "dueDate", "date");
        List<Map<String, Object>> delinquencies = filterRecords(dataClient.getDelinquencies(), filter, "createdAt", "recordedAt", "date");
        List<Map<String, Object>> collectionActions = filterRecords(dataClient.getCollectionActions(), filter, "createdAt", "actionDate", "date");

        long activeLoans = countActiveLoans(loans);
        double totalPortfolioValue = sumField(filterActiveLoans(loans), "principal", "loanAmount", "amount");
        long pendingApplications = countByStatus(applications, "PENDING", "SUBMITTED", "DRAFT");

        long overdueLoans = countPastDue(delinquencies, 0.0);
        double overdueAmount = sumField(delinquencies, "outstandingAmount", "overdueAmount", "outstandingBalance");
        double parOutstanding = sumOutstandingPastDueOver(delinquencies, 30.0);
        double loanPrincipal = sumField(loans, "principal", "loanAmount", "amount");
        double parRatio = loanPrincipal > 0 ? (parOutstanding / loanPrincipal) * 100.0 : 0.0;

        double totalDisbursed = sumField(disbursements, "amount", "disbursementAmount");
        double totalCollected = sumField(payments, "amount", "paymentAmount", "collectedAmount");
        double totalScheduleDue = sumField(scheduleEntries, "totalDue", "amountDue", "dueAmount");
        double repaymentRate = totalScheduleDue > 0 ? (totalCollected / totalScheduleDue) * 100.0 : 0.0;

        double collectionEffectiveness = collectionActions.isEmpty()
                ? 0.0
                : (countRecoveredActions(collectionActions) * 100.0) / collectionActions.size();

        Map<String, Double> disbursementByMonth = sumByMonth(disbursements, "createdAt", "disbursedDate", "date", "amount", "disbursementAmount");
        String currentMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
        String previousMonth = LocalDate.now().minusMonths(1).format(DateTimeFormatter.ofPattern("yyyy-MM"));
        double currentMonthDisbursement = disbursementByMonth.getOrDefault(currentMonth, 0.0);
        double previousMonthDisbursement = disbursementByMonth.getOrDefault(previousMonth, 0.0);
        double salesGrowth = previousMonthDisbursement > 0
                ? (currentMonthDisbursement / previousMonthDisbursement) * 100.0
                : (currentMonthDisbursement > 0 ? 100.0 : 0.0);

        double cashflowSummary = totalCollected - totalDisbursed;

        Metrics metrics = new Metrics();
        metrics.activeLoans = activeLoans;
        metrics.totalPortfolioValue = totalPortfolioValue;
        metrics.repaymentRate = repaymentRate;
        metrics.pendingApplications = pendingApplications;
        metrics.overdueLoans = overdueLoans;
        metrics.overdueAmount = overdueAmount;
        metrics.parRatio = parRatio;
        metrics.collectionEffectiveness = collectionEffectiveness;
        metrics.totalDisbursed = totalDisbursed;
        metrics.salesGrowth = salesGrowth;
        metrics.cashflowSummary = cashflowSummary;
        return metrics;
    }

    private void updateKpiFromMetrics(KPI kpi, Metrics metrics, String period) {
        String scope = kpi.getScope() == null ? "" : kpi.getScope().toUpperCase();
        String name = kpi.getName() == null ? "" : kpi.getName().toLowerCase();
        double value = selectValueByScopeAndName(scope, name, metrics, kpi.getCurrentValue());

        kpi.setCurrentValue(round2(value));
        kpi.setLastUpdatedAt(LocalDateTime.now());
        kpi.setReportingPeriod(period);
    }

    private double selectValueByScopeAndName(String scope, String kpiName, Metrics m, Double fallback) {
        return switch (scope) {
            case "PORTFOLIO" -> {
                if (kpiName.contains("active")) yield m.activeLoans;
                if (kpiName.contains("repayment")) yield m.repaymentRate;
                if (kpiName.contains("pending")) yield m.pendingApplications;
                yield m.totalPortfolioValue;
            }
            case "DELINQUENCY" -> {
                if (kpiName.contains("overdue") && kpiName.contains("amount")) yield m.overdueAmount;
                if (kpiName.contains("overdue")) yield m.overdueLoans;
                if (kpiName.contains("effectiveness")) yield m.collectionEffectiveness;
                yield m.parRatio;
            }
            case "DISBURSEMENT" -> {
                if (kpiName.contains("growth")) yield m.salesGrowth;
                if (kpiName.contains("cashflow")) yield m.cashflowSummary;
                if (kpiName.contains("collection")) yield m.collectionEffectiveness;
                yield m.totalDisbursed;
            }
            case "COLLECTIONS" -> m.collectionEffectiveness;
            default -> fallback != null ? fallback : 0.0;
        };
    }

    private Map<String, Object> parseParameters(String parametersJson) {
        if (parametersJson == null || parametersJson.isBlank()) return Collections.emptyMap();
        try {
            return objectMapper.readValue(parametersJson, new TypeReference<>() {});
        } catch (Exception ignored) {
            return Collections.emptyMap();
        }
    }

    private FilterContext buildFilterContext(String reportingPeriod, Map<String, Object> params) {
        FilterContext ctx = new FilterContext();
        ctx.branch = normalizeString(firstNonNull(params.get("branch"), params.get("branchCode"), params.get("branchId")));
        ctx.product = normalizeString(firstNonNull(params.get("product"), params.get("productCode"), params.get("productId")));
        ctx.fromDate = parseDate(firstNonNull(params.get("fromDate"), params.get("startDate"), params.get("dateFrom")));
        ctx.toDate = parseDate(firstNonNull(params.get("toDate"), params.get("endDate"), params.get("dateTo")));
        return ctx;
    }

    private List<Map<String, Object>> filterRecords(List<Map<String, Object>> source, FilterContext filter, String... dateKeys) {
        return source.stream()
                .filter(item -> matchesBranch(item, filter.branch))
                .filter(item -> matchesProduct(item, filter.product))
                .filter(item -> matchesDate(item, filter.fromDate, filter.toDate, dateKeys))
                .toList();
    }

    private boolean matchesBranch(Map<String, Object> item, String branch) {
        if (branch == null || branch.isBlank()) return true;
        String value = normalizeString(firstNonNull(item.get("branch"), item.get("branchCode"), item.get("branchId")));
        return value == null || value.equalsIgnoreCase(branch);
    }

    private boolean matchesProduct(Map<String, Object> item, String product) {
        if (product == null || product.isBlank()) return true;
        String value = normalizeString(firstNonNull(item.get("product"), item.get("productCode"), item.get("productId"), item.get("loanProduct")));
        return value == null || value.equalsIgnoreCase(product);
    }

    private boolean matchesDate(Map<String, Object> item, LocalDate fromDate, LocalDate toDate, String... dateKeys) {
        if (fromDate == null && toDate == null) return true;
        LocalDate value = null;
        for (String key : dateKeys) {
            value = parseDate(item.get(key));
            if (value != null) break;
        }
        if (value == null) return true;
        if (fromDate != null && value.isBefore(fromDate)) return false;
        if (toDate != null && value.isAfter(toDate)) return false;
        return true;
    }

    private String normalizeString(Object value) {
        if (value == null) return null;
        String raw = String.valueOf(value).trim();
        return raw.isBlank() || "ALL".equalsIgnoreCase(raw) ? null : raw;
    }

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

    private Object firstNonNull(Object... values) {
        for (Object value : values) {
            if (value != null && !String.valueOf(value).isBlank()) {
                return value;
            }
        }
        return null;
    }

    private double sumField(List<Map<String, Object>> list, String... fields) {
        if (fields == null || fields.length == 0) return 0.0;
        return list.stream()
                .mapToDouble(m -> {
                    for (String field : fields) {
                        Object v = m.get(field);
                        if (v == null) continue;
                        try {
                            return Double.parseDouble(v.toString());
                        } catch (NumberFormatException ignored) {
                            // try next candidate field
                        }
                    }
                    return 0.0;
                })
                .sum();
    }

    private KPI createDefaultScopedKpi(String scope, String period) {
        KPI kpi = new KPI();
        kpi.setScope(scope);
        kpi.setReportingPeriod(period);
        kpi.setTarget(0.0);
        kpi.setCurrentValue(0.0);
        kpi.setLastUpdatedAt(LocalDateTime.now());

        switch (scope) {
            case "PORTFOLIO" -> {
                kpi.setName("Total Portfolio Value");
                kpi.setDefinition("Sum of principal for active loans");
            }
            case "DISBURSEMENT" -> {
                kpi.setName("Total Disbursed");
                kpi.setDefinition("Total amount disbursed");
            }
            case "DELINQUENCY" -> {
                kpi.setName("PAR Ratio");
                kpi.setDefinition("Portfolio at risk ratio percentage");
            }
            case "COLLECTIONS" -> {
                kpi.setName("Collection Effectiveness");
                kpi.setDefinition("Recovered collection actions percentage");
            }
            default -> {
                kpi.setName(scope + " KPI");
                kpi.setDefinition("Auto-generated scoped KPI");
            }
        }

        return kpiRepository.save(kpi);
    }

    private double round2(double val) {
        return Math.round(val * 100.0) / 100.0;
    }

    private long countActiveLoans(List<Map<String, Object>> loans) {
        return loans.stream().filter(this::isActiveLoan).count();
    }

    private boolean isActiveLoan(Map<String, Object> loan) {
        Object status = loan.get("status");
        if (status == null) return false;
        return "ACTIVE".equalsIgnoreCase(String.valueOf(status));
    }

    private long countPastDue(List<Map<String, Object>> delinquencies, double threshold) {
        return delinquencies.stream().filter(record -> daysPastDue(record) > threshold).count();
    }

    private double sumOutstandingPastDueOver(List<Map<String, Object>> delinquencies, double threshold) {
        return delinquencies.stream()
                .filter(record -> daysPastDue(record) > threshold)
                .mapToDouble(record -> getNumeric(record, "outstandingAmount", "overdueAmount", "outstandingBalance"))
                .sum();
    }

    private double daysPastDue(Map<String, Object> record) {
        Object value = firstNonNull(record.get("daysPastDue"), record.get("delinquencyDays"));
        if (value == null) return 0.0;
        try {
            return Double.parseDouble(String.valueOf(value));
        } catch (NumberFormatException ignored) {
            return 0.0;
        }
    }

    private long countRecoveredActions(List<Map<String, Object>> actions) {
        return actions.stream().filter(this::isRecoveredAction).count();
    }

    private boolean isRecoveredAction(Map<String, Object> action) {
        Object outcome = action.get("outcome");
        if (outcome == null) return false;
        return "RECOVERED".equalsIgnoreCase(String.valueOf(outcome));
    }

    private List<Map<String, Object>> filterActiveLoans(List<Map<String, Object>> loans) {
        return loans.stream().filter(this::isActiveLoan).toList();
    }

    private long countByStatus(List<Map<String, Object>> rows, String... statuses) {
        return rows.stream()
                .map(row -> Objects.toString(row.get("status"), ""))
                .map(String::toUpperCase)
                .filter(status -> {
                    for (String allowed : statuses) {
                        if (allowed.equalsIgnoreCase(status)) return true;
                    }
                    return false;
                })
                .count();
    }

    private double getNumeric(Map<String, Object> row, String... fields) {
        for (String field : fields) {
            Object value = row.get(field);
            if (value == null) continue;
            try {
                return Double.parseDouble(String.valueOf(value));
            } catch (NumberFormatException ignored) {
                // try next field
            }
        }
        return 0.0;
    }

    private Map<String, Double> sumByMonth(List<Map<String, Object>> rows, String dateField1, String dateField2, String dateField3, String amountField1, String amountField2) {
        Map<String, Double> totals = new HashMap<>();
        for (Map<String, Object> row : rows) {
            Object dateObj = firstNonNull(row.get(dateField1), row.get(dateField2), row.get(dateField3));
            LocalDate date = parseDate(dateObj);
            if (date == null) continue;
            String key = date.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            double amount = getNumeric(row, amountField1, amountField2);
            totals.put(key, totals.getOrDefault(key, 0.0) + amount);
        }
        return totals;
    }

    /** Returns ISO week string e.g. 2026-W17 */
    private String currentWeekPeriod() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("YYYY-'W'ww"));
    }

    private static class FilterContext {
        private String branch;
        private String product;
        private LocalDate fromDate;
        private LocalDate toDate;
    }

    private static class Metrics {
        private double activeLoans;
        private double totalPortfolioValue;
        private double repaymentRate;
        private double pendingApplications;
        private double overdueLoans;
        private double overdueAmount;
        private double parRatio;
        private double collectionEffectiveness;
        private double totalDisbursed;
        private double salesGrowth;
        private double cashflowSummary;
    }
}
