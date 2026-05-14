package com.example.demo.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.core.ParameterizedTypeReference;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;

/**
 * Fetches raw data from downstream microservices to calculate KPI current values.
 * All responses are treated as List<Map> since KPI service does not own those DTOs.
 */
@Component
public class ServiceDataClient {

    private final RestClient restClient;

    @Value("${services.disbursement.base-url:http://localhost:2002}")
    private String disbursementBaseUrl;

    @Value("${services.collections.base-url:http://localhost:4689}")
    private String collectionsBaseUrl;

    @Value("${services.applicant.base-url:http://localhost:1236}")
    private String applicantBaseUrl;

    @Value("${services.documents.base-url:http://localhost:8087}")
    private String documentsBaseUrl;

    @Value("${services.identity.base-url:http://localhost:8484}")
    private String identityBaseUrl;

    @Value("${services.notifications.base-url:http://localhost:1111}")
    private String notificationsBaseUrl;

    public ServiceDataClient(RestClient.Builder builder) {
        this.restClient = builder.build();
    }

    public List<Map<String, Object>> getLoans() {
        return fetchListWithFallback(disbursementBaseUrl,
                "/loanAssistLite/loans/all",
                "/LoanAssist/loans",
                "/LoanAssistLite/loans/all");
    }

    public List<Map<String, Object>> getDisbursements() {
        return fetchListWithFallback(disbursementBaseUrl,
                "/LoanAssistLite/disbursements/all",
                "/loanAssistLite/disbursements/all",
                "/LoanAssist/disbursements");
    }

    public List<Map<String, Object>> getPayments() {
        return fetchListWithFallback(collectionsBaseUrl,
                "/api/payments",
                "/LoanAssist/payments");
    }

    public List<Map<String, Object>> getScheduleEntries() {
        return fetchListWithFallback(disbursementBaseUrl,
                "/api/schedule-entries",
                "/LoanAssist/scheduleentries",
                "/loanAssistLite/schedules");
    }

    public List<Map<String, Object>> getDelinquencies() {
        return fetchListWithFallback(collectionsBaseUrl,
                "/api/delinquency-records",
                "/LoanAssist/delinquencyrecords",
                "/api/delinquencyrecords");
    }

    public List<Map<String, Object>> getCollectionActions() {
        return fetchListWithFallback(collectionsBaseUrl,
                "/api/collection-actions",
                "/LoanAssist/collectionactions",
                "/api/collectionactions");
    }

    public List<Map<String, Object>> getApplications() {
        return fetchListWithFallback(applicantBaseUrl,
                "/loanAssistLite/applications/allApplications",
                "/loanAssistLite/applications",
                "/LoanAssist/applications");
    }

    public List<Map<String, Object>> getDocuments() {
        return fetchListWithFallback(documentsBaseUrl,
                "/api/documents",
                "/LoanAssist/documents");
    }

    public List<Map<String, Object>> getAuditLogs() {
        return fetchListWithFallback(identityBaseUrl,
                "/api/audit-logs",
                "/LoanAssist/api/auditlogs",
                "/LoanAssist/auditlogs");
    }

    public List<Map<String, Object>> getTasks() {
        return fetchListWithFallback(notificationsBaseUrl,
                "/api/tasks",
                "/LoanAssist/tasks");
    }

    public List<Map<String, Object>> getNotifications() {
        return fetchListWithFallback(notificationsBaseUrl,
                "/api/notifications",
                "/LoanAssist/notifications");
    }

    private List<Map<String, Object>> fetchListWithFallback(String baseUrl, String... paths) {
        if (paths == null || paths.length == 0) return Collections.emptyList();
        for (String path : paths) {
            List<Map<String, Object>> result = fetchList(baseUrl + path);
            if (!result.isEmpty()) {
                return result;
            }
        }
        return Collections.emptyList();
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> fetchList(String url) {
        try {
            Object body = restClient.get()
                    .uri(url)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Object>() {});

            if (body instanceof List<?> list) {
                List<Map<String, Object>> mapped = new ArrayList<>();
                for (Object item : list) {
                    if (item instanceof Map<?, ?> map) {
                        mapped.add((Map<String, Object>) map);
                    }
                }
                return mapped;
            }

            if (body instanceof Map<?, ?> wrapper) {
                Object data = wrapper.get("data");
                if (data == null) data = wrapper.get("content");
                if (data instanceof List<?> list) {
                    List<Map<String, Object>> mapped = new ArrayList<>();
                    for (Object item : list) {
                        if (item instanceof Map<?, ?> map) {
                            mapped.add((Map<String, Object>) map);
                        }
                    }
                    return mapped;
                }
            }

            return Collections.emptyList();
        } catch (Exception ex) {
            // Service may be down - return empty so KPI calculation degrades gracefully
            return Collections.emptyList();
        }
    }
}
