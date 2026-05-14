package com.example.demo.audit;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;

@Component
public class AuditPublisher {

    // Creates a logger using SLF4J. Used for debug and warning messages when publishing audit logs.
    private static final Logger LOGGER = LoggerFactory.getLogger(AuditPublisher.class);

    // Plain (non-load-balanced) RestTemplate — talks directly to IAM by URL
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${audit.service.url:http://localhost:8484/loanAssistLite/AuditLog/new}")
    private String auditServiceUrl;

    public void publish(AuditEvent event) {
        try {
            Map<String, Object> payload = new HashMap<>(); // creates a HashMap to represent the request body.
            payload.put("userId",   event.getUserId());
            payload.put("action",   event.getAction());
            payload.put("resource", event.getResource());
            payload.put("details",  event.getDetails());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            String authorization = resolveAuthorizationHeader();
            if (authorization != null) {
                headers.set(HttpHeaders.AUTHORIZATION, authorization);
            }

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

            ResponseEntity<Object> response =
                    restTemplate.postForEntity(auditServiceUrl, request, Object.class);

            LOGGER.debug("Audit event published. status={}, action={}, forwardedAuth={}",
                    response.getStatusCode(), event.getAction(), authorization != null);
        } catch (Exception ex) {
            LOGGER.warn("Failed to publish audit event. action={}, reason={}",
                    event.getAction(), ex.getMessage());
        }
    }

    private String resolveAuthorizationHeader() {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (!(attributes instanceof ServletRequestAttributes servletRequestAttributes)) {
            return null;
        }

        HttpServletRequest request = servletRequestAttributes.getRequest();
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || header.isBlank()) {
            return null;
        }

        return header.trim();
    }
}

