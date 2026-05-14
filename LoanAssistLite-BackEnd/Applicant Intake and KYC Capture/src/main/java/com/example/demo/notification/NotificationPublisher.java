package com.example.demo.notification;

import java.util.HashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class NotificationPublisher {
    
    private static final Logger LOGGER = LoggerFactory.getLogger(NotificationPublisher.class);

    // Plain (non-load-balanced) RestTemplate — calls Notification service directly
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${notification.service.url:http://localhost:1001/loanAssistLite/notifications/add}")
    private String notificationUrl;

    @Value("${notification.default-user-id:1}")
    private Long defaultUserId;

    public void publish(Long userId, Long entityId, String message, String category) {
        try {
            Map<String, Object> payload = new HashMap<>(); // Creates a HashMap to represent the request body.
            payload.put("userId",   userId != null ? userId : defaultUserId);
            payload.put("entityId", entityId);
            payload.put("message",  message);
            payload.put("category", category);
            payload.put("status",   "Pending");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

            restTemplate.postForEntity(notificationUrl, request, String.class);
            LOGGER.info("Notification published. category={}, entityId={}", category, entityId);
        } catch (Exception ex) {
            LOGGER.warn("Failed to publish notification. category={}, reason={}", category, ex.getMessage());
        }
    }
}
