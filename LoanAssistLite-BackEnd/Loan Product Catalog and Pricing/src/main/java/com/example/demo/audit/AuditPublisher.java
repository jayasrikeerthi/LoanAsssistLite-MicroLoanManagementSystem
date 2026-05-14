package com.example.demo.audit;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class AuditPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(AuditPublisher.class);

    private final RestTemplate restTemplate;
    private final String auditServiceUrl;

    public AuditPublisher(
            @Qualifier("plainRestTemplate") RestTemplate restTemplate,
            @Value("${audit.service.url:http://localhost:8484/loanAssistLite/AuditLog/new}") String auditServiceUrl) {
        this.restTemplate = restTemplate;
        this.auditServiceUrl = auditServiceUrl;
    }

    public void publish(AuditEvent event) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("userId", event.getUserId());
            payload.put("action", event.getAction());
            payload.put("resource", event.getResource());
            payload.put("details", event.getDetails());

            ResponseEntity<Object> response =
                    restTemplate.postForEntity(auditServiceUrl, payload, Object.class);

            LOGGER.debug("Audit event published. status={}, action={}",
                    response.getStatusCode(), event.getAction());
        } catch (Exception ex) {
            LOGGER.warn("Failed to publish audit event. action={}, reason={}",
                    event.getAction(), ex.getMessage());
        }
    }
}
