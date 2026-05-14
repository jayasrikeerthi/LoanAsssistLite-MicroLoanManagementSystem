package com.example.demo.audit;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class AuditPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(AuditPublisher.class);

    // Plain (non-load-balanced) RestTemplate — talks directly to IAM by URL
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${audit.service.url:http://localhost:8484/loanAssistLite/AuditLog/new}")
    private String auditServiceUrl;

    @Value("${audit.default-user-id:1}")
    private Long defaultUserId;

    public void publish(AuditEvent event) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("userId", event.getUserId() != null ? event.getUserId() : defaultUserId);
            payload.put("action", event.getAction());
            payload.put("resource", event.getResource());
            payload.put("details", event.getDetails());
            payload.put("timestamp", event.getTimestamp());

            org.springframework.http.ResponseEntity<Object> response =
                    restTemplate.postForEntity(auditServiceUrl, payload, Object.class);

            LOGGER.debug("Audit event published. status={}, action={}",
                    response.getStatusCode(), event.getAction());
        } catch (Exception ex) {
            LOGGER.warn("Failed to publish audit event. action={}, reason={}",
                    event.getAction(), ex.getMessage());
        }
    }

    public Long getDefaultUserId() {
        return defaultUserId;
    }
}
