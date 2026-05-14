package com.example.demo.audit;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class AuditPublisher {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuditPublisher.class);

    // Plain (non-load-balanced) RestTemplate — calls IAM directly
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${audit.service.url:http://localhost:8484/loanAssistLite/AuditLog/new}")
    private String auditServiceUrl;

    @Value("${audit.default-user-id:1}")
    private Long defaultUserId;

    public void publishAuditEvent(AuditEvent event) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("userId",   event.getUserId());
            payload.put("action",   event.getAction());
            payload.put("resource", event.getResource());
            payload.put("details",  event.getDetails());

            restTemplate.postForEntity(auditServiceUrl, payload, Object.class);
            LOGGER.info("Audit event published successfully: {}", event.getAction());
        } catch (Exception e) {
            LOGGER.warn("Failed to publish audit event: {}. Error: {}", event.getAction(), e.getMessage());
        }
    }

    public Long getDefaultUserId() {
        return defaultUserId;
    }
}
