package com.example.demo.audit;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.demo.dto.AuditLogDTO;
import com.example.demo.service.AuditLogService;

@Component
public class AuditPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(AuditPublisher.class);
    // Creates a logger using SLF4J. Used for debug and warning messages when publishing audit logs.

    @Autowired
    private AuditLogService auditLogService; // handles saving audilt logs to the databse.

    public void publish(AuditEvent event) {
        try {
            AuditLogDTO dto = new AuditLogDTO();
            dto.setUserId(event.getUserId());
            dto.setAction(event.getAction());
            dto.setResource(event.getResource());
            dto.setDetails(event.getDetails());
            dto.setTimestamp(LocalDateTime.now());

            auditLogService.createNewLog(dto); // where the actual persistence happens (e.g., saving to DB).

            LOGGER.debug("Audit log saved directly. action={}", event.getAction());
        } catch (Exception ex) {
            LOGGER.warn("Failed to save audit log. action={}, reason={}",
                    event.getAction(), ex.getMessage());
        }
    }
}
